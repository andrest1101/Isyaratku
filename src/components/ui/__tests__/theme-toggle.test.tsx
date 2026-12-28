import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const themeState = vi.hoisted(() => ({
  theme: "light",
  setTheme: vi.fn(),
}));

vi.mock("next-themes", () => ({
  useTheme: () => themeState,
}));

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { commonContent } from "@/content/id/common";

describe("ThemeToggle", () => {
  beforeEach(() => {
    themeState.theme = "light";
    themeState.setTheme.mockClear();
  });

  it("shows the active theme and cycles to the next option", () => {
    render(<ThemeToggle />);

    const button = screen.getByRole("button", {
      name: `${commonContent.theme.label}: ${commonContent.theme.light}. ${commonContent.theme.changeHint}`,
    });
    expect(button).toHaveTextContent(commonContent.theme.light);

    fireEvent.click(button);
    expect(themeState.setTheme).toHaveBeenCalledWith("dark");
  });

  it("treats an unresolved theme as system", () => {
    themeState.theme = "system";

    render(<ThemeToggle />);

    const button = screen.getByRole("button", {
      name: `${commonContent.theme.label}: ${commonContent.theme.system}. ${commonContent.theme.changeHint}`,
    });
    expect(button).toHaveTextContent(commonContent.theme.system);

    fireEvent.click(button);
    expect(themeState.setTheme).toHaveBeenCalledWith("light");
  });
});
