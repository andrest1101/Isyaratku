# Kebutuhan data dari luar kemampuan agent AI — seluruh batch yang belum terisi

## 0. Status akhir Batch 0–2

- Batch 0–2 sudah selesai dan tidak memerlukan data eksternal baru dari pemilik.
- Semua keputusan, aset, dan konten yang dibutuhkan untuk batch tersebut sudah tersedia di kode atau dokumen.

## 1. Status akhir Batch 3

- Target mobile LCP < 2,5 s belum tercapai (terukur 3,72 s).
- Target JS awal < 150 KB gzip belum tercapai (terukur ±282,6 KB gzip).
- Perlu keputusan pemilik:
  1. Apakah selisih Batch 3 diterima dan dicatat?
  2. Atau apakah Batch 3 perlu dioptimasi lebih lanjut sebelum lanjut ke Batch 4?

## 2. Batch 3 — Landing Page

Data yang sudah tersedia:

- Semua konten landing sudah ada di `src/content/id/landing.ts`.
- Metadata dan OG image sudah diimplementasikan di `src/app/page.tsx` dan `src/app/opengraph-image.tsx`.

Data yang masih perlu dari pemilik:

- Keputusan akhir untuk selisih Batch 3 (LCP mobile dan JS awal).

## 3. Batch 4 — Kamera dan Landmark

### 3.1 Aset yang harus dipetakan

| Aset                                 | Data yang diminta                           |
| ------------------------------------ | ------------------------------------------- |
| `hand_landmarker.task`               | Versi, ukuran, SHA-256, lisensi, URL sumber |
| `vision_wasm_internal.js`            | Versi, ukuran, SHA-256, lisensi, URL sumber |
| `vision_wasm_internal.wasm`          | Versi, ukuran, SHA-256, lisensi, URL sumber |
| Skrip penyalin ke `public/mediapipe` | Lokasi sumber, nama file, cara menjalankan  |

Output yang harus ada di `public/mediapipe`:

- `hand_landmarker.task`
- `vision_wasm_internal.js`
- `vision_wasm_internal.wasm`

### 3.2 Konfigurasi yang harus diputuskan

| Item                 | Data yang diminta                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------- |
| Target FPS minimum   | Nilai untuk laptop dan mid phone                                                          |
| Ambang cahaya kurang | Nilai luminans rata-rata                                                                  |
| Aturan mirror kamera | Ya/Tidak, arah, kapan aktif                                                               |
| Siklus cleanup       | Unmount, `visibilitychange` → `hidden`, tombol “Matikan kamera”                           |
| State kamera         | Idle, denied, notFound, notReadable, insecure, dsb., masing-masing dengan label dan pesan |

### 3.3 Konten UI yang harus disediakan dari `CONTENT.md` §D.3 / `src/content/id/*`

Semua string UI untuk:

- Permintaan izin kamera
- Status kamera
- Pesan error
- Dialog pra-izin
- ModelLoader
- Tombol “Matikan kamera”
- Aksesibilitas (aria-label, role, deskripsi)

### 3.4 Desain LandmarkCanvas (harus dari `UIUX.md` §2.1)

Data wajib:

- Jumlah landmark dan jumlah garis (contoh: 21 titik, 20 garis)
- Koordinat landmark per posisi tangan
- Cara menangani DPR (1x, 2x, 3x, dst.)
- Ukuran, warna, opacity, dan gaya tiap titik/garis
- Animasi default dan kondisi diam
- Label akses untuk canvas

### 3.5 Domain yang mungkin bergantung

Jika ada bagian domain yang ikut dipakai:

- Normalisasi landmark
- Ambang degenerate
- Feature extraction awal

Semua harus diberikan dari `docs/ml-notes.md` atau keputusan baru.

## 4. Batch 5 — Classifier dan Translator

### 4.1 Aset yang harus dipetakan

