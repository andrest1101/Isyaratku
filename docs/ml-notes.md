# Catatan ML — IsyaratKu

> **Status:** spesifikasi fitur pilot Batch 5, versi `1.0-pilot`, 28 Desember 2026.
>
> Transformasi numerik dibekukan untuk golden vector dan pengumpulan pilot. BISINDO v1
> sudah diputuskan pemilik; A–Z + `netral` hanya kandidat pengumpulan. Kelas statis,
> flag `dynamic`, aset referensi, dan kelayakan training tetap menunggu tinjauan.
> Spesifikasi pilot ini bukan persetujuan atas kebenaran label atau model produksi.

Dokumen ini adalah sumber kebenaran untuk pipeline fitur dan kelas. Implementasi Python
(training) dan TypeScript (inference) wajib mengikuti dokumen ini dan diuji dengan golden
vector yang sama. Jika satu sisi diubah, sisi lain dan golden vector wajib diubah bersamaan.

## 1. Ruang lingkup

- IsyaratKu mengenali **abjad jari** (fingerspelling), bukan bahasa isyarat lengkap dan
  bukan pengganti juru bahasa isyarat.
- Sistem isyarat sasaran: **BISINDO untuk v1**, diputuskan pemilik.
- Semua inferensi berjalan di browser. Di aplikasi produksi tidak ada frame, gambar, atau
  landmark yang dikirim, disimpan, atau dicatat. `/dev/collect` adalah pengecualian
  development-only yang eksplisit: setelah persetujuan tertulis, landmark berada di memori
  tab dan hanya keluar lewat unduhan JSON yang dipicu pemilik; tidak ada upload otomatis.
- Angka 0–9 berstatus P1 dan tidak termasuk spesifikasi awal.

## 2. Sumber landmark

Pipeline memakai `@mediapipe/tasks-vision@1.5.0`, `HandLandmarker`, `numHands: 2`,
`runningMode: "VIDEO"`, dan ambang keyakinan bawaan `0.5`. Verifikasi dokumentasi resmi
(27 Desember 2026):

- `https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js`
- `https://ai.google.dev/edge/mediapipe/solutions/setup_web`

Keluaran per tangan:

| Keluaran | Isi | Dipakai di fitur? |
| --- | --- | --- |
| `landmarks` | 21 titik `NormalizedLandmark`; `x`, `y` dinormalisasi terhadap lebar/tinggi gambar, `z` adalah kedalaman dengan pergelangan (`#0`) sebagai origin | Ya |
| `worldLandmarks` | 21 titik 3D dalam meter, origin di pusat geometris tangan | Tidak (dicatat untuk eksperimen Batch 5) |
| `handedness` | Kategori `Left`/`Right` milik subjek, bukan milik penonton; gambar yang dicerminkan horizontal akan membalik label | Ya, hanya untuk memilih slot |

Urutan 21 landmark mengikuti peta resmi MediaPipe: `0` pergelangan; `1–4` ibu jari
(CMC, MCP, IP, TIP); `5–8` telunjuk; `9–12` jari tengah; `13–16` jari manis; `17–20`
kelingking (masing-masing MCP, PIP, DIP, TIP).

**Perlakuan cermin:** frame mentah dari kamera (tidak dicerminkan) yang diberikan ke
model. Cermin di UI hanya mengubah tampilan video dan overlay. Dengan begitu label
`handedness` tetap mengikuti tangan subjek dan konsisten antara koleksi data dan
inferensi. Pengujian pada tangan nyata tetap wajib sebelum dataset dikumpulkan.

## 3. Vektor fitur 131 nilai

### 3.1 Tata letak (dibekukan untuk spike)

Vektor berukuran tetap **131** nilai `float32`, dengan urutan:

| Indeks | Jumlah | Isi |
| --- | --- | --- |
| `0..62` | 63 | Slot **Left**: 21 landmark × `(x, y, z)` hasil normalisasi, urut landmark `0..20` |
| `63..125` | 63 | Slot **Right**: 21 landmark × `(x, y, z)` hasil normalisasi, urut landmark `0..20` |
| `126` | 1 | Flag kehadiran tangan Left: `1` ada, `0` tidak |
| `127` | 1 | Flag kehadiran tangan Right: `1` ada, `0` tidak |
| `128..130` | 3 | Vektor relatif antar pergelangan `(dx, dy, dz)` |

