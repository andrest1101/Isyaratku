import { z } from "zod";

import { emergencyConfig } from "@/config/emergency.config";

export const customPhraseSchema = z.object({
  id: z.string().trim().min(1),
  text: z.string().trim().min(1).max(emergencyConfig.customMaxLength),
});

export type CustomPhrase = z.infer<typeof customPhraseSchema>;

export type CustomPhraseError = "empty" | "too-long" | "limit";

export type AddCustomPhraseResult =
  | { ok: true; phrases: CustomPhrase[]; phrase: CustomPhrase }
  | { ok: false; reason: CustomPhraseError };

export function parseCustomPhrases(value: unknown): CustomPhrase[] {
  const parsed = z.array(z.unknown()).safeParse(value);
  if (!parsed.success) {
    return [];
  }
  const seen = new Set<string>();
  const unique: CustomPhrase[] = [];
  for (const item of parsed.data) {
    const phrase = customPhraseSchema.safeParse(item);
    if (!phrase.success || seen.has(phrase.data.id)) {
      continue;
    }
    seen.add(phrase.data.id);
    unique.push(phrase.data);
    if (unique.length >= emergencyConfig.customMaxCount) {
      break;
    }
  }
  return unique;
}

export function addCustomPhrase(
  phrases: readonly CustomPhrase[],
  rawText: string,
  id: string,
): AddCustomPhraseResult {
  const text = rawText.trim();
  if (text.length === 0) {
    return { ok: false, reason: "empty" };
  }
  if (text.length > emergencyConfig.customMaxLength) {
    return { ok: false, reason: "too-long" };
  }
  if (phrases.length >= emergencyConfig.customMaxCount) {
    return { ok: false, reason: "limit" };
  }
  const normalizedId = id.trim();
  if (normalizedId.length === 0 || phrases.some((phrase) => phrase.id === normalizedId)) {
    return { ok: false, reason: "empty" };
  }
  const phrase: CustomPhrase = { id: normalizedId, text };
  return { ok: true, phrases: [...phrases, phrase], phrase };
}

export function removeCustomPhrase(phrases: readonly CustomPhrase[], id: string): CustomPhrase[] {
  return phrases.filter((phrase) => phrase.id !== id);
}

export function createCustomPhraseId(existing: readonly CustomPhrase[]): string {
  const randomPart =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2, 10);
  const base = `buatan-${randomPart}`;
  if (!existing.some((phrase) => phrase.id === base)) {
    return base;
  }
  return `${base}-${existing.length + 1}`;
}
