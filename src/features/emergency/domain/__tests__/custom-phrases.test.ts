import { describe, expect, it } from "vitest";

import { emergencyConfig } from "@/config/emergency.config";
import {
  addCustomPhrase,
  createCustomPhraseId,
  parseCustomPhrases,
  removeCustomPhrase,
} from "@/features/emergency/domain/custom-phrases";

describe("emergency custom phrases", () => {
  it("adds a trimmed valid phrase", () => {
    const result = addCustomPhrase([], "  Tolong bantu saya.  ", "buatan-1");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.phrase).toEqual({ id: "buatan-1", text: "Tolong bantu saya." });
      expect(result.phrases).toHaveLength(1);
    }
  });

  it("rejects empty, too long, duplicate id, and overflow phrases", () => {
    expect(addCustomPhrase([], "   ", "buatan-1")).toEqual({ ok: false, reason: "empty" });
    expect(
      addCustomPhrase([], "x".repeat(emergencyConfig.customMaxLength + 1), "buatan-1"),
    ).toEqual({ ok: false, reason: "too-long" });

    const existing = [{ id: "buatan-1", text: "Halo" }];
    expect(addCustomPhrase(existing, "Halo lagi", "buatan-1")).toEqual({
      ok: false,
      reason: "empty",
    });

    const full = Array.from({ length: emergencyConfig.customMaxCount }, (_, index) => ({
      id: `buatan-${index}`,
      text: "Frasa",
    }));
    expect(addCustomPhrase(full, "Frasa baru", "buatan-baru")).toEqual({
      ok: false,
      reason: "limit",
    });
  });

  it("removes phrases by id without touching others", () => {
    const phrases = [
      { id: "a", text: "Satu" },
      { id: "b", text: "Dua" },
    ];
    expect(removeCustomPhrase(phrases, "a")).toEqual([{ id: "b", text: "Dua" }]);
    expect(removeCustomPhrase(phrases, "tidak-ada")).toEqual(phrases);
  });

  it("parses persisted phrases defensively and drops duplicates or overflow", () => {
    expect(parseCustomPhrases("rusak")).toEqual([]);
    expect(parseCustomPhrases([{ id: "", text: "Kosong" }])).toEqual([]);

    const valid = parseCustomPhrases([
      { id: "a", text: " Satu " },
      { id: "a", text: "Duplikat" },
      { id: "b", text: "Dua" },
      { id: "c", text: "Terlalu panjang".repeat(20) },
    ]);
    expect(valid).toEqual([
      { id: "a", text: "Satu" },
      { id: "b", text: "Dua" },
    ]);

    const many = Array.from({ length: emergencyConfig.customMaxCount + 5 }, (_, index) => ({
      id: `id-${index}`,
      text: "Frasa",
    }));
    expect(parseCustomPhrases(many)).toHaveLength(emergencyConfig.customMaxCount);
  });

  it("creates unique phrase ids", () => {
    const first = createCustomPhraseId([]);
    expect(first.startsWith("buatan-")).toBe(true);
    const existing = [{ id: first, text: "Frasa" }];
    expect(createCustomPhraseId(existing)).not.toBe(first);
  });
});