| Aset                     | Data yang diminta                                                        |
| ------------------------ | ------------------------------------------------------------------------ |
| Dataset BISINDO          | Jumlah relawan, format data, label, ukuran file                          |
| Model classifier         | Format (TF.js / JSON weights), ukuran, jumlah parameter                  |
| Commit engine parameters | `minConfidence`, `stableMs`, `repeatHoldMs`, `noHandSpaceMs`, auto-space |
| Preset sensitivitas      | Daftar nilai dan cara menggunakannya                                     |

### 4.2 Domain dan integrasi

Data yang harus diberikan dari `docs/ml-notes.md` dan `src/config/translator.config.ts`:

- `extractFeatures(landmarks, handedness)`
- Golden-vector test TS vs Python
- `createCommitEngine(config)` lengkap
- `lib/ml/classifier.ts` (muat model, `predict(features)`, `tf.tidy`/dispose, dynamic import)
- Hook `useTranslator`
- `ConfidenceMeter`, `ResultPanel`
- Toolbar: Spasi, Hapus, Bersihkan, Salin, Baca (TTS dengan deteksi dukungan dan cadangan visual)
- Pintasan keyboard dan `aria-live`
- Layout dua kolom desktop dan tumpuk mobile, mode layar penuh
- Pengaturan cepat: sensitivitas, mirror
- Catatan tetap “bukan pengganti juru bahasa isyarat”
- Evaluasi awal tercatat di `ml/reports/` dan ringkasannya di `docs/progress.md`

### 4.3 Track ML (paralel)

Data yang harus disediakan:

| Item                                                  | Data yang diminta                                                                       |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Halaman `/dev/collect`                                | Form rekam vektor landmark + label (tanpa gambar), ekspor JSON, hitung sampel per kelas |
| Formulir persetujuan relawan dan protokol pengumpulan | Variasi cahaya, jarak, latar                                                            |
| Skrip latih                                           | Dataset, target model, seed                                                             |
| Skrip evaluasi                                        | Akurasi top-1, precision/recall per huruf, confusion matrix                             |
| Skrip ekspor ke TF.js                                 | `meta.json` (versi model, daftar kelas)                                                 |
| `reference-poses.json`                                | Daftar pose referensi untuk hint P1                                                     |

## 5. Batch 6 — Learn Mode

Data yang harus disediakan:

| Item                             | Data yang diminta                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------ |
| Struktur unit/pelajaran          | Dari `labels.json`                                                                               |
| Aturan buka unit                 | Syarat, kriteria, urutan                                                                         |
| XP, streak harian, level, badge  | Semua aturan dan nilai default                                                                   |
| Zona waktu perangkat             | Untuk streak harian                                                                              |
| Zustand store dengan `persist`   | Versi skema, migrasi                                                                             |
| Halaman `/learn`                 | Peta jalur (`ProgressPath`), header XP/streak/level                                              |
| Halaman pelajaran                | Langkah Kenali (kartu referensi), Latih (kamera + validasi memakai commit engine), Kuis (3 soal) |
| Umpan balik                      | Konfeti, centang, bunyi opsional, getar; salah: getar bingkai + panel referensi                  |
| Huruf `needs_owner_content`      | Ditampilkan jujur, tanpa karangan                                                                |
| Layar selesai pelajaran dan unit | Banner badge                                                                                     |
| Reset progres dari Pengaturan    | Aksi dan konfirmasi                                                                              |

## 6. Batch 7 — Kamus dan Kartu Darurat

Data yang harus disediakan:

| Item                              | Data yang diminta                                                    |
| --------------------------------- | -------------------------------------------------------------------- |
| `/dictionary`                     | Grid A–Z, pencarian, filter, penanda dipelari                        |
| `/dictionary/[slug]`              | Detail, referensi, "Latih huruf ini"                                 |
| `generateStaticParams`            | Daftar slug untuk setiap huruf                                       |
| Metadata per huruf                | Judul, deskripsi, Open Graph untuk setiap huruf                      |
| `/emergency`                      | Daftar kartu, tampilan layar penuh, TTS, "Balik layar" (rotasi 180°) |
| Frasa kustom tersimpan lokal      | Validasi Zod, batas panjang                                          |
| Buka tanpa kamera dan tanpa model | Syarat dan batasan fitur                                             |

