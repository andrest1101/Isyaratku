import type { GameContent } from "@/content/id/game.schema";

export const gameContent: GameContent = {
  page: {
    metaTitle: "Game Kuis",
    metaDescription:
      "Game kuis Tebak Isyarat: lihat gambar peragaan abjad jari BISINDO, pilih huruf yang tepat, dan kumpulkan poin.",
    eyebrow: "GAME KUIS",
    title: "Tebak Isyarat",
    subtitle: "Lihat gambar peragaan, lalu pilih huruf yang tepat.",
  },
  modes: {
    activeTitle: "Tebak Isyarat",
    activeText: "Lihat gambar peragaan lalu pilih hurufnya.",
    pendingTitle: "Isyaratkan!",
    pendingText: "Mode peragaan huruf dengan kamera menunggu model produksi tersedia.",
    pendingBadge: "Menyusul",
  },
  start: {
    title: "Siap bermain?",
    body: "{count} soal acak dari {total} huruf abjad jari BISINDO. Tidak ada batas waktu.",
    action: "Mulai",
    rulesLabel: "Cara bermain",
    rules: [
      "Lihat gambar peragaan dengan saksama.",
      "Pilih satu huruf dari empat pilihan.",
      "Jawaban benar menambah poin.",
    ],
    unavailable: "Soal belum tersedia. Coba muat ulang halaman.",
  },
  question: {
    count: "Soal {current} dari {total}",
    prompt: "Huruf apa yang ditunjukkan gambar ini?",
    imageAlt: "Peragaan abjad jari untuk ditebak",
    optionAria: "Pilih huruf {letter}",
    scoreLabel: "Poin",
    correctLabel: "Benar",
    wrongLabel: "Belum tepat",
    progressLabel: "Kemajuan soal",
    progressItem: "Soal {current}: {status}",
    currentLabel: "Sedang dikerjakan",
    unansweredLabel: "Belum dijawab",
  },
  feedback: {
    correct: ["Tepat!", "Bagus sekali.", "Mantap, lanjut."],
    incorrect: ["Belum tepat.", "Coba ingat lagi bentuknya.", "Sedikit lagi."],
    correctAnswer: "Jawaban yang benar: {letter}.",
    next: "Soal berikutnya",
    finish: "Lihat hasil",
  },
  result: {
    title: "Selesai!",
    scoreLabel: "Skor kamu",
    scoreValue: "{score} dari {max}",
    correctLabel: "{correct} dari {total} soal benar",
    messageHigh: "Luar biasa! Kamu sudah mengenal banyak huruf.",
    messageMid: "Bagus! Terus latih huruf yang masih sulit.",
    messageLow: "Tidak apa-apa. Coba lagi atau pelajari ulang di jalur belajar.",
    replay: "Main lagi",
    learn: "Belajar abjad",
    dictionary: "Buka kamus",
  },
};
