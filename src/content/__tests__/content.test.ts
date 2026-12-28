import { describe, expect, it } from "vitest";

import { commonContent } from "@/content/id/common";
import { designContent } from "@/content/id/design";

const requiredTokens = [
  "--bg",
  "--surface",
  "--surface-2",
  "--border",
  "--fg",
  "--fg-muted",
  "--ink",
  "--ink-deep",
  "--ink-soft",
  "--signal",
  "--on-signal",
  "--signal-text",
  "--success",
  "--danger",
  "--link",
  "--on-ink",
];

describe("design system content", () => {
  it("covers every color token from the design spec", () => {
    const tokens = designContent.tokens.colors.map((item) => item.token);

    expect(tokens).toEqual(expect.arrayContaining(requiredTokens));
    expect(tokens).toHaveLength(requiredTokens.length);
  });

  it("shows all four reveal variants and three card modes", () => {
    expect(designContent.motion.revealItems.map((item) => item.variant)).toEqual([
      "rise",
      "mask",
      "scale",
      "draw",
    ]);
    expect(designContent.components.cards.map((item) => item.mode)).toEqual([
      "tilt",
      "spotlight",
      "static",
    ]);
  });

  it("keeps the A-Z marquee alphabet complete and unique", () => {
    const letters = Array.from(designContent.motion.alphabet);

    expect(letters).toHaveLength(26);
    expect(new Set(letters).size).toBe(26);
  });

  it("avoids forbidden claims and patronizing terms in showcase copy", () => {
    const copy = JSON.stringify({ commonContent, designContent });
    const forbiddenPattern =
      /menerjemahkan bahasa isyarat|menggantikan juru bahasa isyarat|akurasi 100%|solusi untuk tuli|penderita|\bSIBI\b/i;

    expect(copy).not.toMatch(forbiddenPattern);
    expect(copy).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
