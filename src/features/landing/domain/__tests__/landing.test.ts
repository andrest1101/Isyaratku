import { describe, expect, it } from "vitest";

import { isActiveNavHref } from "@/features/landing/domain/landing";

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
