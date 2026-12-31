# Kebutuhan Pemilik - Data, Konten, dan Keputusan (Batch 5-10)

Dokumen ini merangkum apa yang masih perlu disediakan/diputuskan pemilik agar IsyaratKu
bisa maju dari pilot ke model produksi dan konten lengkap. Agent tidak boleh mengarang
data isyarat, gambar/video referensi, deskripsi bentuk tangan, flag `dynamic`, urutan unit,
atau frasa. Semua yang belum tersedia harus tetap berstatus `needs_owner_content`.

## 1. Data untuk classifier produksi

| Kebutuhan | Minimal sekarang | Target ideal | Catatan |
| --- | --- | --- | --- |
| Signer independen | 3 signer | 5–10 signer | **Keputusan final 31 Desember 2026: multi-signer dibatalkan total.** Signer tetap `pilot-01`; split `signer` mensyaratkan >= 3 signer sehingga model produksi tetap ditolak |
| Sesi per signer | 3-5 sesi dengan `sessionId` berbeda untuk `pilot-01` | multi-sesi per signer + signer tambahan | Keputusan pemilik 30 Desember 2026: signer tetap `pilot-01`, data dipecah menjadi 3-5 sesi; split `session` menerima minimal 3 sesi |
| Sampel per huruf | cukup untuk uji pipeline | bervariasi, jangan hanya 10 | Semua A–Z + `netral`; `dynamic` dan dua tangan perlu dicatat terpisah |
| Variasi kondisi | terang/dekat/polos (pilot) | terang & redup, dekat & jauh, latar polos & ramai | Kondisi dicatat per sampel di collector |
| Persetujuan & lisensi | tertulis di luar aplikasi | formulir `ml/collect/PROTOCOL.md` ditinjau & ditandatangani | Simpan bukti persetujuan terpisah dari dataset |
| Izin training | saat ini `trainingAllowed: false` | ubah ke `true` hanya setelah tinjauan label & izin | Jangan diubah sebelum ada persetujuan eksplisit |

Catatan penting:

- `pilot-01.json` (452 sampel, 1 signer, 82 menit, tanpa `sessionId`, `trainingAllowed: false`)
  tetap hanya untuk diagnostik pipeline. Jangan menambah data sintetis/karangan.
- Untuk data baru, jalankan `python -m ml.validate_dataset <file>` sebelum training.
- Evaluasi representatif wajib memakai split grup (`--split-by signer` atau `--split-by session`)
  dan melaporkan metrik per signer/sesi; angka split acak per sampel bukan klaim akurasi.
- **Keputusan multi-sesi (30 Desember 2026):** signer tetap `pilot-01`, tetapi data akan
  dipecah menjadi 3-5 sesi dengan `sessionId` berbeda. Evaluasi dapat memakai
  `--split-by session`, namun tetap satu signer sehingga hasilnya **tidak boleh diklaim
  sebagai multi-signer** atau generalisasi lintas signer. **Keputusan final 31 Desember
  2026:** multi-signer dibatalkan total; signer tetap `pilot-01`, multi-sesi hanya untuk
  diagnostik pipeline, `trainingAllowed` tetap `false`, dan model produksi ditolak/tidak
  diekspor sampai ada keputusan pemilik berikutnya.

## 2. Tinjauan label & kelas

- Konfirmasi daftar kelas statis A–Z dan definisi `netral` (pose apa yang dianggap netral,
  bukan sekadar contoh acak pilot).
- Tetapkan huruf yang `dynamic` (perlu gerakan) agar dikecualikan dari classifier statis dan
  ditampilkan "lihat peragaan".
- Tetapkan huruf yang membutuhkan dua tangan dan kebutuhan posisi slot Left/Right.
- Tinjau ulang semua label pilot; ubah status konten dari `needs_owner_content` hanya jika
  deskripsi/aset berasal dari pemilik atau sumber terverifikasi dengan `source`, `license`,
  dan `reviewedBy`.
- Tetapkan siapa yang menjadi `reviewedBy` dan bagaimana bukti tinjauan disimpan.

## 3. Artefak model produksi

Saat data dan evaluasi sudah memenuhi gerbang:

1. Latih dan evaluasi dengan split grup; simpan laporan di `ml/reports/` (metrik, cakupan
   grup per split, batas klaim).
2. Tuning parameter commit engine (`minConfidence`, `stableMs`, `repeatHoldMs`,
   `noHandSpaceMs`, preset sensitivitas) berdasarkan data evaluasi, bukan perkiraan.
3. Ekspor TF.js ke `public/models/bisindo/classifier/` (`model.json`, shard, `meta.json`).
4. `meta.json` wajib lolos `parseClassifierMeta`: `signSystem: "bisindo"`,
   `trainingAllowed: true`, `notForProduction: false`, `labelsReviewed: true`,
   `signerCount >= 3`, `inputDim: 131`, `outputDim` cocok dengan `outputLabels` unik,
   `datasetSha256` 64 hex. Bila belum ada, `/translator` tetap menampilkan
   "Model produksi belum tersedia" tanpa fallback pilot.
