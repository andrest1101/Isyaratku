# Checklist Uji Perangkat Nyata — Batch 4 & Translator

Dokumen ini untuk uji manual pemilik di perangkat/browser nyata. Catat hasil di kolom
**Hasil** (lulus/gagal + catatan singkat). Jangan mengisi dengan asumsi; uji yang belum
dijalankan ditulis **belum diuji**.

Model produksi belum tersedia di `/models/bisindo/classifier`. Sampai model itu ada,
`/translator` hanya dapat diuji untuk kamera, landmark, status, pengaturan, pintasan,
aksesibilitas, dan state jujur "Model produksi belum tersedia". Pengenalan huruf di
`/translator` tidak bisa diuji; jalur inferensi pilot hanya ada di `/dev/translator-test`
(development-only).

**Status 30 Desember 2026:** uji lokal kamera dan landmark sudah dijalankan pemilik (lihat
bagian 8). Uji Android, iOS, Firefox, perangkat nyata, 4G, dan Lighthouse production
**pending after deploy**.

## 1. Matriks perangkat minimum

| ID | Perangkat / browser | Fokus |
| --- | --- | --- |
| D1 | Chrome Android (mid-range, HTTPS) | Izin kamera, FPS, lifecycle, layar penuh — **pending after deploy** |
| D2 | Safari iOS (iPhone, HTTPS) | Izin kamera, `playsInline`, `speechSynthesis`, safe area — **pending after deploy** |
| D3 | Chrome desktop (laptop) | FPS, 20x buka-tutup, keyboard, multi-kamera |
| D4 | Firefox desktop | Izin kamera, landmark, error state — **pending after deploy** |
| D5 | Edge desktop | Smoke test paritas Chromium |

## 2. Checklist fungsional kamera & lifecycle

| ID | Langkah | Hasil yang diharapkan | Hasil |
| --- | --- | --- | --- |
| C1 | Buka `/translator`, tekan **Nyalakan kamera** | Dialog pra-izin muncul dengan teks `CONTENT.md` §D.1; belum ada permintaan izin browser sebelum **Izinkan kamera** ditekan | |
| C2 | Tekan **Nanti saja** | Kamera tidak menyala, tidak ada `getUserMedia`, tombol **Nyalakan kamera** tetap tersedia | |
| C3 | Tekan **Izinkan kamera** lalu tolak izin browser | State `ditolak` ("Kamera diblokir") muncul dengan ikon dan teks, tersedia aksi coba lagi | |
| C4 | Cabut/kunci izin kamera di pengaturan browser lalu coba lagi | State `ditolak` kembali muncul tanpa error mentah di UI | |
| C5 | Jalankan saat tidak ada kamera / kamera dipakai aplikasi lain | State `tidak-ada-kamera` / `dipakai-lain` muncul sesuai `CONTENT.md` §D.3 | |
| C6 | Buka lewat HTTP non-localhost | State `tidak-aman` muncul, tidak ada upaya membuka kamera | |
| C7 | Nyalakan kamera | Model loader menampilkan progres persen dan teks "Hanya sekali, lalu tersimpan."; setelah siap, video tampil dan status `Tangan belum terlihat` | |
| C8 | Tunjukkan satu tangan, lalu dua tangan | Landmark digambar di atas video (titik dan garis), jumlah tangan berubah; overlay tidak memicu lag | |
| C9 | Tekan **Matikan kamera** | Video berhenti, semua track `ended`, kamera indicator perangkat mati, tombol **Nyalakan kamera** muncul | |
| C10 | Nyalakan lagi, lalu pindah tab/aplikasi (`visibilitychange` hidden) | Semua track dihentikan; kembali ke tab tidak melanjutkan stream otomatis | |
| C11 | Ulangi buka-tutup kamera 20 kali | Tidak ada stream tertinggal, tidak ada error konsol berulang, memori tidak naik terus | |
| C12 | Muat ulang halaman saat kamera aktif | Stream lama berhenti; tidak ada track menggantung | |
| C13 | Putar layar / ubah ukuran jendela | Overlay landmark tetap sejajar dengan video; bingkai tidak terpotong | |
| C14 | Tutup halaman saat model masih dimuat | Tidak ada error setelah unmount; proses muat berhenti | |

## 3. Lingkungan & kualitas gambar

| ID | Langkah | Hasil yang diharapkan | Hasil |
| --- | --- | --- | --- |
| L1 | Ruangan terang, latar polos | Landmark stabil, status `Siap` / `Tangan belum terlihat` sesuai kondisi | |
| L2 | Ruangan redup | State `cahaya-kurang` muncul dengan teks "Cari tempat yang lebih terang." dan tombol **Lihat tips** membuka tips | |
| L3 | Kembali ke ruangan terang | State `cahaya-kurang` hilang otomatis (deteksi ulang ±1 detik) | |
| L4 | Cahaya kuat dari belakang tangan | Landmark tetap terdeteksi atau state jujur muncul; tidak crash | |
| L5 | Tangan di tepi bingkai / terlalu dekat / terlalu jauh | Tidak ada crash; frame degenerate diabaikan; pesan tips relevan | |

## 4. Performa

