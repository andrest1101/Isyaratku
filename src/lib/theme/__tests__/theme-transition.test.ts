import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { applyThemeChange } from "@/lib/theme/theme-transition";

function clearViewTransition() {
  Reflect.deleteProperty(document, "startViewTransition");
}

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

describe("applyThemeChange", () => {
  const root = document.documentElement;

  beforeEach(() => {
    root.className = "";
    delete root.dataset.reduceMotion;
    clearViewTransition();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
    root.className = "";
    delete root.dataset.reduceMotion;
    clearViewTransition();
  });

  it("applies the theme directly when reduced motion is preferred", () => {
    const restore = mockMatchMedia(true);
    const setTheme = vi.fn();

    applyThemeChange(setTheme, "dark");

    expect(setTheme).toHaveBeenCalledWith("dark");
    expect(root.classList.contains("theme-transition")).toBe(false);
    restore();
  });

  it("applies the theme directly when data-reduce-motion is true", () => {
    root.dataset.reduceMotion = "true";
    const setTheme = vi.fn();

    applyThemeChange(setTheme, "light");

    expect(setTheme).toHaveBeenCalledWith("light");
    expect(root.classList.contains("theme-transition")).toBe(false);
  });

  it("lets the app reduce-motion preference override the system preference", () => {
    root.dataset.reduceMotion = "false";
    const restore = mockMatchMedia(true);
    const setTheme = vi.fn();

    applyThemeChange(setTheme, "dark");

    expect(setTheme).toHaveBeenCalledWith("dark");
    expect(root.classList.contains("theme-transition")).toBe(true);
    restore();
  });

  it("falls back to a temporary color transition class", () => {
    const restore = mockMatchMedia(false);
    const setTheme = vi.fn();

    applyThemeChange(setTheme, "dark");

    expect(setTheme).toHaveBeenCalledWith("dark");
    expect(root.classList.contains("theme-transition")).toBe(true);

    vi.advanceTimersByTime(600);

    expect(root.classList.contains("theme-transition")).toBe(false);
    restore();
  });

  it("uses a circular reveal from the provided origin with View Transitions", async () => {
    const restore = mockMatchMedia(false);
    const setTheme = vi.fn();
    const animate = vi.fn();
    const startViewTransition = vi.fn((callback: () => void | Promise<void>) => {
      const result = callback();
      return {
        ready: Promise.resolve(result).then(() => undefined),
        finished: Promise.resolve(),
      };
    });

    Object.defineProperty(root, "animate", { value: animate, configurable: true });
    Object.defineProperty(document, "startViewTransition", {
      value: startViewTransition,
      configurable: true,
    });

    applyThemeChange(setTheme, "dark", { x: 120, y: 80 });

    expect(startViewTransition).toHaveBeenCalledTimes(1);
    await vi.runAllTimersAsync();
    await Promise.resolve();
    await Promise.resolve();

    expect(setTheme).toHaveBeenCalledWith("dark");
    expect(animate).toHaveBeenCalledTimes(2);
    const [keyframes, options] = animate.mock.calls[0] as [
      { clipPath: [string, string] },
      { pseudoElement: string },
    ];
    expect(keyframes.clipPath[0]).toContain("circle(0px at 120px 80px)");
    expect(keyframes.clipPath[1]).toContain("at 120px 80px");
    expect(options.pseudoElement).toBe("::view-transition-new(root)");
    const oldOptions = animate.mock.calls[1]?.[1] as { pseudoElement: string };
    expect(oldOptions.pseudoElement).toBe("::view-transition-old(root)");

    restore();
  });

  it("defaults the View Transition origin to the viewport center", async () => {
    const restore = mockMatchMedia(false);
    const setTheme = vi.fn();
    const animate = vi.fn();
    const startViewTransition = vi.fn((callback: () => void | Promise<void>) => {
      const result = callback();
      return {
        ready: Promise.resolve(result).then(() => undefined),
        finished: Promise.resolve(),
      };
    });

    Object.defineProperty(root, "animate", { value: animate, configurable: true });
    Object.defineProperty(document, "startViewTransition", {
      value: startViewTransition,
      configurable: true,
    });

    applyThemeChange(setTheme, "system");
    await vi.runAllTimersAsync();
    await Promise.resolve();
    await Promise.resolve();

    expect(animate).toHaveBeenCalled();
    const [keyframes] = animate.mock.calls[0] as [{ clipPath: [string, string] }];
    expect(keyframes.clipPath[0]).toBe(
      `circle(0px at ${window.innerWidth / 2}px ${window.innerHeight / 2}px)`,
    );

    restore();
  });
});
