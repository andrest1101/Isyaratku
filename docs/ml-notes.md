# Catatan ML — IsyaratKu

> **Status:** draf Batch 0, versi `0.1-batch0`, 27 Desember 2026.
>
> Dokumen ini membekukan bagian teknis yang **netral terhadap sistem isyarat** setelah
> spike Batch 0. Bagian yang bergantung pada keputusan pemilik (sistem isyarat, dataset,
> aset referensi, kelas, dan flag `dynamic`) **belum final** dan ditandai eksplisit.
> Jangan memulai pelatihan model produksi sebelum keputusan di §7 selesai dan versi
> dokumen ini dinaikkan menjadi spesifikasi final.

Dokumen ini adalah sumber kebenaran untuk pipeline fitur dan kelas. Implementasi Python
(training) dan TypeScript (inference) wajib mengikuti dokumen ini dan diuji dengan golden
vector yang sama. Jika satu sisi diubah, sisi lain dan golden vector wajib diubah bersamaan.

## 1. Ruang lingkup

- IsyaratKu mengenali **abjad jari** (fingerspelling), bukan bahasa isyarat lengkap dan
  bukan pengganti juru bahasa isyarat.
- Sistem isyarat sasaran (`BISINDO` atau `SIBI`) **belum ditetapkan pemilik**. PRD
  merekomendasikan BISINDO untuk v1, tetapi dokumen ini tidak menganggapnya final.
- Semua inferensi berjalan di browser. Tidak ada frame, gambar, atau landmark yang
  dikirim, disimpan, atau dicatat oleh aplikasi.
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

### 3.2 Normalisasi per tangan (usulan teknis, parameter belum final)

Untuk satu tangan dengan landmark `P_i = (x_i, y_i, z_i)`, `i = 0..20`:

1. **Koreksi aspek (usulan):** ubah koordinat gambar ke satuan lebar dengan
   `P'_i = (x_i, y_i * H / W, z_i)`, dengan `W × H` resolusi frame sumber. Ini mencegah
   jarak vertikal dan horizontal tercampur karena `x` dan `y` dinormalisasi terhadap
   dimensi yang berbeda.
2. **Relatif terhadap pergelangan:**
   `R_i = P'_i - P'_0` untuk semua `i`.
3. **Skala telapak:** `s = ||R_9||_2`, yaitu jarak landmark `0` (pergelangan) ke landmark
   `9` (pangkal jari tengah) pada ruang yang sama. Jika `s < minPalmScale`, frame
   dinyatakan **degenerate** dan dibuang.
4. **Normalisasi:**
   `Q_i = R_i / s` untuk semua `i`. Slot tangan diisi `Q_0..Q_20` (nilai `Q_0` selalu
   `(0, 0, 0)`).

Catatan: pemakaian `z` bersama `x`/`y` di atas adalah usulan. Dokumentasi MediaPipe
menyebut `z` memiliki skala yang kira-kira sama dengan `x`, tetapi belum diverifikasi
pada data nyata; keputusan memakai `z` atau hanya bidang 2D menunggu eksperimen Batch 5.

### 3.3 Vektor relatif antar pergelangan (belum final)

PRD §4.2 menetapkan 3 nilai relatif antar pergelangan tanpa menentukan tanda dan
skalanya. Usulan default untuk diuji:

- Jika kedua tangan hadir: `(P'_0,Right - P'_0,Left) / mean(s_Left, s_Right)`, memakai
  skala telapak masing-masing tangan sebelum normalisasi.
- Jika salah satu atau kedua tangan tidak hadir: `(0, 0, 0)`.

### 3.4 Slot Kiri/Kanan (belum final untuk kasus tepi)

- Slot dipilih dari kategori `handedness` skor tertinggi: `Left` → slot Left,
  `Right` → slot Right, dengan frame mentah tidak dicerminkan.
- Kasus tepi yang belum diputuskan dan wajib diuji di Batch 5: dua tangan dengan label
  sama, label keyakinan rendah, tangan yang tertukar antar-frame, dan perbedaan label
  antara kamera depan ponsel/laptop.

### 3.5 Penanganan frame degenerate (usulan teknis, ambang belum final)

- Jika ada tangan terdeteksi tetapi `s < minPalmScale`, **seluruh frame dibuang**
  (tidak menghasilkan vektor, tidak masuk smoothing/commit).
- Usulan nilai awal `minPalmScale = 1e-4` dalam satuan lebar ternormalisasi, untuk
  ditetapkan dari data, bukan dari perasaan.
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
| ML-1 | Sistem isyarat sasaran: BISINDO saja atau SIBI juga | Pemilik (PRD §14.1) |
| ML-2 | Sumber dataset dan jumlah relawan penanda isyarat | Pemilik (PRD §14.2) |
| ML-3 | Penyedia dan peninjau aset referensi huruf | Pemilik (PRD §14.3) |
| ML-4 | Daftar kelas final dan huruf ber-flag `dynamic` | Referensi komunitas + pemilik |
| ML-5 | Skala telapak: 2D atau 3D, koreksi aspek, ambang `minPalmScale` | Eksperimen Batch 5 |
| ML-6 | Definisi dan skala vektor relatif antar pergelangan | Eksperimen Batch 5 |
| ML-7 | Penanganan label `handedness` ganda/rendah dan urutan slot | Eksperimen Batch 5 |
| ML-8 | Pembagian data latih/validasi/uji per penanda isyarat | Dataset tersedia |

Sampai ML-1 sampai ML-8 selesai, dokumen ini tetap berstatus draf Batch 0 dan tidak boleh
disebut spesifikasi fitur final.
