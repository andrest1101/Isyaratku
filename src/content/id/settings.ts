import type { SettingsContent } from "@/content/id/settings.schema";

export const settingsContent: SettingsContent = {
  page: {
    metaTitle: "Pengaturan",
    metaDescription:
      "Atur tema, animasi, suara, ukuran teks, kamera, dan hapus data yang tersimpan di perangkatmu.",
    eyebrow: "PENGATURAN",
    title: "Pengaturan",
    subtitle: "Semua pilihan tersimpan di perangkat ini saja.",
    loading: "Memuat pengaturan...",
    savedStatus: "Perubahan tersimpan di perangkat ini.",
    privacyNote: "Pengaturan dan progres tidak dikirim ke mana pun.",
  },
  sections: {
    appearanceTitle: "Tampilan",
    translatorTitle: "Kamera dan pengenal",
    dataTitle: "Data",
  },
  theme: {
    label: "Tema",
    light: "Terang",
    dark: "Gelap",
    system: "Ikuti perangkat",
    hint: "Pilih tampilan terang, gelap, atau ikuti perangkatmu.",
  },
  reduceMotion: {
    label: "Kurangi animasi",
    help: "Matikan gerakan dekoratif.",
  },
  sound: {
    label: "Suara",
    help: "Bunyi saat benar. Mati secara default.",
  },
  textSize: {
    label: "Ukuran teks hasil",
    options: {
      normal: "Normal",
      besar: "Besar",
      "sangat-besar": "Sangat besar",
    },
  },
  sensitivity: {
    label: "Sensitivitas",
    help: "Rendah: lebih sedikit salah, lebih lambat. Tinggi: lebih cepat, lebih mudah salah.",
    options: {
      rendah: "Rendah",
      sedang: "Sedang",
      tinggi: "Tinggi",
    },
  },
  camera: {
    label: "Pilih kamera",
    defaultDevice: "Kamera utama",
    fallback: "Kamera {number}",
    unavailable: "Daftar kamera tersedia setelah izin kamera diberikan.",
  },
  mirror: {
    label: "Cerminkan kamera",
    help: "Tampilan kamera dibalik seperti cermin.",
  },
  autoSpace: {
    label: "Spasi otomatis",
    help: "Tambah spasi bila tanganmu hilang sebentar.",
  },
  data: {
    description:
      "Progres belajar, pengaturan, dan frasa darurat buatanmu tersimpan di perangkat ini.",
    deleteLabel: "Hapus semua data saya",
    confirmText:
      "Progres, pengaturan, dan kartu buatanmu akan dihapus dari perangkat ini. Lanjutkan?",
    confirmDelete: "Hapus",
    cancel: "Batal",
    deletedStatus: "Semua data di perangkat ini sudah dihapus.",
  },
};
