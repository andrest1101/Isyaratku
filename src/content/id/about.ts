import type { AboutContent } from "@/content/id/about.schema";

export const aboutContent: AboutContent = {
  metaTitle: "Tentang IsyaratKu",
  metaDescription:
    "Tujuan, cara kerja, dan batasan IsyaratKu. Kami jujur tentang apa yang bisa dan belum bisa dilakukan alat ini.",
  eyebrow: "TENTANG",
  title: "Tentang IsyaratKu",
  paragraphs: [
    "IsyaratKu adalah proyek untuk membantu orang mengenal dan mempelajari bahasa isyarat, mulai dari abjad jari BISINDO.",
    "Alat ini memakai kamera dan kecerdasan buatan di browser untuk mengenali bentuk tangan. Semua diproses di perangkatmu.",
  ],
  limitationsTitle: "Batasan kami",
  limitations: [
    "IsyaratKu mengenali abjad jari, bukan seluruh bahasa isyarat.",
    "Hasil dipengaruhi cahaya, latar, dan jarak, dan bisa keliru.",
    "Alat ini bukan pengganti juru bahasa isyarat.",
    "Kami terus belajar dari komunitas. Masukanmu berarti.",
  ],
  technicalTitle: "Teknis",
  technicalText:
    "Pengenal abjad jari dilatih dari data landmark tangan dan dievaluasi pada penanda isyarat yang tidak ada di data latih.",
  technicalPending:
    "Model produksi belum tersedia, jadi versi model dan hasil evaluasinya belum bisa ditampilkan.",
  creatorTitle: "Pembuat",
  creatorName: "Andre Robert Silitonga",
  creatorText: "Mahasiswa Teknik Mekatronika, Politeknik Negeri Batam.",
  ethicsTitle: "Etika dan keberpihakan",
  ethicsText:
    "IsyaratKu dibuat sebagai alat bantu belajar dan komunikasi dasar. Untuk situasi penting, tetap gunakan juru bahasa isyarat dan libatkan Teman Tuli.",
};
