import { textToSignConfig, type TextToSignSpeedId } from "@/config/text-to-sign.config";

export interface SignSequence {
  words: string[];
  letters: string[];
  truncated: boolean;
}

/**
 * Membersihkan input saat diketik: huruf besar, hanya A-Z dan spasi,
 * spasi berulang dirapikan, spasi awal dibuang. Spasi di akhir dipertahankan
 * agar pengguna bisa mengetik kata berikutnya.
 */
export function sanitizeTextToSignInput(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^A-Z\s]/g, "")
    .replace(/\s+/g, " ")
    .replace(/^\s+/, "");
}

/**
 * Memecah teks menjadi kata dan urutan huruf A-Z. Karakter selain huruf
 * diabaikan; jumlah huruf dibatasi `maxLetters` dan ditandai `truncated`.
 */
export function parseSignSequence(
  value: string,
  maxLetters: number = textToSignConfig.maxLetters,
): SignSequence {
  const safeMax = Math.max(0, Math.floor(maxLetters));
  const rawWords = value.toUpperCase().split(/\s+/);
  const words: string[] = [];
  const letters: string[] = [];
  let truncated = false;

  for (const rawWord of rawWords) {
    const cleaned = rawWord.replace(/[^A-Z]/g, "");
    if (cleaned.length === 0) {
      continue;
    }

    let kept = "";
    for (const letter of cleaned) {
      if (letters.length >= safeMax) {
        truncated = true;
        break;
      }
      letters.push(letter);
      kept += letter;
    }

    if (kept.length > 0) {
      words.push(kept);
    }

    if (truncated) {
      break;
    }
  }

  return { words, letters, truncated };
}

/**
 * Indeks huruf berikutnya; berhenti di huruf terakhir (tidak berputar).
 */
export function advanceLetterIndex(current: number, total: number): number {
  if (total <= 0 || current < 0) {
    return 0;
  }

  return Math.min(total - 1, current + 1);
}

export function isSequenceComplete(current: number, total: number): boolean {
  return total > 0 && current >= total - 1;
}

export function resolveIntervalMs(speed: TextToSignSpeedId): number {
  return textToSignConfig.speeds[speed].intervalMs;
}
