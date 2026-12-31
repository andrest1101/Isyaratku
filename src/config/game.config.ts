/**
 * Konfigurasi Game kuis "Tebak Isyarat" (F13).
 * Skor dan jumlah soal deterministik; tidak ada batas waktu.
 */
export const gameConfig = {
  questionCount: 10,
  optionCount: 4,
  pointsPerCorrect: 10,
  resultHighRatio: 0.8,
  resultMidRatio: 0.5,
} as const;
