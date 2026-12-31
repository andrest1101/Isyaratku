import type { TextToSignContent } from "@/content/id/text-to-sign.schema";

export const textToSignContent: TextToSignContent = {
  page: {
    metaTitle: "Teks ke Abjad Jari",
    metaDescription:
      "Ketik kata dan lihat urutan abjad jari BISINDO huruf demi huruf dengan kontrol putar, jeda, dan kecepatan.",
    eyebrow: "TEKS KE ABJAD JARI",
    title: "Ketik, lihat abjad jarinya.",
    subtitle: "Ketik satu kata, lalu ikuti urutan hurufnya.",
  },
  input: {
    label: "Ketik satu kata",
    placeholder: "Ketik satu kata",
    hint: "Hanya huruf A-Z. Spasi memisahkan kata.",
    countLabel: "{count} dari {max} huruf",
    truncated: "Urutan dipotong sampai {max} huruf.",
  },
  actions: {
    play: "Putar",
    pause: "Jeda",
    replay: "Ulangi",
    clear: "Bersihkan",
  },
  speed: {
    label: "Kecepatan",
    options: {
      lambat: "Lambat",
      sedang: "Sedang",
      cepat: "Cepat",
    },
  },
  stage: {
    frameLabel: "Panggung peragaan",
    emptyTitle: "Mulai dengan satu kata",
    emptyText: "Ketik kata di atas untuk melihat urutan abjad jarinya.",
    currentLabel: "Huruf {current} dari {total}",
    activeLabel: "Peragaan huruf {letter}",
    announced: "Menampilkan huruf {letter}, {current} dari {total}.",
    missingAsset: "Peragaan huruf {letter} menyusul.",
    done: "Semua huruf sudah ditampilkan.",
    imageLabel: "Gambar peragaan huruf {letter}",
  },
  sequence: {
    label: "Urutan huruf",
    letterAria: "Lihat huruf {letter}",
  },
};
