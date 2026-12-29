import { describe, expect, it } from "vitest";

import {
  appendCommitEvents,
  appendManualSpace,
  describeCommitEvent,
  removeLastCharacter,
} from "../result-text";

describe("result text helpers", () => {
  it("appends a single manual space only when it is meaningful", () => {
    expect(appendManualSpace("")).toBe("");
    expect(appendManualSpace("H")).toBe("H ");
    expect(appendManualSpace("H ")).toBe("H ");
  });

  it("removes one character and never throws on empty text", () => {
    expect(removeLastCharacter("")).toBe("");
    expect(removeLastCharacter("H")).toBe("");
    expect(removeLastCharacter("HALO")).toBe("HAL");
    expect(removeLastCharacter("H ")).toBe("H");
  });

  it("appends commit events in order", () => {
    expect(appendCommitEvents("H", [])).toBe("H");
    expect(
      appendCommitEvents("H", [
        { type: "letter", value: "A", at: 1 },
        { type: "space", value: " ", at: 2 },
      ]),
    ).toBe("HA ");
  });

  it("describes letter and space commits for screen reader announcements", () => {
    const templates = {
      announcedLetter: "Huruf {letter} ditambahkan.",
      announcedSpace: "Spasi ditambahkan.",
    };

    expect(describeCommitEvent({ type: "letter", value: "A" }, templates)).toBe(
      "Huruf A ditambahkan.",
    );
    expect(describeCommitEvent({ type: "space", value: " " }, templates)).toBe(
      "Spasi ditambahkan.",
    );
  });
});