## 7. Batch 8 — Pengaturan, Panduan, Tentang, Privasi, SEO

Data yang harus disediakan:

| Item                          | Data yang diminta                                                                   |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| `/settings`                   | Sesuai `CONTENT.md` bagian H, semua opsi tersimpan lokal                            |
| "Hapus semua data saya"       | Konfirmasi dan aksi reset                                                           |
| `/guide`                      | Konten lengkap panduan                                                              |
| `/about`                      | Konten tentang proyek                                                               |
| `/privacy`                    | Kebijakan privasi                                                                   |
| Sitemap, robots, 404 kustom   | Format dan konten                                                                   |
| Vercel Analytics tanpa cookie | Konfigurasi                                                                         |
| Audit jaringan                | Pastikan tidak ada pelacak pihak ketiga dan tidak ada permintaan berisi data kamera |

## 8. Batch 9 — Polish

Data yang harus disediakan:

| Item                             | Data yang diminta                                                            |
| -------------------------------- | ---------------------------------------------------------------------------- |
| Sapu motion                      | Karakter berbeda per section, reduced motion lengkap, jeda saat kamera aktif |
| Audit aksesibilitas              | Hasil axe, keyboard penuh, pembaca layar, kontras, fokus                     |
| Uji perangkat nyata              | Android Chrome, iOS Safari, laptop; catat FPS dan waktu muat model           |
| Optimasi                         | Ukuran bundle, gambar, cache model dan aset                                  |
| Verifikasi Definition of Done    | Checklist akhir                                                              |
| Update dokumentasi               | `docs/progress.md`, README, `ml/README.md`                                   |
| Bagian Hasil di `CONTENT.md` J.1 | Hasil evaluasi nyata (dengan persetujuan pemilik)                            |

## 9. Batch 10 — P1 Terpilih (urut prioritas)

Data yang harus disediakan:

| Item                       | Data yang diminta                                                              |
| -------------------------- | ------------------------------------------------------------------------------ |
| F11 Mesin petunjuk isyarat | Aturan, kalimat dari `CONTENT.md` E.4                                          |
| F9 Teks ke Abjad Jari      | Spesifikasi fitur                                                              |
| F10 Mode Percakapan        | Skrip/aturan percakapan                                                        |
| F14 PWA                    | Manifest, service worker, cache model/aset, indikator offline                  |
| F16 E2E Playwright         | Kamera palsu (`--use-fake-device-for-media-stream`), konfigurasi Lighthouse CI |
| F13 Game kuis              | Soal dan aturan                                                                |
| F12 Angka 0–9              | Bila dataset siap                                                              |
| F15 Kata sehari-hari       | Bila sumber terverifikasi                                                      |

## 10. Halaman yang harus dipastikan dari pemilik

1. Keputusan domain final untuk produksi.
2. Nilai ambang cahaya kurang.
3. Target FPS yang dimaksimumkan.
4. Detail LandmarkCanvas dari `UIUX.md` §2.1.
5. Data aset MediaPipe (ukuran, SHA-256, lisensi).
6. Dataset dan model BISINDO untuk Batch 5.
7. Keputusan akhir untuk selisih Batch 3 (LCP mobile dan JS awal).
8. Data konten untuk Batch 6 (unit/pelajaran, XP, streak, level, badge).
9. Data konten untuk Batch 7 (grid A–Z, detail huruf, kartu darurat, frasa kustom).
10. Data konten untuk Batch 8 (pengaturan, panduan, tentang, privasi, sitemap, robots, 404).
11. Data hasil untuk Batch 9 (audit aksesibilitas, uji perangkat, optimasi).
12. Spesifikasi fitur untuk Batch 10 (F11, F9, F10, F14, F16, F13, F12, F15).