- Tangan yang tidak terdeteksi di slotnya diisi `0` untuk 63 koordinatnya dan flag `0`.
- Vektor selalu tepat 131 nilai; tidak ada nilai yang di-*padding* di luar komposisi ini.

### 3.2 Normalisasi per tangan (pilot v1)

Untuk satu tangan dengan landmark `P_i = (x_i, y_i, z_i)`, `i = 0..20`:

1. **Koreksi aspek:** ubah koordinat gambar ke satuan lebar dengan
   `P'_i = (x_i, y_i * H / W, z_i)`, dengan `W × H` resolusi frame sumber. Ini mencegah
   jarak vertikal dan horizontal tercampur karena `x` dan `y` dinormalisasi terhadap
   dimensi yang berbeda.
2. **Relatif terhadap pergelangan:**
   `R_i = P'_i - P'_0` untuk semua `i`.
3. **Skala telapak:** `s = ||R_9||_2`, yaitu jarak landmark `0` (pergelangan) ke landmark
   `9` (pangkal jari tengah) pada ruang yang sama. `minPalmScale = 1e-4`. Jika
   `s < minPalmScale`, frame dinyatakan **degenerate** dan dibuang.
4. **Normalisasi:**
   `Q_i = R_i / s` untuk semua `i`. Slot tangan diisi `Q_0..Q_20` (nilai `Q_0` selalu
   `(0, 0, 0)`).

Catatan: pilot v1 memakai `z` bersama `x`/`y`. Skala `z` belum diverifikasi pada data
nyata; hasil pilot dapat memotivasi versi spesifikasi berikutnya. Jangan mengubah
transformasi tanpa menaikkan versi dan memperbarui golden vector serta training/inference.

### 3.3 Vektor relatif antar pergelangan (pilot v1)

PRD §4.2 menetapkan 3 nilai relatif antar pergelangan tanpa menentukan tanda dan
skalanya. Pilot v1 memakai:

- Jika kedua tangan hadir: `(P'_0,Right - P'_0,Left) / mean(s_Left, s_Right)`, memakai
  skala telapak masing-masing tangan sebelum normalisasi.
- Jika salah satu atau kedua tangan tidak hadir: `(0, 0, 0)`.

### 3.4 Slot Kiri/Kanan dan kasus ambigu (pilot v1)

- Slot dipilih dari kategori `handedness`: `Left` → slot Left, `Right` → slot Right,
  dengan frame mentah tidak dicerminkan. Skor kategori minimal `0.5`.
- Seluruh frame dibuang jika ada skor di bawah `0.5`, handedness tidak dikenali,
  kategori duplikat, lebih dari dua tangan, landmark malformed, atau tangan degenerate.
- Tidak dilakukan pencocokan identitas tangan lintas-frame pada pilot v1. Pertukaran label
  slot wajib dicatat sebagai keterbatasan/evaluasi; jangan menyamakan urutan array keluaran
  MediaPipe dengan identitas kiri/kanan.

### 3.5 Penanganan frame degenerate (pilot v1)

- Jika ada tangan terdeteksi tetapi `s < minPalmScale`, **seluruh frame dibuang**
  (tidak menghasilkan vektor, tidak masuk smoothing/commit).
- Nilai pilot `minPalmScale = 1e-4` dalam satuan lebar ternormalisasi. Catat frame yang
  dibuang untuk evaluasi; nilai dapat berubah hanya melalui versi spesifikasi baru.
- Jika tidak ada tangan terdeteksi sama sekali, vektor 131 berisi nol dan flag `0`;
  pipeline tidak memanggil classifier dan memberi sinyal "tidak ada tangan" ke mesin
  commit (untuk spasi otomatis).

## 4. Protokol golden vector fitur

Mulai Batch 5, implementasi Python dan TypeScript wajib lulus golden vector yang sama:

1. **Input kanonik** disimpan sebagai JSON: `width`, `height`, daftar tangan berisi
   `handedness` (`Left`/`Right`) dan 21 landmark `(x, y, z)` mentah, termasuk kasus
   nol tangan, satu tangan kiri, satu tangan kanan, dua tangan, dan frame degenerate.
2. **Output acuan** adalah vektor 131 `float32` hasil implementasi Python.
3. Implementasi TypeScript harus menghasilkan vektor yang sama dengan toleransi
   absolut `1e-6` (nilai `0` persis untuk slot kosong).
4. Golden vector fitur ini **berbeda** dari golden vector ekspor MLP di §6. Jangan
   mencampur keduanya.

