export const textToSignSpeedIds = ["lambat", "sedang", "cepat"] as const;

export type TextToSignSpeedId = (typeof textToSignSpeedIds)[number];

/**
 * Konfigurasi Teks ke Abjad Jari (F9).
 * Kecepatan adalah jeda antar huruf dalam milidetik; bukan hasil evaluasi.
 */
export const textToSignConfig = {
  maxLetters: 24,
  defaultSpeed: "sedang" as TextToSignSpeedId,
  speeds: {
    lambat: { intervalMs: 1200 },
    sedang: { intervalMs: 800 },
    cepat: { intervalMs: 500 },
  },
} as const;
