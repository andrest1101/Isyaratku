import type { PrivacyContent } from "@/content/id/about.schema";

export const privacyContent: PrivacyContent = {
  metaTitle: "Privasi",
  metaDescription:
    "Videomu tidak pernah meninggalkan perangkatmu. Baca penjelasan lengkapnya di sini.",
  eyebrow: "PRIVASI",
  title: "Privasi",
  lead: "Videomu tidak pernah meninggalkan perangkatmu.",
  points: [
    "Kamera diproses langsung di browser.",
    "Tidak ada video, gambar, atau titik tangan yang diunggah atau disimpan.",
    "Progres dan pengaturan tersimpan di perangkatmu saja. Kamu bisa menghapusnya kapan saja di Pengaturan.",
    "Kami memakai statistik kunjungan tanpa cookie dan tanpa identitas pribadi.",
    "Tidak ada akun, tidak ada iklan, tidak ada pelacak pihak ketiga.",
  ],
  settingsCta: {
    href: "/settings",
    label: "Buka Pengaturan",
  },
  contactNote:
    "Pertanyaan tentang privasi bisa disampaikan kepada pembuat proyek setelah alamat kontak resmi tersedia.",
};
