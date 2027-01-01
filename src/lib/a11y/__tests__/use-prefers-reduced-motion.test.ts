import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resolveReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";

function mockMatchMedia(matches: boolean) {
  const original = window.matchMedia;
  const mock = vi.fn().mockImplementation((query: string) => ({
    matches: query === "(prefers-reduced-motion: reduce)" ? matches : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  window.matchMedia = mock as unknown as typeof window.matchMedia;
  return () => {
    window.matchMedia = original;
  };
}

describe("resolveReducedMotion", () => {
  const root = document.documentElement;

  beforeEach(() => {
    delete root.dataset.reduceMotion;
  });

  afterEach(() => {
    delete root.dataset.reduceMotion;
  });

  it("returns false when the system preference is off and no app preference is set", () => {
    const restore = mockMatchMedia(false);
    expect(resolveReducedMotion()).toBe(false);
    restore();
  });

  it("returns true when the system preference is reduce and no app preference is set", () => {
    const restore = mockMatchMedia(true);
    expect(resolveReducedMotion()).toBe(true);
    restore();
  });

  it("returns true when data-reduce-motion is true", () => {
    root.dataset.reduceMotion = "true";
    expect(resolveReducedMotion()).toBe(true);
  });

  it("returns false when data-reduce-motion is false, even if the system prefers reduce", () => {
    root.dataset.reduceMotion = "false";
    const restore = mockMatchMedia(true);
    expect(resolveReducedMotion()).toBe(false);
    restore();
  });
});