5. Uji H-A-L-O dan uji perangkat nyata sebelum rilis.

**Catatan 31 Desember 2026:** dengan keputusan final single-signer (multi-signer
dibatalkan), gerbang `signerCount >= 3` tidak terpenuhi. Langkah 1-5 tidak dijalankan,
tidak ada ekspor ke `public/models/bisindo/classifier/`, `trainingAllowed` tetap `false`,
dan tidak ada klaim H-A-L-O produksi.

## 4. Konten & aset Batch 6-8

Status per 31 Desember 2026:

- **Kamus/abjad (sudah diisi, perlu tinjauan komunitas)**: 26 aset WebP di
  `public/signs/bisindo/letters/` berasal dari foto AI Gemini berdasarkan referensi pose
  BISINDO pemilik; semua entri `status: "ready"`, `reviewedBy: "Pemilik proyek"`, source
  dan lisensi tercatat. Deskripsi bentuk tangan masih generik, `handCount`/`dynamic`/
  `similarTo` mengikuti rekomendasi unit yang disetujui pemilik. Entri tanpa aset tetap
  memakai fallback "Peragaan menyusul". Mohon tinjau ulang bersama komunitas; foto asli
  atau koreksi dapat menggantikan aset/deskripsi.
- **Belajar (sudah berjalan, sebagian asumsi)**: urutan unit dan ambang XP/level/unlock
  ada di `src/config/learn.config.ts`. Unit 7 (Ejaan kata pendek) dan 8 (Angka 0-9)
  berstatus `coming_soon` dan menunggu konten. `reference-poses.json` untuk mesin petunjuk
  (Batch 10) dan daftar frasa latihan belum tersedia.
- **Darurat (sudah berisi 10 frasa dari `CONTENT.md`)**: daftar frasa resmi berasal dari
  `CONTENT.md` yang disetujui pemilik; frasa tambahan buatan pengguna tersimpan lokal.
  Bila pemilik ingin frasa resmi lain, perlu ditambahkan ke `CONTENT.md` dan konten.
- **Teks-ke-isyarat (F9, 31 Desember 2026)**: sudah berjalan memakai 26 aset huruf
  `ready` yang ada; ketikan dinormalisasi menjadi huruf A-Z dan spasi (maks. 24 huruf).
  Tidak ada kosakata/frasa tambahan atau aset baru yang dikarang.
- **Mode Percakapan (F10, 31 Desember 2026)**: shell dua sisi + riwayat di memori sudah
  ada; sisi kamera/abjad jari menampilkan "Pengenal abjad jari belum tersedia" dan
  menunggu model produksi.
- **Game kuis (F13, 31 Desember 2026)**: "Tebak Isyarat" memakai aset huruf yang ada;
  mode "Isyaratkan!" berstatus "Menyusul" sampai kamera/model tersedia.
- **Panduan/Tentang/Privasi**: teks sudah tersedia di `src/content/id/*` sesuai
  `CONTENT.md`; alamat kontak resmi untuk `/privacy` masih ditunggu pemilik.

## 5. Keputusan produk/UI yang masih terbuka

- Cara bantuan untuk state `ditolak`: saat ini tombol coba lagi memakai alur izin kamera;
  bila diinginkan tautan/penjelasan "Lihat caranya" terpisah, tambahkan teks resmi di
  `CONTENT.md` §D.3/§D.4.
- Perilaku kamera depan/belakang di ponsel (default `facingMode: "user"` sudah dipakai;
  perlu keputusan bila ingin tombol ganti kamera khusus).
- Apakah TTS perlu pilihan suara/bahasa selain `id-ID`.
- Persetujuan target performa (LCP mobile, FPS minimum) setelah uji perangkat nyata;
  gunakan `docs/device-test-checklist.md` untuk mencatat hasil.

## 6. Status teknis yang sudah siap menunggu data

- Adapter classifier produksi + validasi `meta.json` tanpa fallback pilot.
- Hook `useTranslator` (smoothing + commit engine + single-flight inference) dan UI
  `/translator` lengkap dengan state jujur model belum tersedia.
- `/dev/collect` mencatat `sessionId`; tooling Python mendukung `--split-by signer|session`.
- Lighthouse lokal desktop 31 Desember 2026 (3 run, median): Performance 1, Accessibility
  1, Best Practices 0.96, SEO 1, LCP 250-254 ms, CLS 0, TBT 0. Anggaran JS awal landing
  < 150 KB gzip **belum tercapai** (transfer skrip ~312-319 KiB, 17 request); total
  transfer ~449-456 KiB. Uji perangkat nyata, 4G, Lighthouse production, dan offline penuh
  PWA belum dilakukan.
- PWA (F14): manifest, ikon, service worker (precache halaman inti + runtime cache aset
  same-origin), dan indikator offline sudah terpasang; registrasi hanya production.
  Offline penuh belum diklaim/diuji di perangkat nyata.
