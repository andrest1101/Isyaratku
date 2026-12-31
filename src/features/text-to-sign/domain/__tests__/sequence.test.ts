import { describe, expect, it } from "vitest";

import { textToSignConfig } from "@/config/text-to-sign.config";
import {
  advanceLetterIndex,
  isSequenceComplete,
  parseSignSequence,
  resolveIntervalMs,
  sanitizeTextToSignInput,
} from "@/features/text-to-sign/domain/sequence";

describe("text-to-sign sequence domain", () => {
  it("sanitizes input to uppercase A-Z and single spaces", () => {
    expect(sanitizeTextToSignInput("  halo   dunia! ")).toBe("HALO DUNIA ");
    expect(sanitizeTextToSignInput("a1b2-c")).toBe("ABC");
    expect(sanitizeTextToSignInput("")).toBe("");
  });

  it("parses words into uppercase letters and preserves word boundaries", () => {
    const sequence = parseSignSequence("Halo  dunia");
    expect(sequence.words).toEqual(["HALO", "DUNIA"]);
    expect(sequence.letters).toEqual(["H", "A", "L", "O", "D", "U", "N", "I", "A"]);
    expect(sequence.truncated).toBe(false);
  });

  it("ignores punctuation and empty words", () => {
    const sequence = parseSignSequence("  ha-lo,   dunia!  ");
    expect(sequence.words).toEqual(["HALO", "DUNIA"]);
    expect(sequence.letters).toHaveLength(9);
  });

  it("truncates beyond maxLetters and marks the sequence", () => {
    const sequence = parseSignSequence("ABCDEFGH", 5);
    expect(sequence.letters).toEqual(["A", "B", "C", "D", "E"]);
    expect(sequence.words).toEqual(["ABCDE"]);
    expect(sequence.truncated).toBe(true);
  });

  it("handles empty input and zero maxLetters", () => {
    expect(parseSignSequence("   ")).toEqual({ words: [], letters: [], truncated: false });
    expect(parseSignSequence("ABC", 0)).toEqual({ words: [], letters: [], truncated: true });
    expect(parseSignSequence("ABC", -3)).toEqual({ words: [], letters: [], truncated: true });
  });

  it("uses the configured letter limit by default", () => {
    const longWord = "A".repeat(textToSignConfig.maxLetters + 4);
    const sequence = parseSignSequence(longWord);
    expect(sequence.letters).toHaveLength(textToSignConfig.maxLetters);
    expect(sequence.truncated).toBe(true);
  });

  it("advances letter index and stops at the final letter", () => {
    expect(advanceLetterIndex(0, 3)).toBe(1);
    expect(advanceLetterIndex(2, 3)).toBe(2);
    expect(advanceLetterIndex(0, 0)).toBe(0);
    expect(advanceLetterIndex(-1, 3)).toBe(0);
    expect(isSequenceComplete(2, 3)).toBe(true);
    expect(isSequenceComplete(1, 3)).toBe(false);
    expect(isSequenceComplete(0, 0)).toBe(false);
  });

  it("resolves speed intervals from config", () => {
    expect(resolveIntervalMs("lambat")).toBe(textToSignConfig.speeds.lambat.intervalMs);
    expect(resolveIntervalMs("sedang")).toBe(textToSignConfig.speeds.sedang.intervalMs);
    expect(resolveIntervalMs("cepat")).toBe(textToSignConfig.speeds.cepat.intervalMs);
    expect(resolveIntervalMs("cepat")).toBeLessThan(resolveIntervalMs("lambat"));
  });
});
