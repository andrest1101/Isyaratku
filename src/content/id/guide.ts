import type { GuideContent } from "@/content/id/guide.schema";

export const guideContent: GuideContent = {
  metaTitle: "Panduan Memakai Kamera",
  metaDescription: "Tips cahaya, latar, dan jarak agar abjad jarimu terbaca dengan baik.",
  eyebrow: "PANDUAN",
  title: "Panduan Memakai Kamera",
  subtitle: "Beberapa hal kecil membuat hasil jauh lebih baik.",
  tips: [
    {
      title: "Cahaya",
      text: "Hadap sumber cahaya. Hindari cahaya kuat dari belakang tanganmu.",
    },
    {
      title: "Latar",
      text: "Latar polos membantu. Hindari latar yang sangat ramai.",
    },
    {
      title: "Jarak",
      text: "Jaga tangan sekitar satu lengan dari kamera, seluruh tangan terlihat.",
    },
    {
      title: "Kestabilan",
      text: "Tahan bentuk huruf sebentar sampai bingkai berkedip.",
    },
    {
      title: "Dua tangan",
      text: "Untuk huruf dua tangan, pastikan kedua tangan masuk bingkai.",
    },
    {
      title: "Kamera",
      text: "Letakkan perangkat stabil. Tidak perlu digenggam.",
    },
  ],
  reminderTitle: "Tetap jujur soal hasil",
  reminderText:
    "IsyaratKu mengenali abjad jari, bukan seluruh bahasa isyarat. Hasil bisa keliru dan alat ini bukan pengganti juru bahasa isyarat.",
  cta: {
    href: "/translator",
    label: "Coba pengenal abjad",
  },
};
