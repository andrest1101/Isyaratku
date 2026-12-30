import type { DictionaryContent } from "@/content/id/dictionary.schema";

export const dictionaryContent: DictionaryContent = {
  page: {
    metaTitle: "Kamus Abjad BISINDO",
    metaDescription: "Lihat bentuk tangan setiap huruf BISINDO dan pelajari satu per satu.",
    eyebrow: "KAMUS ABJAD",
    title: "Kamus Abjad",
    subtitle: "Pelajari bentuk tangan setiap huruf.",
    countLabel: "{count} huruf",
  },
  search: {
    label: "Cari huruf",
    placeholder: "Cari huruf",
    clear: "Hapus pencarian",
  },
  filters: {
    label: "Saring huruf",
    all: "Semua",
    learned: "Sudah dipelajari",
    notLearned: "Belum",
  },
  card: {
    learnedBadge: "Sudah dipelajari",
    notLearnedBadge: "Belum dipelajari",
    dynamicBadge: "Butuh gerakan",
    viewDetail: "Lihat detail huruf {letter}",
  },
  empty: "Huruf tidak ditemukan.",
  detail: {
    back: "Kembali ke kamus",
    metaTitle: "Huruf {letter} | Kamus Abjad",
    metaDescription: "Bentuk tangan huruf {letter} dalam abjad jari BISINDO.",
    shapeLabel: "Bentuk tangan",
    handCountLabel: "Jumlah tangan",
    handCountValue: "{count} tangan",
    similarLabel: "Mirip dengan",
    noSimilar: "Tidak ada catatan huruf mirip.",
    dynamicNote: "Huruf ini butuh gerakan. Lihat peragaan.",
    missingAsset: "Peragaan untuk huruf ini menyusul.",
    markLearned: "Tandai sudah dipelajari",
    markUnlearned: "Tandai belum dipelajari",
    practice: "Latih huruf ini",
    referenceLabel: "Peragaan huruf {letter}",
    relatedTitle: "Huruf mirip",
    notFoundTitle: "Huruf tidak ditemukan",
    notFoundText: "Huruf yang kamu cari belum ada di kamus.",
    notFoundAction: "Kembali ke kamus",
  },
  progress: {
    learnedCount: "{learned} dari {total} huruf sudah dipelajari",
  },
};
