import type { ConversationContent } from "@/content/id/conversation.schema";

export const conversationContent: ConversationContent = {
  page: {
    metaTitle: "Mode Percakapan",
    metaDescription:
      "Layar dua sisi untuk percakapan: sisi Tuli menampilkan hasil abjad jari, sisi lawan bicara mengetik pesan dan membacakannya. Riwayat hanya ada di memori.",
    eyebrow: "MODE PERCAKAPAN",
    title: "Percakapan Dua Arah",
    subtitle: "Satu layar, dua sisi. Pesan tidak disimpan.",
  },
  deaf: {
    title: "Sisi Tuli",
    empty: "Hasil abjad jari muncul di sini.",
    fingerspellLabel: "Hasil abjad jari",
    modelTitle: "Pengenal abjad jari belum tersedia",
    modelText:
      "Sisi ini akan menampilkan hasil abjad jari dari kamera setelah model produksi siap. Sementara itu, pesan dari lawan bicara tampil di sini.",
    transcriptTitle: "Pesan untukmu",
    transcriptEmpty: "Pesan dari lawan bicara akan muncul di sini.",
  },
  hearing: {
    title: "Sisi lawan bicara",
    transcriptTitle: "Pesanmu",
    transcriptEmpty: "Belum ada pesan. Tulis pesan pertamamu.",
    inputLabel: "Ketik pesanmu di sini.",
    placeholder: "Tulis pesan singkat...",
    hint: "Pesan tampil di kedua sisi layar.",
  },
  actions: {
    send: "Kirim",
    read: "Baca",
    readAria: "Bacakan pesan: {text}",
    stopRead: "Hentikan suara",
    clear: "Bersihkan percakapan",
  },
  status: {
    sent: "Pesan terkirim.",
    cleared: "Percakapan dibersihkan.",
    speaking: "Membacakan pesan.",
    emptyError: "Tulis pesan dulu sebelum mengirim.",
    tooLongError: "Pesan terlalu panjang. Maksimal {max} karakter.",
    countLabel: "{count} dari {max} karakter",
  },
  note: "Percakapan hanya ada selama halaman ini terbuka. Tidak disimpan.",
  ttsUnsupported: "Perangkatmu belum mendukung suara. Kamu tetap bisa membaca pesan di layar.",
};
