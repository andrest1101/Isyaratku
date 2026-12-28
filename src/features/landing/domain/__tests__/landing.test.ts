import { describe, expect, it } from "vitest";

import {
  isActiveNavHref,
  mapProgressRange,
  resolveActiveStep,
} from "@/features/landing/domain/landing";

describe("isActiveNavHref", () => {
  it("only marks the home link active on the root path", () => {
    expect(isActiveNavHref("/", "/")).toBe(true);
    expect(isActiveNavHref("/learn", "/")).toBe(false);
    expect(isActiveNavHref("/translator", "/")).toBe(false);
  });

  it("marks route links active for their own path and nested paths", () => {
    expect(isActiveNavHref("/learn", "/learn")).toBe(true);
    expect(isActiveNavHref("/learn/abjad", "/learn")).toBe(true);
    expect(isActiveNavHref("/learning", "/learn")).toBe(false);
    expect(isActiveNavHref("/", "/learn")).toBe(false);
  });
});

describe("resolveActiveStep", () => {
  it("splits progress into three equal steps and clamps the edges", () => {
    expect(resolveActiveStep(0, 3)).toBe(0);
    expect(resolveActiveStep(0.32, 3)).toBe(0);
    expect(resolveActiveStep(1 / 3, 3)).toBe(1);
    expect(resolveActiveStep(0.65, 3)).toBe(1);
    expect(resolveActiveStep(0.67, 3)).toBe(2);
    expect(resolveActiveStep(1, 3)).toBe(2);
    expect(resolveActiveStep(1.8, 3)).toBe(2);
  });

  it("falls back safely for invalid input", () => {
    expect(resolveActiveStep(Number.NaN, 3)).toBe(0);
    expect(resolveActiveStep(0.5, 0)).toBe(0);
    expect(resolveActiveStep(-1, 3)).toBe(0);
  });
});

describe("mapProgressRange", () => {
  it("maps and clamps between start and end", () => {
    expect(mapProgressRange(0.28, 0.28, 0.62)).toBe(0);
    expect(mapProgressRange(0.45, 0.28, 0.62)).toBeCloseTo(0.5, 5);
    expect(mapProgressRange(0.9, 0.28, 0.62)).toBe(1);
    expect(mapProgressRange(Number.NaN, 0.28, 0.62)).toBe(0);
    expect(mapProgressRange(0.5, 0.6, 0.4)).toBe(0);
  });
});
