import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const themeState = vi.hoisted(() => ({
  resolvedTheme: undefined as string | undefined,
}));

vi.mock("next-themes", () => ({
  useTheme: () => themeState,
}));

import {
  applyThemeColor,
  resolveThemeColor,
  ThemeColorSync,
} from "@/components/layout/theme-color-sync";
import { pwaConfig } from "@/config/pwa.config";

function createThemeMeta(media: string): HTMLMetaElement {
  const meta = document.createElement("meta");
  meta.name = "theme-color";
  meta.media = media;
  meta.content = "initial";
  document.head.appendChild(meta);
  return meta;
}

describe("theme color sync", () => {
  beforeEach(() => {
    document.head.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.remove());
    themeState.resolvedTheme = undefined;
  });

  it("maps resolved themes to the matching PWA theme color", () => {
    expect(resolveThemeColor("light")).toBe(pwaConfig.themeColor.light);
    expect(resolveThemeColor("dark")).toBe(pwaConfig.themeColor.dark);
    expect(resolveThemeColor("system")).toBeNull();
    expect(resolveThemeColor(undefined)).toBeNull();
  });

  it("updates every media-based theme-color meta to the active theme", () => {
    const lightMeta = createThemeMeta("(prefers-color-scheme: light)");
    const darkMeta = createThemeMeta("(prefers-color-scheme: dark)");
    themeState.resolvedTheme = "dark";

    const { rerender } = render(<ThemeColorSync />);

    expect(lightMeta.content).toBe(pwaConfig.themeColor.dark);
    expect(darkMeta.content).toBe(pwaConfig.themeColor.dark);

    themeState.resolvedTheme = "light";
    rerender(<ThemeColorSync />);

    expect(lightMeta.content).toBe(pwaConfig.themeColor.light);
    expect(darkMeta.content).toBe(pwaConfig.themeColor.light);
  });

  it("leaves media-based defaults untouched before the theme resolves", () => {
    const lightMeta = createThemeMeta("(prefers-color-scheme: light)");
    const darkMeta = createThemeMeta("(prefers-color-scheme: dark)");

    render(<ThemeColorSync />);

    expect(lightMeta.content).toBe("initial");
    expect(darkMeta.content).toBe("initial");
  });

  it("applies a color even when no meta tag exists yet", () => {
    expect(() => applyThemeColor(pwaConfig.themeColor.dark)).not.toThrow();
  });
});