## 5. Kelas dan flag `dynamic` (belum final)

- PRD §4.3 menetapkan v1: **A–Z** (26 kelas) + **`netral`** (tangan terlihat tetapi
  bukan huruf), sehingga 27 kelas. Daftar ini belum diverifikasi terhadap sistem isyarat
  yang dipilih pemilik dan **belum boleh dipakai untuk melatih model**.
- Huruf yang menurut acuan komunitas memerlukan gerakan diberi `dynamic: true`:
  dikecualikan dari classifier statis dan ditampilkan sebagai "lihat peragaan".
- **Belum ada huruf yang ditandai `dynamic` oleh agen.** Penentuan huruf dinamis wajib
  berasal dari referensi BISINDO/SIBI yang sah dan ditinjau komunitas, bukan dari
  asumsi atau pengetahuan umum model.
- Kelas `netral` adalah kelas data, bukan huruf; ia tidak pernah di-commit sebagai teks.
- Angka 0–9 (P1) tidak masuk output classifier tahap awal.
- Jumlah output classifier produksi belum ditetapkan (bergantung pada jumlah huruf
  statis + `netral` setelah flag `dynamic` final). Model smoke Batch 0 memakai 3 kelas
  dummy yang bukan huruf.

## 6. Uji kelayakan ekspor Batch 0 (bukan model isyarat)

Eksperimen `ml/experiments/export-smoke/train_export.py`:

- Data latih/validasi dan 5 vektor uji dibuat **acak dan sintetis** dengan seed tetap;
  tidak ada hubungannya dengan bahasa isyarat.
- Arsitektur: MLP `131 → 64 ReLU → 32 ReLU → 3 softmax` (kelas dummy `sintetis-0..2`).
- Tujuan: membuktikan alur `Keras (HDF5 .h5) → TF.js layers model → tf.loadLayersModel`
  di browser dan membandingkan 5 keluaran dengan Python.
- Lingkungan teruji: Python 3.11.18, TensorFlow/Keras 2.15.0, tensorflowjs 4.22.0.
  Ekspor `.keras` pada kombinasi ini menghasilkan nama bobot yang salah; `.h5` dengan
  `--input_format=keras --output_format=tfjs_layers_model` yang dipakai. Di Windows perlu
  stub import `tensorflow_decision_forests` karena TF-DF tidak mendukung Windows.
- Hasil: 5/5 argmax cocok; selisih absolut maksimum `1,19e-7` (WebGL) dan `1,79e-7`
  (CPU) terhadap toleransi `1e-4`; artefak TF.js 45.545 byte. Detail di
  `docs/progress.md` §5 dan `prototype/test-results/export-check-*.json`.
- Artefak tidak boleh dipakai sebagai model produk.

## 7. Keputusan yang menunggu pemilik atau data

| ID | Keputusan | Menunggu |
| --- | --- | --- |
| ML-1 | Sistem isyarat sasaran: BISINDO saja atau SIBI juga | **Selesai:** BISINDO v1 (pemilik, 27 Desember 2026) |
| ML-2 | Sumber dataset dan jumlah relawan | Pilot 1–3 relawan diusulkan; tidak cukup untuk klaim generalisasi. Konfirmasi/kumpulkan data |
| ML-3 | Penyedia dan peninjau aset referensi huruf | Pemilik/komunitas; belum tersedia |
| ML-4 | Daftar kelas final dan huruf ber-flag `dynamic` | Tinjauan komunitas + pemilik; A–Z + `netral` hanya kandidat pilot |
| ML-5 | Skala telapak, koreksi aspek, dan `minPalmScale` | **Dibekukan untuk pilot v1**; evaluasi dapat memerlukan versi baru |
| ML-6 | Definisi/skala vektor relatif antar pergelangan | **Dibekukan untuk pilot v1** |
| ML-7 | Handedness ganda/rendah dan slot | **Dibekukan untuk pilot v1:** discard frame ambigu, tanpa tracking lintas-frame |
| ML-8 | Pembagian data latih/validasi/uji per penanda isyarat | Dataset tersedia; pilot 1–3 signer tidak menjamin split representatif |

Spesifikasi transformasi numerik `1.0-pilot` boleh dipakai untuk golden vector dan
pengumpulan pilot. Ini bukan persetujuan atas kebenaran label, bukan validasi komunitas,
dan bukan izin melatih/merilis model produksi. Kelas dan evaluasi tetap digate oleh data
serta persetujuan yang sesuai.
