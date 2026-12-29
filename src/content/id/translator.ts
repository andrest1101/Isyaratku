import { translatorContentSchema, type TranslatorContent } from "@/content/id/translator.schema";

export const translatorContent: TranslatorContent = {
  page: {
    eyebrow: "PENGENAL ABJAD JARI",
    title: "Pengenal Abjad Jari",
    note: "IsyaratKu mengenali abjad jari. Alat ini bukan pengganti juru bahasa isyarat.",
    privacy: "Videomu diproses di perangkat ini. Tidak ada video yang dikirim atau disimpan.",
  },
  model: {
    loadingLabel: "Menyiapkan pengenal abjad di perangkat…",
    unavailableTitle: "Model produksi belum tersedia",
    unavailableText:
      "Pengenal abjad jari belum tersedia di perangkat ini. Kamera dan landmark tetap bisa dicoba, tetapi huruf belum bisa dikenali.",
    errorTitle: "Pengenal gagal dimuat",
    errorText: "Model pengenal tidak dapat dimuat. Periksa koneksi lokal lalu coba lagi.",
    retry: "Coba lagi",
    readyLabel: "Pengenal abjad siap dipakai.",
  },
  actions: {
    space: "Spasi",
    backspace: "Hapus",
    clear: "Bersihkan",
    copy: "Salin",
    copyDone: "Tersalin",
    read: "Baca",
    fullscreen: "Layar penuh",
    exitFullscreen: "Keluar layar penuh",
  },
  result: {
    title: "Teks hasil",
    empty: "Hurufnya akan muncul di sini.",
    ariaLabel: "Teks hasil pengenalan abjad jari",
    announcedLetter: "Huruf {letter} ditambahkan.",
    announcedSpace: "Spasi ditambahkan.",
  },
  confidence: {
    title: "Keyakinan",
    labels: {
      tinggi: "Yakin",
      sedang: "Ragu",
      rendah: "Tidak yakin",
    },
    idle: "Belum ada prediksi",
    neutral: "Bukan abjad",
    help: "Angka ini skor model, bukan probabilitas bahwa prediksi benar.",
  },
  settings: {
    title: "Pengaturan cepat",
    sensitivityLabel: "Sensitivitas",
    sensitivity: {
      rendah: "Rendah",
      sedang: "Sedang",
      tinggi: "Tinggi",
    },
    sensitivityHelp:
      "Rendah: lebih sedikit salah, lebih lambat. Tinggi: lebih cepat, lebih mudah salah.",
    tipsTitle: "Agar tangan terlihat jelas",
    showTips: "Lihat tips",
    hideTips: "Sembunyikan tips",
  },
  shortcuts: {
    title: "Pintasan keyboard",
    show: "Lihat pintasan",
    hide: "Sembunyikan pintasan",
    items: [
      { keys: ["Spasi"], description: "Tambah spasi" },
      { keys: ["Backspace"], description: "Hapus huruf terakhir" },
      { keys: ["Esc"], description: "Matikan kamera" },
      { keys: ["C"], description: "Salin teks" },
    ],
  },
  tts: {
    unsupported: "Perangkatmu belum mendukung suara. Kamu tetap bisa membaca teksnya di layar.",
  },
  copy: {
    failed: "Teks belum bisa disalin. Pilih dan salin manual.",
  },
  prediction: {
    error: "Prediksi sedang bermasalah. Tetap arahkan tanganmu ke kamera.",
  },
};

export function validateTranslatorContent(content: TranslatorContent): void {
  translatorContentSchema.parse(content);
}