| ID | Pengukuran | Target | Hasil |
| --- | --- | --- | --- |
| P1 | FPS inferensi laptop (Chrome desktop) | ≥ 20 FPS | |
| P2 | FPS inferensi ponsel mid-range | ≥ 12 FPS | Pending after deploy |
| P3 | Waktu muat pertama `/mediapipe` + `/translator` pada 4G lambat | Tidak ada request ke pihak ketiga; model/mediapipe dari origin sendiri | Pending after deploy |
| P4 | Landing `/` mobile (Lighthouse/PageSpeed, throttling mobile) | LCP < 2,5 s; JS awal < 150 KB gzip | Pending after deploy (Lighthouse production) |
| P5 | Landing `/` scroll sampai bawah | Animasi masuk tidak tersendat; `prefers-reduced-motion` mematikan transform/marquee | |
| P6 | Kamera aktif | `data-camera-active="true"` pada `<html>`; animasi hias/landing berhenti; tidak ada `backdrop-filter` di atas video | |
| P7 | Buka Network tab selama kamera aktif | Tidak ada request berisi video/frame/landmark; tidak ada request pihak ketiga | |

## 5. Aksesibilitas & keyboard

| ID | Langkah | Hasil yang diharapkan | Hasil |
| --- | --- | --- | --- |
| A1 | Navigasi keyboard dari awal halaman | Skip link berfungsi, fokus terlihat (cincin signal), urutan fokus logis | |
| A2 | Kamera aktif, tekan `Spasi` / `Backspace` / `Esc` / `C` (di luar input) | Spasi menambah spasi, Backspace menghapus huruf terakhir, Esc mematikan kamera, C menyalin teks | |
| A3 | Fokus di select/checkbox/input lalu tekan pintasan | Pintasan tidak membajak input (sesuai `resolveTranslatorShortcut`) | |
| A4 | Screen reader (TalkBack/VoiceOver/NVDA) | Status kamera diumumkan sopan; huruf yang di-commit diumumkan "Huruf {letter} ditambahkan."; label tombol terbaca | |
| A5 | Mode terang dan gelap | Kontras teks hasil ≥ 7:1, teks lain ≥ 4,5:1; status tidak disampaikan warna saja (ada ikon + teks) | |
| A6 | Zoom 200% / teks besar | Layout tidak terpotong; toolbar mobile tetap dapat dijangkau | |
| A7 | Reduced motion aktif | Animasi dekoratif berhenti; tidak ada konfeti/marquee otomatis | |
| A8 | `speechSynthesis` tidak tersedia/diblokir | Tombol **Baca** nonaktif atau menampilkan "Perangkatmu belum mendukung suara. Kamu tetap bisa membaca teksnya di layar." | |
| A9 | Salin teks saat clipboard ditolak browser | Pesan "Teks belum bisa disalin. Pilih dan salin manual." muncul; teks tetap terlihat | |

## 6. Layout mobile, layar penuh, dan pengaturan

| ID | Langkah | Hasil yang diharapkan | Hasil |
| --- | --- | --- | --- |
| M1 | Buka `/translator` di ponsel (< 1024 px) | Video di atas, hasil di bawah; toolbar aksi menempel di bawah dengan area aman (`safe-area-inset`) | |
| M2 | Tekan **Layar penuh** | Video memenuhi layar; hasil tetap terbaca; tombol keluar layar penuh tersedia; `Esc` keluar dari layar penuh | |
| M3 | Ganti sensitivitas Rendah/Sedang/Tinggi | Pilihan aktif ditandai `aria-pressed`; engine commit di-reset dengan preset baru | |
| M4 | Centang/buka **Cerminkan kamera** | Video dan overlay dicerminkan bersama, tetap sejajar | |
| M5 | Pilih kamera lain (jika ada) | Stream berpindah ke kamera terpilih setelah menyalakan ulang; label perangkat terbaca setelah izin | |
| M6 | Buka "Agar tangan terlihat jelas" dan "Pintasan keyboard" | Tips dan daftar pintasan muncul; `aria-expanded` berubah | |

## 7. Catatan hasil uji

- Tanggal uji:
- Penguji:
- Build/commit yang diuji:
- Perangkat & versi browser:
- Temuan/isu:

## 8. Hasil uji lokal pemilik - 30 Desember 2026

- **Penguji:** Pemilik proyek
- **Lingkup:** uji lokal kamera dan landmark di desktop (build development lokal, belum deploy)
- **Build/commit:** working tree `dev` (belum di-commit)

| # | Skenario | Hasil | Catatan |
| --- | --- | --- | --- |
| 1 | Cahaya terang | Lulus | Landmark stabil, tidak putus-putus |
| 2 | Cahaya redup/gelap | Lulus | Landmark tetap stabil; pemicu state `cahaya-kurang` (L2) belum diverifikasi terpisah |
| 3 | Latar ramai | Lulus | Deteksi tidak terganggu |
| 4 | Latar polos | Lulus | Stabil |
| 5 | Huruf A di latar berbeda | Lulus | Tetap terbaca A |
| 6 | Browser lain | Lulus | Berjalan baik (browser selain yang dipakai untuk uji utama) |
| 7 | Tangan diputar balik | Lulus (wajar) | Landmark hilang sebentar, perilaku wajar |

**Ditunda sampai deploy (pending after deploy):** Chrome Android, Safari iOS, Firefox
desktop, uji perangkat nyata, kondisi 4G lambat, dan Lighthouse production. Item terkait
di tabel D1, D2, D4, P2, P3, P4 belum diuji dan tidak boleh diklaim lulus.
