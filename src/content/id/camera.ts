import type { CameraContent } from "@/content/id/camera.schema";

export const cameraContent: CameraContent = {
  states: {
    "izin-belum": {
      title: "Kamera belum aktif",
      text: "Izinkan kamera untuk mulai.",
      action: "Izinkan kamera",
    },
    "memuat-model": {
      title: "Menyiapkan pengenal",
      text: "Memuat model {percent}%. Hanya sekali, lalu tersimpan.",
    },
    siap: {
      title: "Siap",
      text: "Tunjukkan abjad jarimu ke kamera.",
    },
    "tidak-ada-tangan": {
      title: "Tangan belum terlihat",
      text: "Tunjukkan tanganmu di depan kamera.",
    },
    "cahaya-kurang": {
      title: "Cahaya kurang",
      text: "Cari tempat yang lebih terang.",
      action: "Lihat tips",
    },
    ditolak: {
      title: "Kamera diblokir",
      text: "Buka pengaturan izin di browser, lalu izinkan kamera.",
      action: "Lihat caranya · Coba lagi",
    },
    "tidak-ada-kamera": {
      title: "Kamera tidak ditemukan",
      text: "Pastikan kamera terpasang dan tidak dipakai aplikasi lain.",
      action: "Coba lagi",
    },
    "dipakai-lain": {
      title: "Kamera sedang dipakai",
      text: "Tutup aplikasi lain yang memakai kamera, lalu coba lagi.",
      action: "Coba lagi",
    },
    "tidak-aman": {
      title: "Koneksi tidak aman",
      text: "Kamera hanya bisa dipakai lewat tautan yang diawali https.",
    },
    error: {
      title: "Ada yang tidak beres",
      text: "Coba muat ulang halaman.",
      action: "Muat ulang",
    },
  },
  permission: {
    title: "Izinkan kamera?",
    text: "IsyaratKu memakai kamera untuk mengenali tanganmu. Videomu diproses di perangkatmu dan tidak disimpan atau dikirim.",
    allowLabel: "Izinkan kamera",
    laterLabel: "Nanti saja",
  },
  modelLoader: {
    loadingLabel: "Memuat model",
    percentText: "Memuat model {percent}%. Hanya sekali, lalu tersimpan.",
    failedLabel: "Model gagal dimuat.",
  },
  actions: {
    startCamera: "Nyalakan kamera",
    stopCamera: "Matikan kamera",
    mirror: "Cerminkan kamera",
  },
  lowLightTips: [
    "Hadap sumber cahaya. Hindari cahaya kuat dari belakang tanganmu.",
    "Latar polos membantu. Hindari latar yang sangat ramai.",
    "Jaga tangan sekitar satu lengan dari kamera, seluruh tangan terlihat.",
    "Tahan bentuk huruf sebentar sampai bingkai berkedip.",
    "Untuk huruf dua tangan, pastikan kedua tangan masuk bingkai.",
    "Letakkan perangkat stabil. Tidak perlu digenggam.",
  ],
  canvasAriaLabel: "Peta landmark tangan di atas video kamera",
  page: {
    eyebrow: "PENGENAL ABJAD JARI",
    title: "Tunjukkan tanganmu. Lihat hurufnya.",
    note: "IsyaratKu mengenali abjad jari. Alat ini bukan pengganti juru bahasa isyarat.",
    privacy: "Videomu diproses di perangkat ini. Tidak ada video yang dikirim atau disimpan.",
    deviceLabel: "Pilih kamera",
    defaultDevice: "Kamera utama",
    retryLabel: "Coba lagi",
    tipsTitle: "Agar tangan terlihat jelas",
    hideTipsLabel: "Sembunyikan tips",
    showTipsLabel: "Lihat tips cahaya dan posisi",
    liveViewLabel: "PANTAUAN LANGSUNG",
    liveViewTitle: "Kamera dan landmark",
    handCountLabel: "Jumlah tangan terdeteksi",
    deviceFallback: "Kamera {number}",
  },
};
