# Progres IsyaratKu

## Status saat ini - 1 Januari 2027

- **Tahap:** Batch 6-8 selesai dan terverifikasi. Batch 9 (Polish) dikerjakan sebagian;
  Batch 10 mengerjakan fitur yang tidak diblokir: F9 Teks ke Abjad Jari, F10 Mode
  Percakapan (sisi teks/TTS; sisi kamera menunggu model produksi), F13 Game kuis, F14 PWA
  (implementasi; verifikasi offline penuh di perangkat nyata belum dilakukan), dan F16
  E2E + Lighthouse CI. Model produksi tetap ditolak/diblokir; `/translator` menampilkan
  state jujur "Model produksi belum tersedia" tanpa prediksi palsu.
- **Keputusan single-signer final (31 Desember 2026):** multi-signer dibatalkan total.
  Signer tetap `pilot-01`; multi-sesi dengan `sessionId` berbeda tetap boleh untuk
  diagnostik pipeline. Hasil evaluasi tidak boleh diklaim multi-signer/generalisasi lintas
  signer, dan `trainingAllowed` tetap `false`.
- **Cabang kerja:** `dev` (menggantikan `feature/isyaratku-mvp` atas persetujuan pemilik).
  `main` tidak disentuh. Semua perubahan di-commit manual oleh pemilik; agen tidak
  menjalankan `git commit`/`git push`.
- **Yang sudah selesai:** Batch 0-5 (prototipe kamera, scaffold, desain system, landing,
  kamera/landmark, fondasi pilot koleksi, integrasi translator dengan model produksi
  diblokir), Batch 6-8 (lihat bagian 15), dan Batch 9-10 yang tidak diblokir (lihat
  bagian 16).
- **Yang masih terbuka:** dataset multi-sesi `pilot-01` dan artefak model produksi, uji
  perangkat nyata Android/iOS/Firefox/4G, H-A-L-O produksi, klaim offline penuh PWA, F10
  sisi kamera, F11/F12/F15, tinjauan komunitas atas asumsi `handCount`/`dynamic` dan
  deskripsi bentuk tangan, alamat kontak resmi untuk `/privacy`, serta anggaran JS awal
  landing < 150 KB gzip yang belum tercapai.

## 1. Keputusan pemilik, konflik, dan resolusi

### 1.1 Persetujuan pemilik pada sesi Batch 0

1. Spike teknis netral sistem boleh dikerjakan sekarang meskipun keputusan sistem isyarat,
   dataset, dan aset referensi belum diambil. Bagian yang bergantung pada keputusan itu
   tetap ditunda dan ditandai belum final.
2. `dev` resmi menjadi cabang kerja menggantikan `feature/isyaratku-mvp`.
3. Otoritas mengikuti domainnya: instruksi eksplisit pemilik serta guardrail proses,
   privasi, dan keselamatan di `AGENTS.md`; kebenaran produk/domain di `PRD.md`; tampilan
   di `UIUX.md`; teks di `CONTENT.md`; urutan kerja di `TASK.md`. Konflik langsung
   dilaporkan ke pemilik.

### 1.2 Konflik yang ditemukan dan resolusinya

| # | Konflik | Resolusi yang dipakai |
| --- | --- | --- |
| 1 | Brief di `README.md` root menyebut platform berbasis AI dengan rencana pengenalan gerakan dinamis; `PRD.md`/`CONTENT.md` membatasi v1 pada pengenalan **abjad jari** dan menempatkan gerakan dinamis di luar v1 (P2), dengan daftar klaim terlarang di PRD §1.4 | `PRD.md`/`CONTENT.md` menang untuk kebenaran produk. Pemilik memutuskan `README.md` root diperbaiki pada Batch 1 agar konsisten dengan PRD (lihat §1.4); Batch 0 tidak mengubah README. |
| 2 | `TASK.md` menyebut cabang `feature/isyaratku-mvp`; pemilik memakai `dev` | `dev` dipakai untuk seluruh kerja; `main` tidak disentuh. |
| 3 | `TASK.md` menulis urutan otoritas dokumen berlapis; pemilik mengusulkan otoritas per domain | Urutan persetujuan pemilik §1.1 butir 3 dipakai; konflik dilaporkan, bukan diputuskan sendiri. |
| 4 | Brief merencanakan pengenalan statis lalu dinamis; `PRD.md` §4.3 menetapkan huruf yang butuh gerakan ditandai `dynamic: true` dan dikeluarkan dari classifier statis | Mengikuti `PRD.md`. Tidak ada huruf yang ditandai `dynamic` oleh agen; verifikasi menunggu referensi komunitas. Pemilik menegaskan pengenalan dinamis tidak diimplementasikan di MVP. |
| 5 | `TASK.md` mensyaratkan jawaban keputusan 1–3 PRD §14 sebelum Batch 0; jawaban belum ada saat Batch 0 dimulai | Pemilik mengizinkan hanya spike netral sistem pada Batch 0 dan menjawab keputusan 1–3 pada 27 Desember 2026 (lihat §1.4). Tidak ada data/kelas/aset isyarat yang dikarang. |
| 6 | `PRD.md`/`TASK.md` menempatkan dokumen privat di `docs/`, sedangkan `.gitignore` mengabaikan `PRD.md`, `UIUX.md`, `CONTENT.md`, `AGENTS.md` di root | Pemilik memutuskan dokumen privat **tetap di root dan tetap di-ignore**. `docs/` hanya berisi dokumen yang memang dilacak (`progress.md`, `ml-notes.md`). Butir TASK Batch 1 "pindahkan dokumen ke `/docs`" tidak dijalankan atas keputusan pemilik. |
| 7 | `TASK.md` menjadwalkan pemasangan dependensi aplikasi di Batch 1; spike membutuhkan dependensi lebih awal | Dependensi Batch 0 hanya dipasang terisolasi di `prototype/` dan `ml/.venv` (keduanya di-ignore). Pemilik menyetujui scaffold Next.js final dan dependensi Batch 1 dimulai tanpa menunggu dataset/aset (lihat §1.4). |
| 8 | `PRD.md` memakai istilah "Fase" (Fase 0, Fase 5), `TASK.md` memakai "Batch" | Dianggap penomoran yang sama; dokumen Batch 0 memakai "Batch" untuk urutan kerja dan menyebut "Fase" hanya saat mengutip PRD. |
| 9 | `PRD.md` §5 menulis classifier di `/public/models/classifier`; pemilik meminta dataset, model, aset, dan label dipisah per sistem isyarat | Mengikuti keputusan pemilik: path memakai sistem isyarat (`ml/datasets/{sistem}/`, `public/models/{sistem}/classifier`, `public/signs/{sistem}/`). `translatorConfig.signSystem` berasal dari konfigurasi, bukan string yang tersebar di kode. |

### 1.3 Keputusan PRD §14

| # | Keputusan | Status |
| --- | --- | --- |
| 1 | Sistem isyarat: BISINDO saja atau SIBI juga | **Dijawab pemilik 27 Desember 2026:** BISINDO saja untuk v1; SIBI direncanakan sebagai fase berikutnya (P2), arsitektur disiapkan agar dapat diperluas atau dibatalkan. Lihat §1.4. |
| 2 | Sumber dataset dan jumlah relawan penanda isyarat | **Dijawab pemilik 27 Desember 2026:** belum ada dataset; akan dikumpulkan sendiri lewat `/dev/collect` dengan target awal 5–10 relawan setelah protokol persetujuan dan pengumpulan disiapkan. Lihat §1.4. |
| 3 | Penyedia dan peninjau aset referensi huruf | **Dijawab pemilik 27 Desember 2026:** belum ada aset; akan disediakan pemilik/komunitas dengan izin. Sementara memakai `needs_owner_content` dan "Peragaan menyusul". Lihat §1.4. |
| 4 | Domain final dan nama repo | Belum dijawab; diperlukan sebelum Batch 3. |
| 5 | Penguji keterpakaian dan akses ke Teman Tuli | Belum waktunya (sebelum Batch 9). |
| 6 | Lembaga/komunitas peninjau konten | Belum waktunya (sebelum rilis). |

### 1.4 Keputusan pemilik 27 Desember 2026 (PRD §14 dan tambahan)

1. **Sistem isyarat:** BISINDO saja untuk v1. SIBI tidak termasuk v1, direncanakan
   sebagai fase berikutnya (P2), dan dapat dibatalkan. Arsitektur harus siap diperluas:
   `signSystem: "bisindo"` disimpan sebagai konfigurasi, bukan string yang tersebar di
   kode; dataset, model, aset, dan label dipisah per sistem (`ml/datasets/bisindo/`,
   `public/models/bisindo/`, `public/signs/bisindo/`); UI disiapkan untuk menampilkan
   pemilih sistem hanya bila lebih dari satu sistem aktif; label BISINDO dan SIBI tidak
   dicampur dalam satu classifier; tidak ada klaim dukungan SIBI sebelum diimplementasikan
   dan diuji.
2. **Dataset:** belum ada dataset. Pemilik akan mengumpulkan sendiri lewat `/dev/collect`
   bersama relawan setelah protokol persetujuan dan protokol pengumpulan disiapkan. Target
   awal 5–10 relawan. Tidak boleh membuat dataset palsu atau memakai dataset tanpa lisensi.
3. **Aset referensi:** belum ada aset. Pemilik atau komunitas dengan izin akan
   menyediakannya. Sampai saat itu entri memakai status `needs_owner_content` dan tampilan
   huruf tipografis dengan "Peragaan menyusul". Tidak boleh mengarang gambar atau deskripsi
   isyarat.
4. **Cabang kerja:** `dev`.
5. **Dokumen privat:** tetap di root dan di-ignore.
6. **README root:** diperbaiki pada Batch 1 agar konsisten dengan PRD (abjad jari, bukan
   penerjemah bahasa isyarat; tanpa klaim pengenalan dinamis).
7. **Pengenalan dinamis:** tidak diimplementasikan di MVP.
8. **Batch 1:** disetujui dimulai tanpa menunggu dataset/aset, terbatas pada fondasi
   (Next.js App Router, TypeScript strict, Tailwind, ESLint, Prettier, Vitest, Playwright).
   Tidak termasuk classifier, dataset, aset, UI lengkap, backend, autentikasi, atau
   analitik. Tidak ada commit/push oleh agen.
9. **Urutan pengumpulan:** dataset dan aset referensi dikumpulkan pemilik menjelang batch
   yang membutuhkannya, bukan sebagai syarat scaffold Batch 1.

## 2. Verifikasi dokumentasi resmi MediaPipe

Diperiksa 27 Desember 2026 dari:

- `https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js`
- `https://ai.google.dev/edge/mediapipe/solutions/setup_web`
- `https://huggingface.co/litert-community/MediaPipe-HandLandmarker-Full`
- `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`

Temuan yang dipakai prototipe:

- Paket: `@mediapipe/tasks-vision@1.5.0`; API `FilesetResolver.forVisionTasks(path)` dan
  `HandLandmarker.createFromOptions(vision, options)`.
- Mode Web yang tersedia: `IMAGE` dan `VIDEO` (bukan `LIVE_STREAM`, yang hanya untuk
  platform native). Kamera live di Web memakai `runningMode: "VIDEO"` dengan loop
  `requestAnimationFrame`; prototipe memakai `requestVideoFrameCallback` dengan cadangan rAF.
- `numHands: 2`; ambang `minHandDetectionConfidence`, `minHandPresenceConfidence`, dan
  `minTrackingConfidence` default `0.5`; prototipe memakai nilai default tersebut.
- Delegate: `GPU` (WebGL/WebGPU) dengan cadangan `CPU` (WASM). Prototipe mencoba GPU lalu
  CPU untuk preferensi default, dan menyediakan `?delegate=CPU` untuk menguji jalur CPU.
- Keluaran `landmarks` memakai koordinat ternormalisasi (`x`, `y` terhadap lebar/tinggi
  gambar; `z` ber-origin di pergelangan). `worldLandmarks` (meter) tidak dipakai fitur.
- Dokumentasi resmi menyatakan: *"Left and Right handedness correspond to the subject's
  hands, not the viewer. Passing a horizontally mirrored image will invert these outputs."*
  Karena itu frame mentah **tidak dicerminkan** sebelum masuk model; cermin hanya pada
  tampilan CSS video/overlay.
- WASM harus di-host sendiri lewat `FilesetResolver.forVisionTasks("/mediapipe/wasm")`.
  Tanpa argumen path, resolver memakai CDN pihak ketiga; prototipe tidak melakukannya.
- Model resmi terbaru adalah **HandLandmarker (full, float16)**. Tautan di halaman model
  (`huggingface.co/litert-community/MediaPipe-HandLandmarker-Full/resolve/main/hand_landmarker.task`)
  byte-identik dengan tautan GCS yang dipakai skrip:

  | Properti | Nilai terverifikasi |
  | --- | --- |
  | Ukuran | `7.819.105` byte |
  | SHA-256 | `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1` |
  | Lisensi | Apache-2.0 |
  | Verifikasi | SHA-256 dicek ulang oleh `prototype/scripts/prepare-assets.mjs` sebelum model ditulis |

  `LICENSE` dan `NOTICE` dari paket `@mediapipe/tasks-vision` disalin ke
  `prototype/public/mediapipe/` bersama `provenance.json`.

- Berkas WASM yang benar-benar diminta `forVisionTasks` hanya
  `vision_wasm_internal.js` (`345.233` byte) dan `vision_wasm_internal.wasm`
  (`13.793.926` byte). Varian `mask_tracker` tidak dipakai Hand Landmarker dan tidak
  disalin ke prototipe.
- Fixture kamera palsu memakai contoh resmi
  `https://storage.googleapis.com/mediapipe-tasks/hand_landmarker/woman_hands.jpg`
  (640×960, `67.719` byte, SHA-256
  `70cbeb38e198c9862202e0979c21a99b40ca980d3e7b250176c85b1636a40f12`), diubah menjadi
  `woman_hands.y4m` 480×720@30fps. Gambar ini hanya fixture teknis, bukan aset isyarat,
  dan tidak di-commit.

## 3. Dependensi Batch 0 dan alasannya

Semua dependensi Batch 0 terisolasi dan tidak menjadi dependensi aplikasi final.

| Paket / lingkungan | Versi | Alasan |
| --- | --- | --- |
| `prototype/package.json` — `@mediapipe/tasks-vision` | `1.5.0` | `HandLandmarker` dua tangan, WASM di-host sendiri |
| `@tensorflow/tfjs` | `4.22.0` | Memuat model layers TF.js (`tf.loadLayersModel`) di browser untuk uji golden vector |
| `vite` | `8.4.6` | Server dev/build halaman prototipe multi-halaman |
| `typescript` | `7.1.2` | Pemeriksaan tipe ketat (`noUncheckedIndexedAccess`) |
| `@types/node` | `26.6.12` | Tipe Node untuk config dan e2e |
| `@playwright/test` | `1.66.1` | E2E Chrome headless dengan kamera palsu; memakai Chrome lokal (`channel: "chrome"`), tanpa mengunduh browser Playwright |
| `prototype/pnpm-workspace.yaml` | — | `allowBuilds: core-js: true` agar skrip instalasi `core-js` (dependensi transitif TF.js) diizinkan pnpm 12 |
| `ml/.venv` — Python | `3.11.18` | Satu-satunya kombinasi yang kompatibel dengan pin `tensorflowjs 4.22.0` (detail di §5) |
| `tensorflow` / `keras` | `2.15.0` / `2.15.0` | Kompatibel dengan `tensorflow-decision-forests 1.8.1` yang diwajibkan `tensorflowjs 4.22.0` |
| `tensorflowjs` | `4.22.0` | Konverter Keras ke format layers TF.js |
| `numpy` | `1.26.4` | Dependensi training/vektor golden |
| `setuptools` | `80.10.2` (`<81`) | `tensorflow-hub 0.16.1` masih mengimpor `pkg_resources`; setuptools ≥81 menghapusnya |
| Pillow (Python global) | `12.3.0` | Hanya membuat fixture Y4M dari gambar contoh untuk kamera palsu Playwright |

Riwayat uji lingkungan Python (nyata, bukan asumsi):

1. Python 3.13 + `tensorflow==2.22.1` + `tensorflowjs==4.22.0` → resolusi pip gagal:
   `tensorflowjs` menarik `tensorflow-decision-forests 1.8.1` yang mensyaratkan
   `tensorflow~=2.15.0`. Memaksa `--no-deps` bukan jalur yang dipakai.
2. Python 3.11.18 + `tensorflow==2.15.1` + `tensorflowjs==4.22.0` → import gagal karena
   TF-DF 1.8.1 membutuhkan tepat TensorFlow 2.15.0; setelah diturunkan ke 2.15.0 tetap
   gagal karena paket TF-DF Windows tidak didukung (wheel-nya berisi `inference.so` ELF
   Linux, sehingga `tensorflowjs` gagal diimpor). Ini masalah upstream yang terdokumentasi
   di dokumentasi TF-DF dan issue TensorFlow.js.
3. Solusi yang dipakai: Python 3.11.18 + TF/Keras 2.15.0 + `tensorflowjs 4.22.0`; skrip
   ekspor mendaftarkan stub modul `tensorflow_decision_forests` **hanya di Windows**
   sebelum mengimpor `tensorflowjs`. Jalur ekspor Keras MLP tidak memanggil TF-DF. Di
   Linux/macOS modul asli yang dipakai. Workaround ini tercatat di `model-info.json`.

## 4. Hasil spike kamera + HandLandmarker

**Lingkungan ukur:** Windows, Chrome `159.0.8154.113` headless lewat Playwright 1.66.1,
kamera palsu fixture `woman_hands.y4m` 480×720@30fps, model full float16, dua tangan,
`@mediapipe/tasks-vision@1.5.0`, GPU laptop NVIDIA GeForce RTX 2050 (ANGLE Direct3D11).
Ini **bukan** pengukuran webcam fisik atau ponsel.

| Skenario | Delegate | Tangan / landmark | Handedness | FPS loop | FPS sumber video | Inferensi p50 | Inferensi p95 | Render p50 | Jeda tunggu p50 | Bottleneck | Frame / durasi | Muat model | Track berhenti | Request eksternal |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Default (GPU → cadangan CPU) | `GPU` | 2 / 42 | Left 95%, Right 97% | **29,98** | 29,97 | **9,8 ms** | **10,9 ms** | 0,3 ms | 21,4 ms | Sumber kamera | 180 frame / 5,97 dtk | 734,9 ms | Ya | 0 |
| `?delegate=CPU` | `CPU` | 2 / 42 | Left 96%, Right 95% | **22,58** | 29,90 | **42,1 ms** | **43,8 ms** | 0,2 ms | 0,4 ms | Inferensi | 137 frame / 6,02 dtk | 725,0 ms | Ya | 0 |

Bukti JSON: `prototype/test-results/camera-default-gpu-with-cpu-fallback.json` dan
`prototype/test-results/camera-cpu.json`.

Cara ukur dan catatan:

- FPS loop dihitung dari timestamp `performance.now()` sebelum `detectForVideo`:
  `(jumlah frame - 1) / (timestamp terakhir - timestamp pertama)`, sampel 6 detik setelah
  tombol "Reset ukur FPS". Latensi inferensi adalah durasi panggilan `detectForVideo`
  (p50/p95). Render p50 adalah durasi `handleResult` (overlay + pembaruan DOM).
- Sejak investigasi 7.5 fps (§4.1), prototipe mengukur pemisahan bottleneck:
  `FPS sumber video` dari `presentedFrames` metadata `requestVideoFrameCallback` (laju
  presentasi video, terlepas dari berapa frame yang diproses), `FPS callback rVFC` (laju
  callback loop), `Jeda tunggu p50` (waktu menganggur antara selesai render dan callback
  berikutnya), `Frame rate track` dari `MediaStreamTrack.getSettings()`, dan label
  `Bottleneck` (`Sumber kamera` bila FPS loop ≥ 90% FPS sumber; selain itu `Inferensi`).
- FPS GPU 29,98 adalah **batas laju fixture 30fps**, bukan batas kemampuan model. Dengan
  p50 9,8 ms dan jeda tunggu 21,4 ms, jalur GPU masih menyisakan ruang; batas atas
  sebenarnya belum diukur.
- Delegate CPU juga lolos dua tangan dan 42 landmark, tetapi lebih lambat. Angka CPU
  bervariasi antar-run: pada run mesin sibuk (unduh/ekstrak paket Python bersamaan) terukur
  14,45 fps (p50 66,5 ms), pada run lain 15,75–23,32 fps (p50 42–60 ms). Jadi angka CPU
  sensitif terhadap beban mesin dan harus diukur ulang di perangkat tenang. Perhatikan juga
  `trackFrameRate`/`trackFrameRateRange` (di Chrome uji: `30`, tanpa rentang capabilities).
- Model load diukur dari server preview lokal (`127.0.0.1`), bukan jaringan 4G; angka ini
  tidak boleh dipakai untuk mengklaim target waktu muat jaringan.
- Overlay menggambar 21 titik dan koneksi untuk dua tangan (6.025–6.056 piksel tidak
  transparan pada kanvas overlay lintas run).
- Uji lifecycle tambahan lulus: saat `visibilitychange` menjadi `hidden`, state kembali
  `idle`, jumlah tangan 0, dan semua `MediaStreamTrack` berstatus `ended`. Tombol "Matikan
  kamera" juga menghentikan semua track. Handler `pagehide` memanggil pembersihan (menutup
  landmarker dan menghentikan kamera), tetapi belum diuji khusus oleh e2e.
- E2E memastikan tidak ada request ke host pihak ketiga selama halaman berjalan.
- **Belum diuji:** ponsel, Safari/Firefox, dan kegagalan GPU yang dipaksa untuk
  memverifikasi fallback otomatis (jalur CPU diuji lewat `?delegate=CPU`). Pengujian awal
  webcam fisik oleh pemilik di laptop dicatat di §4.1.

### 4.1 Investigasi laporan 7.5 fps di laptop nyata

**Laporan pemilik (webcam fisik, Chrome, laptop RTX 2050):** kamera berjalan, 2 tangan
= 42 landmark, handedness Left/Right benar saat cermin/non-cermin, landmark tetap stabil
di pencahayaan rendah; tetapi FPS loop tampil **7,5 konstan** (tidak naik-turun). Belum ada
angka Inferensi p50 saat laporan itu dibuat.

**Hipotesis yang diuji secara lokal (Chrome 159, Playwright, fixture kamera palsu):**
loop macet karena kode, resolusi kamera, layar headless, Vite dev, atau interaksi
inferensi yang lebih lambat dari sumber. Matriks berikut dijalankan 27 Desember 2026
dengan prototipe berinstrumen (skrip dan fixture diagnostik sementara di folder
`test-assets/generated/` yang di-ignore, sudah dihapus setelah pengukuran):

| Skenario (fixture sumber) | Mode Chrome | Delegate | Resolusi ditangkap | FPS loop | FPS sumber | Inferensi p50 | Jeda tunggu p50 | Renderer | Bottleneck |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 480×720@30 | headless | GPU | 480×720 | 30,04 | 30,04 | 11,7 ms | 20,5 ms | ANGLE NVIDIA RTX 2050 D3D11 | Sumber kamera |
| 640×480@30 | headless | GPU | 640×480 | 29,96 | 29,97 | 11,8 ms | 19,8 ms | ANGLE NVIDIA RTX 2050 D3D11 | Sumber kamera |
| 1280×720@30 | headless | GPU | 1280×720 | 30,00 | 30,00 | 11,8 ms | 19,5 ms | ANGLE NVIDIA RTX 2050 D3D11 | Sumber kamera |
| 1920×1080@30 | headless | GPU | 1280×720* | 30,03 | 30,01 | 11,8 ms | 19,9 ms | ANGLE NVIDIA RTX 2050 D3D11 | Sumber kamera |
| 1280×720@15 | headless | GPU | 1280×720 | 14,99 | 15,01 | 12,3 ms | 49,3 ms | ANGLE NVIDIA RTX 2050 D3D11 | Sumber kamera |
| 1280×720@7,5 (file 15:2) | headless | GPU | 1280×720 | 7,00 | 7,00 | 12,5 ms | 126,5 ms | ANGLE NVIDIA RTX 2050 D3D11 | Sumber kamera |
| 1280×720@30 | headless, `--disable-gpu` | GPU (SwiftShader) | 1280×720 | 1,88 | 30,00 | 528,2 ms | 17,7 ms | SwiftShader (software) | Inferensi |
| 1280×720@30 | headless | CPU | 1280×720 | 15,36–22,27 | 29,9–30 | 42,8–60,6 ms | 0,6–0,9 ms | ANGLE NVIDIA RTX 2050 D3D11 | Inferensi |
| 1280×720@30 | **headed** (preview & Vite dev) | GPU | 1280×720 | 30,00–30,02 | 30,00–30,04 | 11,7–11,8 ms | 19,3–21,2 ms | ANGLE NVIDIA RTX 2050 D3D11 | Sumber kamera |
| 1280×720@7,5 | **headed** (preview & Vite dev) | GPU | 1280×720 | 7,00–7,01 | 7,00–7,01 | 12,4–12,5 ms | 126,4–127,4 ms | ANGLE NVIDIA RTX 2050 D3D11 | Sumber kamera |

\*Fixture 1920×1080 tetap ditangkap 1280×720 karena constraint `getUserMedia` meminta
`width ideal 1280`, `height ideal 720`, `frameRate ideal 30`.

**Temuan:**

1. **Loop tidak di-cap di 7,5 fps.** Pada Chrome headed (bukan headless) dengan input
   1280×720@30, loop mencapai 30 fps baik di `vite preview` maupun server Vite dev
   (`http://127.0.0.1:5173` milik pengguna). Resolusi 640×480 sampai 1280×720 tidak
   mengubah p50 inferensi GPU (sekitar 10–12 ms) karena model bekerja pada input internal
   yang tetap.
2. **Bila sumber video 7,5 fps, loop mengikuti tepat 7 fps konstan** dengan inferensi p50
   hanya 10–12 ms dan jeda tunggu 126–128 ms. Fixture 7,5 fps menghasilkan pola yang sama
   dengan gejala pemilik: FPS konstan, tidak naik-turun, karena laju sumbernya yang
   konstan. Webcam umum menurunkan laju capture bertahap 30 → 15 → 7,5 fps saat
   auto-exposure memperpanjang waktu eksposur di cahaya rendah; ini sejalan dengan catatan
   pemilik bahwa pengujian dilakukan di pencahayaan rendah.
3. **Bukan karena inferensi lambat/CPU** pada mesin ini: CPU 42–60 ms menghasilkan
   15–22 fps (bervariasi, bukan 7,5); SwiftShader software WebGL (hardware acceleration
   mati) menghasilkan 1,88 fps dengan p50 528 ms. Jika di laptop pemilik inferensi p50
   sekitar 130 ms, itu jalur inferensi yang membatasi (kemungkinan delegate CPU/software
   WebGL), bukan loop kamera.
4. **Bukan karena fixture atau layar headless:** fixture hanya dipakai Playwright; run
   laptop pemilik memakai webcam asli. Chrome headed lokal memberi hasil sama dengan
   headless.
5. **Screen recording** tidak memiliki jalur kode di loop ini. Bila perekam layar hanya
   menambah beban GPU/CPU, gejalanya akan muncul sebagai Inferensi p50 naik (dan bottleneck
   `Inferensi`); bila perekam mengambil alih kamera atau driver menurunkan fps, gejalanya
   `FPS sumber video` turun. Belum ada perekam layar nyata yang diuji di sini. Hasil
   diagnostik pemilik (§4.1) menunjukkan inferensi tetap ~9,8 ms, jadi tidak ada indikasi
   beban GPU/CPU dari screen recording; kamera sumber tetap pengirim 7,5 fps.
6. **Constraint baru:** prototipe meminta `frameRate: { ideal: 30 }` di `getUserMedia`.
   Pada fixture 7,5 fps constraint ini tidak memaksa naik (tetap 7 fps, `Frame rate track`
   = 7). Pada webcam nyata pemilik, `Frame rate track` tetap melaporkan **30,0 fps**
   nominal meski frame yang benar-benar dipresentasikan hanya **7,5 fps** — jadi
   `getSettings().frameRate` bisa berisi nilai nominal/negosiasi, bukan laju aktual.
   Patokan laju aktual adalah `FPS sumber video` (dari `presentedFrames` rVFC).

**Cara memastikan di laptop pemilik (setelah `pnpm build` / `pnpm dev` ulang):** nyalakan
kamera, tunggu beberapa detik, tekan "Reset ukur FPS", lalu baca metrik baru:

| Yang terlihat di UI | Artinya | Tindakan |
| --- | --- | --- |
| `Bottleneck: Sumber kamera`, `FPS sumber video` ≈ 7,5, `Inferensi p50` ≈ 10–25 ms, `Jeda tunggu p50` ≈ 100+ ms, `Renderer WebGL` NVIDIA | Loop menunggu kamera; kamera mengirim ~7,5 fps (kemungkinan auto-exposure cahaya rendah, efek kamera Windows, atau virtual camera) | Nyalakan lampu lebih terang / coba siang hari lalu lihat apakah FPS sumber naik ke 15/30. Matikan efek kamera Windows atau aplikasi lain yang memakai kamera. Bandingkan dengan/tanpa screen recording. |
| `Bottleneck: Inferensi`, `Inferensi p50` ≈ 120–140 ms, `Jeda tunggu p50` ≈ 0 ms, `FPS sumber video` ≈ 30, `Renderer WebGL` berisi SwiftShader/software atau `Delegate: CPU` | Inferensi yang membatasi | Pastikan hardware acceleration Chrome aktif (`chrome://gpu`), driver GPU terpasang, dan Delegate `GPU`. Jika memakai CPU, wajar lambat; ukur ulang tanpa beban screen recording. |
| `Delegate: GPU` tetapi `Renderer WebGL` SwiftShader | GPU delegate berjalan di atas WebGL software | Aktifkan ulang akselerasi grafis Chrome / perbarui driver GPU. |
| `FPS sumber video` ≈ 30 tetapi `FPS loop` ≈ 7,5 dan `Jeda tunggu p50` kecil | Indikasi lain (mis. loop tersendat) | Laporkan screenshot metrik lengkap untuk diselidiki lanjut. |

**Hasil diagnostik di laptop pemilik (27 Desember 2026, Chrome, webcam fisik 1280×720,
RTX 2050):**

| Pengujian | Tangan / landmark | Handedness | FPS loop | FPS sumber | Callback rVFC | Inferensi p50 / p95 | Render p50 | Jeda tunggu p50 | Frame dilewati | Frame rate track | Frame / durasi | Bottleneck |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tangan kanan | 1 / 21 | Right 98% | 7,1 | 7,5 | 7,1 | 9,9 / 14,3 ms | 0,2 ms | 116,0 ms | 0 | 30,0 fps | 119 / 16,5 dtk | Sumber kamera |
| Tangan kiri | 1 / 21 | Left 99% | 7,5 | 7,5 | 7,5 | 9,8 / 14,3 ms | 0,3 ms | 116,1 ms | 0 | 30,0 fps | 183 / 24,3 dtk | Sumber kamera |
| Dua tangan | 2 / 42 | Left 98%, Right 98% | 7,5 | 7,5 | 7,5 | 9,7 / 13,2 ms | 0,2 ms | 117,2 ms | 0 | 30,0 fps | 166 / 22,0 dtk | Sumber kamera |

Semua pengujian memakai `Delegate: GPU`, `Renderer WebGL: ANGLE (NVIDIA GeForce RTX 2050,
Direct3D11)`, resolusi 1280×720, muat model 99 ms (server lokal). Tangan kanan saja, kiri
saja, dan dua tangan semuanya terdeteksi dengan handedness benar.

**Interpretasi hasil nyata:**

- **Bottleneck terbukti di sumber kamera, bukan loop atau inferensi.** Inferensi p50 hanya
  9,7–9,9 ms (p95 13,2–14,3 ms) dan render 0,2–0,3 ms, tetapi loop menunggu rata-rata
  116–117 ms per frame. `FPS sumber video` = 7,5 fps dan `FPS callback rVFC` = `FPS loop`
  (7,5; satu run 7,1) dengan 0 frame dilewati: kamera hanya mempresentasikan ~7,5 frame
  per detik, dan loop memproses setiap frame yang tersedia. Memaksa loop menggambar ulang
  frame lama lebih sering tidak menambah informasi baru dan hanya akan memalsukan metrik.
- **Konsisten dengan hipotesis kamera menurunkan laju capture di cahaya rendah.** Pola
  7,5 fps konstan dengan inferensi cepat dan `Frame rate track` nominal 30 fps adalah
  perilaku khas webcam yang memperpanjang eksposur (33 ms → 66 ms → 133 ms ≈ 30 → 15 →
  7,5 fps) saat auto-exposure di ruang redup; webcam konsumen sering mengunci 7,5 fps di
  cahaya sangat rendah. Namun metrik ini **membuktikan batasnya ada di kamera sumber, bukan
  membuktikan pemicunya cahaya rendah** — pemicu lain yang mungkin: efek kamera Windows
  (mis. Windows Studio Effects/low-light compensation), aplikasi lain/virtual camera yang
  memakai kamera bersamaan, pengaturan driver, atau daya/bandwidth. Uji pembeda: ukur
  ulang di cahaya terang/siang hari; bila `FPS sumber video` naik ke 15/30, pemicu cahaya
  rendah terkonfirmasi. Bila tetap 7,5 di cahaya terang, periksa efek kamera Windows,
  aplikasi pemakai kamera, dan driver.
- **`Frame rate track` 30,0 fps tidak membantah batas kamera:** nilai itu nominal dari
  constraint/negosiasi; `FPS sumber video` (metadata rVFC) adalah laju presentasi aktual.
  Permintaan `frameRate: { ideal: 30 }` tidak memaksa webcam naik dari 7,5 fps.
- Run tangan kanan tercatat 7,1 fps vs sumber 7,5 fps (selisih ~5%) pada 16,5 detik
  pertama; run lain 7,5 = 7,5. Ini variasi kecil/transien, bukan cap lain di loop.
- **Implikasi untuk aplikasi final:** pada kamera 7,5 fps hanya ada ~7–8 frame baru per
  detik, sehingga parameter commit engine (`stableMs` di `translatorConfig`, dituning di
  Batch 5) dan petunjuk pencahayaan harus memperhitungkan laju frame aktual, bukan
  mengasumsikan 30 fps. Belum diuji di ponsel.

Update di `docs/progress.md` ini dan metrik diagnostik di prototipe dibuat agar pemilik
bisa membedakan penyebab tanpa menebak. **Tidak ada perubahan logika loop inti** selain
penambahan diagnostik dan constraint `frameRate: { ideal: 30 }`, karena loop terbukti
mencapai 30 fps pada input 1280×720@30 di Chrome headed dan hasil nyata menunjukkan loop
mengikuti laju sumber kamera.

## 5. Hasil uji kelayakan ekspor TF.js

Eksperimen: `ml/experiments/export-smoke/train_export.py` (detail di README folder itu).
Data 256 sampel latih + 64 validasi **acak sintetis** (seed `20261227`), 3 kelas dummy
`sintetis-0..2`, arsitektur `131 → 64 ReLU → 32 ReLU → 3 softmax`; **bukan model isyarat
dan tidak ada klaim akurasi bahasa isyarat**.

**Lingkungan:** Python `3.11.18`, TensorFlow `2.15.0`, Keras `2.15.0`, tensorflowjs
`4.22.0`, NumPy `1.26.4`, Windows; model disimpan HDF5 `.h5`; stub TF-DF Windows.

**Kendala nyata yang ditemukan dan diatasi:**

1. Ekspor `.keras` (Keras 2.15) dengan converter 4.22.0 menghasilkan nama bobot
   `layers\dense/vars/0` yang tidak cocok dengan layer bernama; browser menolak dengan
   `Provided weight data has no target variable`. Jalur `.h5` dengan
   `--input_format=keras --output_format=tfjs_layers_model` menghasilkan nama bobot benar
   (`hidden_1/kernel`, `hidden_1/bias`, …) dan berhasil dimuat.
2. Import `tensorflowjs` di Windows gagal karena TF-DF tidak mendukung Windows; diatasi
   dengan stub sebelum import (lihat §3). Ini bukan kegagalan logika konversi.

**Hasil ekspor:** artefak TF.js **45.545 byte** total (`group1-shard1of1.bin` 42.508 byte
+ `model.json` 3.037 byte), jauh di bawah target PRD ≤ 1 MB untuk model smoke ini. Model
disalin ke `prototype/public/tfjs-smoke/` (di-ignore) bersama 5 golden vector.

**Hasil browser (Chrome 159 headless, Playwright):**

| Backend | Argmax cocok | Selisih absolut maksimum | Toleransi | Waktu muat model | Request eksternal |
| --- | --- | --- | --- | --- | --- |
| `webgl` (default) | 5/5 | `1,19209289550781e-7` | `1e-4` | 16,7 ms | 0 |
| `cpu` (`?backend=cpu`) | 5/5 | `1,78813934326172e-7` | `1e-4` | 20,9 ms | 0 |

Bukti JSON: `prototype/test-results/export-check-default.json` dan
`prototype/test-results/export-check-cpu.json`.

### Keputusan: TensorFlow.js atau MLP TS murni

**Dipilih: TensorFlow.js (`tf.loadLayersModel`, backend WebGL dengan cadangan CPU).**
Alasannya:

- Ekspor Keras → TF.js layers model berhasil dan model dapat dimuat di browser pada kedua
  backend; 5/5 argmax cocok dengan Python dan selisih maksimum sekitar `1e-7` (jauh di
  bawah toleransi `1e-4`).
- Artefak model smoke hanya 45.545 byte; alur TF.js adalah default stack PRD §5 dan
  selaras dengan pipeline Python di `ml/`.
- Catatan operasional yang mengikat Batch 5: lingkungan ekspor harus dipin ke Python 3.11
  + TF/Keras 2.15.0 + tensorflowjs 4.22.0, memakai HDF5 `.h5`; di Windows perlu stub
  TF-DF atau lebih baik menjalankan ekspor di Linux/CI. Jika kombinasi ini bermasalah saat
  model produksi dibuat, cadangan **MLP TS murni dari bobot JSON** (PRD §5) tetap tersedia
  dan belum diimplementasikan.

Batas keputusan: ini membuktikan **kelayakan teknis ekspor**. Belum ada model isyarat
nyata, dataset, evaluasi akurasi, atau pengujian ukuran model 27 kelas.

## 6. Spesifikasi fitur dan kelas

Ditulis di [`docs/ml-notes.md`](ml-notes.md) dengan status **draf Batch 0
(`0.1-batch0`)**:

- Tata letak vektor 131 nilai dibekukan untuk spike: slot Left 63 + slot Right 63 + 2 flag
  kehadiran + 3 nilai relatif antar pergelangan.
- Normalisasi per tangan (relatif pergelangan, skala telapak 0→9), koreksi aspek, vektor
  relatif, ambang degenerate, penanganan `handedness`, golden vector fitur, kelas, dan
  `dynamic` dijelaskan beserta statusnya.
- Bagian yang **belum final**: sistem isyarat, dataset, aset referensi, daftar kelas final
  dan flag `dynamic`, parameter skala/ambang, definisi vektor relatif, serta kasus tepi
  `handedness`. Semua tercatat sebagai keputusan ML-1 sampai ML-8 di dokumen tersebut.
- Tidak ada huruf yang ditandai `dynamic` dan tidak ada kelas isyarat yang diklaim final.

## 7. Keterbatasan dan pekerjaan pemilik

1. **Ukur FPS dan waktu muat di perangkat fisik:** laptop fisik sudah diukur pemilik
   (§4.1): 2 tangan/42 landmark, handedness benar, GPU NVIDIA RTX 2050, inferensi p50
   ~9,8 ms, tetapi `FPS sumber video` 7,5 fps sehingga loop 7,5 fps (bottleneck sumber
   kamera). Tinggal konfirmasi pemicu cahaya rendah dengan uji terang vs redup, lalu ukur
   ponsel dan waktu muat jaringan 4G (muat model 99 ms di laptop berasal dari server
   lokal). Untuk membuka prototipe di ponsel: `pnpm dev --host` saja menyajikan HTTP di
   LAN, sedangkan `getUserMedia` membutuhkan secure context (HTTPS atau localhost); pakai
   deploy HTTPS (mis. Vercel) atau `adb reverse tcp:4173 tcp:4173` lalu buka
   `http://localhost:4173` di ponsel Android, atau tunnel HTTPS. Saat deploy Vercel dari
   Git, `prototype/public/mediapipe/` dan `public/tfjs-smoke/` di-ignore sehingga build
   perlu menjalankan `node scripts/prepare-assets.mjs` dan artefak TF.js tersedia.
2. **Keputusan PRD §14 butir 1–3 sudah dijawab** (lihat §1.4): BISINDO saja untuk v1,
   dataset dikumpulkan sendiri lewat `/dev/collect` (target 5–10 relawan), aset referensi
   menyusul dari pemilik/komunitas. Yang masih perlu dari pemilik: menyiapkan protokol
   persetujuan/pengumpulan sebelum koleksi data, menyediakan aset referensi sebelum konten
   huruf dibuat, dan menjawab domain final sebelum Batch 3.
3. **Kebijakan dokumen privat sudah diputuskan:** tetap di root dan di-ignore; tidak
   dipindahkan ke `docs/`.
4. **Batch 0 ditandai selesai untuk ruang lingkup yang disepakati** pada `TASK.md`, kecuali
   butir pengukuran FPS ponsel dan pembekuan bagian kelas/dinamis/dataset yang memang
   menunggu dataset dan referensi komunitas.
5. **Verifikasi proyek penuh belum berlaku pada Batch 0:** tidak ada `src/`,
   `package.json` root, ESLint, Vitest, atau build Next.js saat Batch 0. Hal itu baru
   berlaku setelah scaffold Batch 1 selesai (lihat bagian Batch 1 di bawah).

## 8. Verifikasi Batch 0 yang dijalankan

| Perintah | Hasil |
| --- | --- |
| `cd prototype && pnpm typecheck` | Lulus, tanpa error |
| `cd prototype && pnpm build` | Lulus; chunk kamera 53,55 KB gzip, chunk export-check 220,74 KB gzip (hanya prototipe, bukan bundle landing) |
| `cd prototype && pnpm test:e2e` | **5/5 lulus**: lifecycle tab tersembunyi, kamera GPU, kamera CPU, golden vector WebGL, golden vector CPU; e2e kini juga memeriksa `sourceFps` > 20 |
| Matriks diagnostik 7,5 fps (§4.1) | 13 skenario fixture sementara (headless/headed, GPU/CPU/SwiftShader, 480×720–1280×720, sumber 30/15/7,5 fps); skrip dan fixture sementara sudah dihapus |
| `ml/.venv/Scripts/python.exe ml/experiments/export-smoke/train_export.py` | Exit 0; artefak TF.js 45.545 byte; golden vector 5 vektor ditulis |
| Pemeriksaan `console.log`, `TODO`/`FIXME`, `: any`/`as any` pada kode prototipe, skrip ML, dan `docs/` | 0 temuan untuk masing-masing pola |
| Pemeriksaan request jaringan pada e2e kamera dan ekspor | 0 request ke host pihak ketiga |

Catatan: `pnpm lint` dan `pnpm test` (Vitest) belum ada di prototipe karena bukan
aplikasi final; keduanya baru relevan setelah scaffold Batch 1. Tidak ada commit, push,
merge, rebase, reset, tag, stash, atau pembuatan/penghapusan branch yang dijalankan.

## 9. Batch 1 — Fondasi (27 Desember 2026)

**Status:** selesai dikerjakan, menunggu tinjauan pemilik. Ruang lingkup dibatasi sesuai
keputusan pemilik: fondasi aplikasi saja, tanpa classifier, dataset, aset isyarat, UI
lengkap, backend, autentikasi, atau analitik.

### 9.1 Yang dibangun

- **Scaffold Next.js:** `pnpm create next-app@latest` (`create-next-app 16.5.3`)
  dijalankan di folder sementara lalu konfigurasi terpilih diadopsi ke root agar dokumen
  privat, `prototype/`, `ml/`, dan riwayat Git tidak tertimpa. Hasil: Next.js `16.5.3`
  (App Router, Turbopack), React `19.3.1`, alias `@/*`, `src/`, Tailwind CSS v4.
- **TypeScript:** `strict: true` dan `noUncheckedIndexedAccess: true`; `prototype/` dan
  `ml/` dikecualikan dari `tsconfig` root. TypeScript dipin ke `5.9.3` karena versi latest
  di registry (`7.1.2`) belum memenuhi peer dependency `eslint-config-next@16.5.3`
  (`>=4.8.4 <6.1.0`).
- **ESLint:** flat config `eslint.config.mjs` memakai `eslint-config-next` core-web-vitals
  dan TypeScript, melarang `@typescript-eslint/no-explicit-any` serta `no-console`, dan
  mengabaikan `prototype/`, `ml/`, `.next/`, serta artefak uji. `pnpm install` melaporkan
  peer warning dari `eslint-plugin-import`, `eslint-plugin-jsx-a11y`, dan
  `eslint-plugin-react` yang belum menyatakan dukungan ESLint 10; `pnpm lint` tetap
  lulus. Versi `10.17.0` dipertahankan karena merupakan latest stable dan pilihan template
  `create-next-app` 16.5.3.
- **shadcn/ui:** `shadcn init` dijalankan dengan basis Radix dan preset `nova`
  (`components.json`, `rsc: true`, CSS variables, ikon Lucide, alias `@/lib/utils`).
  `src/lib/utils.ts` memakai `clsx` + `tailwind-merge` sesuai PRD (paket `cn` yang
  dipasang CLI dihapus). `globals.css` mengimpor `tw-animate-css` dan
  `shadcn/tailwind.css`. Komponen `Button` bawaan yang otomatis dibuat CLI dihapus karena
  belum ada primitive yang dipakai; komponen Batch 2 akan dibuat/direstyle sesuai
  `UIUX.md`. Token netral bawaan shadcn masih ada di `globals.css` dan akan diganti token
  `UIUX.md` pada Batch 2.
- **Konfigurasi:** `src/config/site.ts`, `src/config/translator.config.ts` (nilai Lampiran
  A PRD), dan `src/config/sign-systems.ts` (lihat §9.2). `src/content/id/site.ts`
  menyimpan identitas dan metadata dari `CONTENT.md` §B, divalidasi Zod; halaman awal
  membaca nama dari `siteConfig.name`.
- **Font:** `next/font/google` untuk Bricolage Grotesque (`--font-bricolage`), Geist Sans
  (`--font-geist-sans`), dan Geist Mono (`--font-geist-mono`), dipetakan ke token font
  Tailwind di `globals.css`.
- **Header keamanan** (`next.config.ts`): `Content-Security-Policy` dengan
  `'wasm-unsafe-eval'` (dan `'unsafe-eval'` hanya di development), `Permissions-Policy:
  camera=(self), microphone=(), geolocation=()`, `Referrer-Policy`, `X-Content-Type-Options`,
  `X-Frame-Options`, serta HSTS di produksi. CSP memakai `'unsafe-inline'` untuk script
  dan style karena belum memakai nonce; nonce dapat dipertimbangkan bila rendering
  dinamis dibutuhkan. `poweredByHeader: false`. `cacheComponents` dan
  `partialPrefetching` mengikuti template Next.js 16.5.3. `agentRules: false` dan
  `experimental.agentFeedback`/`agentUpgrade: false` mencegah Next menulis blok ke
  `AGENTS.md` root.
- **Halaman awal minimal:** `/` hanya menampilkan `siteConfig.name` dan tagline dalam
  `lang="id"`; belum landing page. Metadata memakai judul/deskripsi `/` dari
  `CONTENT.md` §B. `NEXT_PUBLIC_SITE_URL` masih kosong di `.env.example` sampai domain
  final ditentukan.
- **Struktur folder:** mengikuti `PRD.md` §5 dengan `.gitkeep` pada folder yang belum
  berisi kode. Pemisahan per sistem isyarat sudah dibuat: `ml/datasets/bisindo/`,
  `public/models/bisindo/`, `public/signs/bisindo/`. Folder route masa depan hanya berupa
  folder kosong; belum ada halaman fitur.
- **Testing dan kualitas:** `vitest.config.mts` (jsdom, alias `@`, setup
  `@testing-library/jest-dom`), 5 unit test untuk konfigurasi translator, sistem isyarat,
  dan path aset; `playwright.config.ts` memakai Chrome lokal (`channel: "chrome"`, dapat
  diganti lewat `PLAYWRIGHT_CHANNEL`) dan menjalankan build + start di port `3100`; smoke
  test e2e memeriksa halaman awal, `lang="id"`, dan header keamanan. Prettier memakai
  `prettier-plugin-tailwindcss` dengan stylesheet `src/app/globals.css`.
- **CI:** `.github/workflows/ci.yml` menjalankan `pnpm install --frozen-lockfile`, lint,
  typecheck, test, dan build pada Node 24 + pnpm 12.30.1 (e2e tidak dijalankan di CI).
- **Dokumen:** `.env.example` (tanpa rahasia), `.gitignore` diperluas untuk artefak
  Next.js/testing sambil mempertahankan pengecualian dokumen privat dan spike Batch 0, dan
  `README.md` ditulis ulang agar konsisten dengan PRD. `typecheck` menjalankan
  `next typegen && tsc --noEmit` karena `next-env.d.ts` bersifat generated dan di-ignore.

### 9.2 Sistem isyarat dan konten pada Batch 1

- `src/config/sign-systems.ts` menjadi satu-satunya sumber konfigurasi sistem isyarat.
  Saat ini `signSystems` hanya berisi `bisindo` berstatus `active`; `defaultSignSystem`
  bernilai `"bisindo"`; `translatorConfig.signSystem` dan `siteConfig.signSystem`
  membacanya dari konfigurasi.
- `getSignSystemPaths(id)` menghasilkan `ml/datasets/{id}`, `/models/{id}/classifier`, dan
  `/signs/{id}` sehingga penambahan sistem lain tidak mencampur dataset/model/aset/label.
- `selectableSignSystems` hanya memuat sistem aktif dan
  `shouldShowSignSystemPicker` bernilai `false` selama hanya ada satu sistem aktif.
  Komponen pemilih belum dibuat; Batch 2/3 dapat memakainya bila sistem aktif bertambah.
- Tidak ada entri SIBI, label SIBI, classifier, atau klaim dukungan SIBI di kode maupun UI.
- Konten situs divalidasi Zod; tidak ada data isyarat, gambar, atau deskripsi isyarat
  yang dibuat.

### 9.3 Dependensi Batch 1 dan alasannya

| Paket | Versi | Alasan |
| --- | --- | --- |
| `next`, `react`, `react-dom` | `16.5.3`, `19.3.1`, `19.3.1` | Framework dan runtime App Router |
| `motion` | `15.0.3` | Animasi `motion/react` sesuai stack PRD |
| `lucide-react` | `1.96.0` | Ikon |
| `next-themes` | `0.4.6` | Tema terang/gelap (dipakai mulai Batch 2) |
| `zustand` | `5.1.1` | State dan persistensi lokal |
| `zod` | `4.6.7` | Validasi konten dan data tersimpan |
| `clsx`, `tailwind-merge` | `2.1.1`, `3.7.3` | Utilitas `cn` sesuai PRD |
| `canvas-confetti` | `1.9.4` | Efek konfeti (dipakai pada batch fitur) |
| `class-variance-authority`, `radix-ui`, `tw-animate-css`, `shadcn` | `^0.7.1`, `^1.10.0`, `^1.5.0`, `^4.24.1` | Dipasang `shadcn init` untuk primitive Radix, varian, animasi, dan stylesheet `shadcn/tailwind.css`; dipakai mulai Batch 2 |
| `tailwindcss`, `@tailwindcss/turbopack` | `4.3.5` | Tailwind CSS v4 dan loader Turbopack |
| `typescript` | `5.9.3` | TypeScript strict; kompatibel dengan `eslint-config-next` |
| `eslint`, `eslint-config-next` | `10.17.0`, `16.5.3` | Lint Next.js dan aturan TypeScript |
| `prettier`, `prettier-plugin-tailwindcss` | `3.10.3`, `0.8.1` | Format kode dan urutan kelas Tailwind |
| `vitest`, `vite`, `@vitejs/plugin-react`, `jsdom` | `5.1.2`, `8.4.6`, `6.4.0`, `31.3.0` | Unit test, transform React, lingkungan DOM |
| `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom` | `16.3.3`, `10.4.2`, `8.0.0` | Pengujian komponen dan matcher DOM |
| `@playwright/test` | `1.66.1` | Uji e2e |
| `@types/node`, `@types/react`, `@types/react-dom` | `26.6.12`, `19.3.4`, `19.3.0` | Tipe TypeScript |

`pnpm peers check` masih melaporkan peer warning ESLint 10 dari tiga plugin transitive
seperti disebut di §9.1; tidak ada kegagalan instalasi, lint, typecheck, test, maupun
build.

### 9.4 Penyimpangan yang disengaja

1. Dokumen privat tidak dipindahkan ke `docs/` dan tetap di root serta di-ignore sesuai
   keputusan pemilik; butir TASK Batch 1 tentang pemindahan dokumen diganti catatannya.
2. `README.md` root ditulis ulang; brief lama yang menyebut rencana pengenalan dinamis
   tidak dipakai.
3. `prototype/` dan `ml/` dipertahankan sebagai bukti Batch 0 dan dikecualikan dari
   lint/typecheck/format root; tidak ada kode Batch 0 yang diubah pada Batch 1.
4. Tidak ada primitive shadcn yang ditambahkan pada Batch 1; `Button` bawaan hasil init
   dihapus agar tidak ada komponen UI yang belum dipakai/direstyle.
5. Halaman `/` adalah halaman awal minimal, bukan landing page. Tidak ada route fitur,
   kamera, atau pemanggilan MediaPipe/TF.js di aplikasi final pada Batch 1.

### 9.5 Verifikasi Batch 1

| Perintah | Hasil |
| --- | --- |
| `pnpm install --frozen-lockfile` | Lockfile sinkron; peer warning ESLint 10 tercatat di §9.1 |
| `pnpm lint` | Lulus, tanpa error |
| `pnpm format:check` | Lulus; semua file yang dilacak Prettier sesuai |
| `pnpm typecheck` | Lulus (`next typegen` + `tsc --noEmit`) |
| `pnpm test` | **5/5 lulus** dalam 1 file (`src/config/__tests__/config.test.ts`) |
| `pnpm build` | Lulus (Next.js 16.5.3 Turbopack; `/` dan `/_not-found` statis) |
| `pnpm e2e` | **1/1 lulus** — halaman awal, `lang="id"`, judul, `Permissions-Policy`, CSP `wasm-unsafe-eval`, dan header keamanan lain |
| Pemeriksaan `: any`/`as any`, hex di `src/components`/`src/features`, `console.log`, `TODO`/`FIXME` di `src/` | 0 temuan untuk masing-masing pola |
| Pemeriksaan blok `BEGIN:nextjs` di `AGENTS.md` setelah build | Tidak ada; dokumen tidak ditulis ulang Next.js |

Tidak ada `git commit`, `git push`, merge, rebase, reset, tag, stash, atau pembuatan/
penghapusan branch yang dijalankan agen. Commit dilakukan manual oleh pemilik.

### 9.6 Hal yang masih perlu dari pemilik

1. Tinjau hasil Batch 1 ini dan putuskan apakah Batch 2 (Design System dan Motion
   Primitives) boleh dimulai.
2. Domain final dan nama repo sebelum Batch 3.
3. Protokol persetujuan/pengumpulan relawan sebelum `/dev/collect` dan pengumpulan
   dataset; aset referensi huruf sebelum konten isyarat dibuat.
4. Uji terang vs redup untuk pemicu 7,5 fps dan pengukuran ponsel/muat 4G (tidak
   memblokir Batch 2).

---

## 10. Batch 2 — Design System dan Motion Primitives (28 Desember 2026)

### 10.1 Keputusan pemilik pada 28 Desember 2026

1. Peer warning ESLint 10 dari plugin transitive diterima dulu untuk Batch 2 dan
   dievaluasi ulang di Batch 9.
2. Domain final (kelas huruf dan flag `dynamic`) belum ditetapkan; keputusan ditunda
   sampai Batch 3 dan tidak dibutuhkan untuk design system.
3. Dataset dan aset referensi belum tersedia dan tidak dibutuhkan di Batch 2. Tidak ada
   data, gambar, deskripsi isyarat, atau frasa yang dikarang.
4. Uji terang/redup, ponsel, Safari/Firefox, fallback GPU, dan muat 4G masih terbuka;
   semuanya tidak memblokir Batch 2.
5. Setelah analisis jawaban Batch 1 sebelumnya (sudah benar dan terverifikasi), pekerjaan
   dilanjutkan langsung ke Batch 2 tanpa commit/push oleh agen.

### 10.2 Yang dibangun

- **Token dan tema (`src/app/globals.css`)**: warna final `UIUX.md` §2 untuk terang dan
  gelap (`:root`, `.light`, `.dark`), radius `12/24/32/999`, grid spasi 4 px, skala huruf
  (`text-hero`, `text-h2`, `text-h3`, `text-result`, `text-label`), bayangan navy lembut,
  cincin fokus signal 3 px offset 2 px, `prefers-contrast: more`, dan `prefers-reduced-motion`.
  Token netral bawaan shadcn diganti; `@theme inline` memetakan token ke utilitas Tailwind.
- **`cn` sadar token (`src/lib/utils.ts`)**: `tailwind-merge` diperluas dengan token warna,
  ukuran teks, radius, bayangan, spasi, easing, dan grup `bg-noise` agar utilitas kustom
  tidak saling menghapus (mis. `bg-ink` tidak tertimpa `bg-surface` atau `bg-noise`).
- **Tema**: `ThemeProvider` (`next-themes`, `attribute="class"`, `defaultTheme="system"`,
  `enableSystem`) + `suppressHydrationWarning` di `<html>`, dan `ThemeToggle` tiga keadaan
  (`Ikuti perangkat` → `Terang` → `Gelap`) dengan label dari `src/content/id/common.ts`.
- **Gerak**: `MotionConfig reducedMotion="user"` di root lewat `MotionProvider`;
  token motion di `src/lib/motion/tokens.ts`. Primitif `Reveal` (`rise`, `mask`, `scale`,
  `draw`), `SplitText` (kata/huruf, stagger, penekanan), `Counter`, `Marquee` (A–Z,
  `useVelocity`, jeda saat tidak terlihat / reduced motion / `data-camera-active`), dan
  `ScrollProgress`. Hanya `transform`/`opacity` yang dianimasikan; `MotionConfig`
  menonaktifkan transform saat reduced motion sehingga tersisa perubahan opacity.
- **Komponen dasar**: `Button` (primary magnetis maks 8 px dengan spring hanya untuk
  pointer halus dan bukan reduced motion, secondary, ghost; min tinggi 48 px; bayangan
  keras yang menekan), `Card` (`static`, `tilt` maks ±6° khusus pointer halus,
  `spotlight`), `LetterTile` (status `default`/`learned`/`locked`/`active` dengan ikon dan
  garis, bukan warna saja), `Badge`, `Chip` (`aria-pressed` + centang), `Container`, dan
  `SectionHeading`. Varian tombol dipisah ke `button-variants.ts` agar aman dipakai Server
  Component (mis. tautan bergaya tombol).
- **Komponen Radix di-restyle penuh**: `Dialog`, `Sheet`, `Tabs`, `Accordion` (tinggi
  halus + ikon plus berputar 45°), `Tooltip`, dan `Toast` (provider + viewport di root).
  Fokus terkunci, Esc menutup, fokus kembali ke pemicu, label tutup dari konten.
- **`HandConstellation`**: SVG 21 titik dan 20 garis dengan props `pose` (`open`, `pinch`,
  `point`, atau 21 titik kustom), `draw` (0–1, `pathLength`/`strokeDashoffset`), dan `tone`
  (`signal` atau `success` untuk tangan kedua). Bentuknya geometri tangan generik, bukan
  klaim atau deskripsi huruf BISINDO.
- **Butir dan kamera aktif**: utilitas `bg-noise` (SVG data URI, tanpa aset stok) untuk
  permukaan `--ink`; selektor global menjeda animasi pada `[data-decorative="true"]` saat
  `html[data-camera-active="true"]`. `Marquee` juga membaca atribut yang sama lewat JS.
- **Halaman uji `/dev/design`**: hanya development. File route bernama `page.dev.tsx`;
  `next.config.ts` menambahkan ekstensi `dev.tsx` hanya saat `NODE_ENV === "development"`,
  dan halaman tetap menjaga `if (NODE_ENV !== "development") notFound()`. Isinya seluruh
  token warna/tipografi/radius/bayangan, panel cermin terang–gelap, komponen dasar,
  primitif gerak, konstelasi (pilih pose, slider progres, gambar ulang, tangan kedua),
  komponen Radix, simulasi `data-camera-active`, dan tombol tema. Semua teks berasal dari
  `src/content/id/design.ts` (skema Zod) dan `src/content/id/common.ts`.
- **Ikon situs**: `src/app/icon.svg` (motif konstelasi di atas navy) ditambahkan agar
  peramban tidak meminta `/favicon.ico` yang 404.

### 10.3 Keputusan teknis dan catatan

1. **Hydration reduced motion**: `Reveal` dan `SplitText` tidak bercabang pada
   `useReducedMotion()` saat render awal; penonaktifan transform diserahkan ke
   `MotionConfig reducedMotion="user"`, sehingga HTML server dan klien sama dan tidak ada
   peringatan hydration saat prefers-reduced-motion aktif. `Card`, `Button`, dan `Marquee`
   juga tidak mengubah atribut gaya awal berdasarkan preferensi gerak.
2. **Animasi accordion**: tinggi konten memakai `--radix-accordion-content-height`
   (keyframes `accordion-down`/`accordion-up`) karena `UIUX.md` §6 meminta tinggi halus
   untuk FAQ; durasi dipangkas oleh aturan reduced motion global. Ikon plus hanya
   berputar (`transform`).
3. **`mask`/`SplitText` dan IntersectionObserver**: elemen yang tergeser 110% di dalam
   `overflow-hidden` tidak pernah dianggap terlihat oleh IntersectionObserver; karena itu
   pemicu `whileInView` ditempatkan di pembungkus dan anak menganimasikan varian dari
   induk. Diverifikasi di peramban: transform anak kembali ke `none`.
4. **Route khusus development**: pendekatan ekstensi `page.dev.tsx` dipilih agar
   `/dev/design` tidak ada sama sekali di daftar route build produksi, bukan sekadar
   mengembalikan 404 dari halaman yang tetap terbundel. Batch berikutnya yang menambah
   `/dev/collect` dapat memakai pola yang sama.
5. **Tanpa dependency baru**: Batch 2 hanya memakai paket yang sudah terpasang di Batch 1
   (`motion`, `radix-ui`, `next-themes`, `lucide-react`, `class-variance-authority`,
   `clsx`, `tailwind-merge`, `zod`).
6. **Konten**: seluruh teks halaman uji, label tema, dan label komponen berada di file
   konten tervalidasi Zod; tidak ada teks UI literal di komponen. Contoh angka pada
   `Counter` memakai fakta geometri (21 titik, 20 garis), bukan statistik karangan.

### 10.4 Verifikasi Batch 2

| Perintah / pemeriksaan | Hasil |
| --- | --- |
| `pnpm format:check` | Lulus; semua file sesuai Prettier |
| `pnpm lint` | Lulus, tanpa error |
| `pnpm typecheck` | Lulus (`next typegen` + `tsc --noEmit`) |
| `pnpm test` | **41/41 lulus** dalam 8 file (config, konten, `cn`, `HandConstellation`, komponen dasar, primitif motion, komponen Radix, `ThemeToggle`) |
| `pnpm build` | Lulus; route build hanya `/`, `/_not-found`, dan `/icon.svg` — **`/dev/design` tidak ada** |
| `pnpm e2e` | **2/2 lulus** — fondasi + header keamanan, dan `/dev/design` mengembalikan 404 di build produksi |
| Pemeriksaan peramban (Chrome, server dev) | `/dev/design` 200 tanpa error konsol/halaman; 7 SVG konstelasi = 147 titik dan 140 garis; siklus tema `Ikuti perangkat` → `Terang` → `Gelap` mengubah kelas `html` dan latar; panel cermin terang/gelap tetap `rgb(246, 243, 236)` vs `rgb(6, 12, 31)` di kedua tema; dialog Radix terbuka, Esc menutup, fokus kembali ke pemicu; toast tampil; `data-camera-active="true"` menjeda titik hias (`animationPlayState: paused`); marquee bergerak normal dan diam saat reduced motion; `Reveal` reduced motion berakhir `opacity: 1`, `transform: none`; tidak ada peringatan hydration |
| `: any` / `as any` di `src/` | 0 temuan |
| Hex literal di `src/components` dan `src/features` | 0 temuan |
| `console.log`, `TODO`/`FIXME`, label `SIBI` di `src/` | 0 temuan |

Tidak ada `git commit`, `git push`, merge, rebase, reset, tag, stash, atau pembuatan/
penghapusan branch yang dijalankan agen. Commit dilakukan manual oleh pemilik.

### 10.5 Hal yang masih perlu dari pemilik

1. Tinjau Batch 2 (terutama `/dev/design` di server dev) lalu putuskan apakah Batch 3
   (Landing Page) boleh dimulai.
2. Domain final dan nama repo sebelum Batch 3.
3. Protokol persetujuan/pengumpulan relawan sebelum `/dev/collect` dan pengumpulan
   dataset; aset referensi huruf sebelum konten isyarat dibuat.
4. Penguji aksesibilitas dan lembaga peninjau konten sebelum Batch 9/rilis.
5. Uji terang/redup, ponsel, Safari/Firefox, fallback GPU, dan muat 4G (tidak memblokir
   Batch 2/3).
6. Evaluasi ulang peer warning ESLint 10 di Batch 9; konfirmasi apakah pola ekstensi
   `page.dev.tsx` dipertahankan untuk route internal development lainnya.

## 11. Batch 3 — Landing Page (28 Desember 2026)

### 11.1 Keputusan pemilik

1. Repo GitHub: `isyaratku`.
2. Domain final belum ditetapkan; deploy tetap ke Vercel. Untuk sekarang
   `NEXT_PUBLIC_SITE_URL` memakai placeholder dan `siteConfig.isUrlFinal`
   menandai bahwa URL belum final. Domain tidak ditulis di kode.
3. Pola `page.dev.tsx` dippertahankan untuk route development internal lain.
4. Kelas huruf dan flag `dynamic` ditunda sampai Batch 5.
5. Dataset dan aset referensi belum tersedia; tidak ada data, gambar, deskripsi
   isyarat, atau frasa yang dikarang.
6. Peer warning ESLint 10 diterima dulu untuk Batch 3 dan dievaluasi ulang di
   Batch 9.
7. Uji terang/redup, ponsel, Safari/Firefox, fallback GPU, dan muat 4G tetap
   terbuka; semuanya tidak memblokir Batch 3.

### 11.2 Yang dibangun

- **Landing lengkap** di `src/features/landing/ui/` dan routing `/` melalui
  `src/app/page.tsx`: navbar dengan indikator tautan aktif, footer, skip link,
  bilah progres scroll, hero dengan judul per kata dan konstelasi interaktif,
  marquee abjad A–Z, bagian "Cara kerja" sticky dengan progres konstelasi,
  bento fitur (6 sel), preview belajar (jalur tergambar dan counter), janji
  privasi (diagram dengan panah tergambar), teaser kartu darurat (flip 3D),
  FAQ accordion, CTA akhir, dan footer.
- **Lenis** hanya untuk halaman marketing (`SmoothScrollProvider`), dimatikan
  saat `prefers-reduced-motion` aktif.
- **Metadata dan OG** lengkap di `src/app/page.tsx` dan
  `src/app/opengraph-image.tsx` (ImageResponse, 1200×630). Domain dibaca dari
  `siteConfig.metadataBase`; saat `NEXT_PUBLIC_SITE_URL` kosong fallback
  `http://localhost:3000`.
- **Optimasi bundle**:
  - Zod dipisah ke `src/content/id/*.schema.ts`; data konten
    (`src/content/id/common.ts`, `site.ts`, `landing.ts`) tidak mengimpor Zod.
  - Validasi Zod dipanggil dari `src/content/validate.ts` pada server via
    `validateSiteContent()` di `src/app/page.tsx`.
  - `ToastProvider` dan `TooltipProvider` tidak lagi ada di root layout.
    Provider kini hanya dipakai oleh halaman internal development melalui
    `src/components/layout/feature-providers.tsx`.
  - Prefetch `Link` dimatikan untuk rute yang belum ada (mis. `/translator`,
    `/learn`, `/privacy`, `/emergency`, `/dictionary`, `/guide`, `/about`),
    sehingga tidak ada 404 di konsol dari prefetch.
  - `SplitText` untuk hero diberi mode `immediate` agar judul hero tidak
    bergantung pada animasi inisialisasi; judul tetap terbaca oleh
    screen reader.
- **Perbaikan visual**: border kartu bento dan panel CTA akhir
  (`dark:border-ink-soft`) agar kontras tepi di gelap sesuai token; pill
  "Di perangkatmu" dipindahkan lebih cepat setelah animasi selesai;
  teks kicker duplikat di OG image diganti dengan tagline.

### 11.3 File yang dibangun/diubah

- `src/app/page.tsx`
- `src/app/layout.tsx`
- `src/app/opengraph-image.tsx`
- `src/app/dev/design/radix-section.tsx`
- `src/app/globals.css`
- `src/components/motion/split-text.tsx`
- `src/components/motion/__tests__/motion-primitives.test.tsx`
- `src/components/layout/feature-providers.tsx`
- `src/components/ui/theme-toggle.tsx`
- `src/config/site.ts`
- `src/config/__tests__/config.test.ts`
- `src/content/validate.ts`
- `src/content/id/common.ts`
- `src/content/id/common.schema.ts`
- `src/content/id/site.ts`
- `src/content/id/site.schema.ts`
- `src/content/id/landing.ts`
- `src/content/id/landing.schema.ts`
- `src/content/__tests__/content.test.ts`
- `src/features/landing/` (semua file baru: domain, UI, dan test)
- `e2e/foundation.spec.ts`
- `.env.example`
- `package.json`
- `pnpm-lock.yaml`
- `docs/progress.md`
- `TASK.md`

### 11.4 Verifikasi

| Perintah / pemeriksaan | Hasil |
| --- | --- |
| `pnpm format:check` | Lulus |
| `pnpm lint` | Lulus (peer warning ESLint 10 dari plugin transitive, diterima dulu) |
| `pnpm typecheck` | Lulus (`next typegen` + `tsc --noEmit`) |
| `pnpm test` | **58/58 lulus** dalam 10 file |
| `pnpm build` | Lulus; route build hanya `/`, `/_not-found`, `/icon.svg`, `/opengraph-image` |
| `pnpm e2e` | **3/3 lulus** (keamanan + landing, FAQ, flip kartu darurat, `/dev/design` 404) |
| Pemeriksaan `: any` / `as any` di `src/` | 0 temuan |
| Pemeriksaan hex literal di `src/components` dan `src/features` | 0 temuan |
| Pemeriksaan `console.log`, `TODO`, `FIXME` di `src/` | 0 temuan |
| Pemeriksaan label `SIBI` di UI | Hanya pertanyaan FAQ `BISINDO atau SIBI?`; tidak ada label SIBI |

### 11.5 Hasil ukur

**Lighthouse (Chrome headless, produksi, server lokal):**

| Mode | Performance | Accessibility | Best Practices | SEO | LCP | FCP | TBT | CLS | Total size |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile (emulasi) | 87 | 100 | 100 | 100 | 3,72 s | 0,9 s | 80 ms | 0 | 406 KiB |
| Desktop | 99 | 100 | 100 | 100 | 0,8 s | 0,2 s | 0 ms | 0 | 406 KiB |

Target yang dinyatakan di `TASK.md`:

- LCP < 2,5 s: **tercapai di desktop (0,8 s)**; **tidak tercapai di mobile (3,72 s)**.
- CLS < 0,1: tercapai (0) di kedua mode.
- JS awal < 150 KB gzip: **tidak tercapai**; total JS sekitar **309,0 KB gzip**, JS awal sekitar **282,6 KB gzip**.
- Kode ML tidak ada di bundle awal; tidak ada request ke host pihak ketiga.

**Dekomposisi chunk utama (gzip):**

| Chunk | Ukuran gzip |
| --- | --- |
| `2eu_15ti81xyu.js` (runtime Next/React) | 70,4 KB |
| `3krhw1vwtxz6v.js` (motion + Radix + landing) | 48,5 KB |
| `2f366hvn1my14.js` (landing client) | 83,4 KB |
| `1v51i4ioswmsc.js` (motion core) | 22,1 KB |
| `0cz1d0mv5g_q7.js` (core-js/polyfill noModule) | 38,6 KB |
| `3znhos5_kow6b.js` (router entry) | 7,3 KB |
| `turbopack-27u243h3tbor7.js` | 4,5 KB |
| `42ogk0bcqktpc.js` | 1,9 KB |
| `2z04lvynvfl-d.js` | 3,5 KB |
| `2pzsq0i06w_mj.js` | 2,4 KB |
| `3zozmtv8wx1_c.js` (layoutId projection, dynamic) | 11,8 KB |
| `20zj584iu5bim.js` (Lenis, dynamic) | 6,8 KB |
| `0r7ucj8j8tijo.js` | 6,4 KB |

**Uji responsif/tema/reduced motion:**

- Overflow horizontal 0 di 360/768/1024/1440.
- Terang/gelap dan `prefers-reduced-motion` dicek via screenshot dan perilaku
  komponen; Lenis aktif normal dan dimatikan saat reduced motion.
- Tidak ada request ke host pihak ketiga.

### 11.6 Kesimpulan

Batch 3 selesai untuk ruang lingkup yang ditetapkan. Target performa mobile
untuk LCP < 2,5 s dan JS awal < 150 KB gzip tidak tercapai; selisihnya
dilaporkan di atas. Desktop memenuhi target LCP dan kategori Lighthouse.
Kegagalan tersebut perlu dikecilkan pada batch berikutnya (mis. kode
splitting di komponen di bawah lipatan) setelah keputusan pemilik.

---

## 12. Batch 4 — Kamera dan Landmark (28 Desember 2026)

### 12.1 Yang dibangun

- `@mediapipe/tasks-vision@1.5.0` dipasang di root. `translatorConfig` tetap menjadi
  sumber tunggal untuk `numHands`, threshold HandLandmarker, `maxInferenceFps`, dan
  threshold luminans `0.18` dari PRD Lampiran A.
- `useCamera` menangani secure context, izin, daftar/pemilihan kamera, cermin tampilan,
  tombol berhenti, tab tersembunyi, unmount, dan pembatalan permintaan kamera yang masih
  berjalan. Frame mentah tidak dicerminkan sebelum masuk ke model.
- `src/lib/ml/landmarker.ts` memakai dynamic import, aset lokal `/mediapipe`, dua tangan,
  delegate GPU lalu fallback CPU. Berkas model diambil lokal dengan progress transfer
  nyata; tidak ada persentase palsu saat `Content-Length` tidak tersedia.
- `scripts/prepare-mediapipe.mjs` / `pnpm prepare:mediapipe` menyalin WASM dari paket
  resmi terpin dan model resmi dari aset prototipe yang sudah diverifikasi ke
  `public/mediapipe`. SHA-256 model diperiksa sebelum skrip berhasil.
- `useHandTracking` menjalankan `requestVideoFrameCallback` dengan fallback rAF,
  membatasi inferensi pada nilai config, mengukur luminans rata-rata setiap satu detik,
  menangani kegagalan inference, dan membatalkan callback saat dibersihkan.
- Route `/translator` menyediakan dialog pra-izin, status sesuai `CONTENT.md` D.3, panel
  kamera navy dengan noise, empat corner bracket signal, scan line, overlay landmark
  DPR-aware, pilihan kamera, kontrol mirror, panel tips dari `CONTENT.md` I, dan indikator
  privasi. UI menggunakan token warna proyek, responsif, dan mengaktifkan
  `data-camera-active` untuk jeda animasi dekoratif.
- Uji domain meliputi pemetaan state, luminans ternormalisasi, threshold, dan opsi model.
  E2E Chromium memakai kamera palsu untuk izin, model/landmarker, penghentian track, dan
  memastikan request selama alur kamera tetap di origin aplikasi.

### 12.2 Provenance aset MediaPipe

- Model: MediaPipe Hand Landmarker full float16 dari URL resmi GCS yang dicatat di skrip;
  `7.819.105` byte, SHA-256
  `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1`; lisensi Apache-2.0.
- WASM: `vision_wasm_internal.js` dan `vision_wasm_internal.wasm` dari
  `@mediapipe/tasks-vision@1.5.0`. `LICENSE`, `NOTICE`, dan `provenance.json` turut
  disalin. Aset berada di `public/mediapipe/` dan di-host sendiri.
- Dependensi baru: `@mediapipe/tasks-vision@1.5.0`, alasan: runtime HandLandmarker yang
  sudah dipakai serta diverifikasi pada prototipe Batch 0; diperlukan untuk landmark
  kamera pada aplikasi final.

### 12.3 Verifikasi

| Perintah / pemeriksaan | Hasil |
| --- | --- |
| `pnpm prepare:mediapipe` | Lulus; model 7.819.105 byte dan SHA-256 cocok; WASM lokal disalin |
| `pnpm format:check` | Lulus |
| `pnpm lint` | Lulus |
| `pnpm typecheck` | Lulus (`next typegen` + `tsc --noEmit`) |
| `pnpm test` | **71/71 lulus** dalam 11 file |
| `pnpm build` | Lulus; `/translator` statis dan ML tetap dinamis |
| `pnpm e2e` | **4/4 lulus**, termasuk kamera palsu: alur izin, status tangan belum terlihat, track ended setelah stop, tidak ada request lintas origin |
| Guardrail `: any`/`as any`, hex di komponen/fitur, `console.log`, TODO/FIXME | 0 temuan |

### 12.4 Uji perangkat nyata dan yang masih terbuka

Hasil uji parsial yang dilaporkan pemilik setelah implementasi:

- **Microsoft Edge (Chromium):** kamera terbuka, landmark tampil, status “Siap” muncul,
  dan tombol “Matikan kamera” berfungsi.
- **Brave (Chromium):** kamera terbuka dan landmark tampil. Pemilik melaporkan alur sama
  seperti Edge, termasuk kamera dapat dimatikan.
- Hasil ini hanya mencatat perangkat/browser yang sudah diuji; bukan bukti kompatibilitas
  lintas browser atau perangkat.

Yang belum diuji:

1. Cahaya terang dan redup; threshold `0.18` masih nilai awal PRD.
2. Chrome Android, Safari iOS, dan Firefox.
3. Buka-tutup halaman 20 kali; kestabilan memori dan penghentian semua track.
4. State izin ditolak, kamera tidak tersedia, kamera dipakai aplikasi lain, dan konteks
   non-HTTPS.
5. Waktu muat model pada 4G dan FPS pada perangkat menengah.
6. Keyboard, `aria-live`, kontras, dan `prefers-reduced-motion`.
7. Ukuran gabungan HandLandmarker + WASM; classifier produk belum tersedia.

Batch 4 berstatus **sebagian teruji**, bukan selesai penuh. Pemeriksaan otomatis yang
tercatat di §12.3 tetap lulus; itu tidak menggantikan daftar uji manual di atas. Tidak ada
commit/push.

### 12.5 Gerbang Batch 5

Pemilik mengusulkan pilot awal 1–3 relawan dengan 10–20 sampel per huruf. Ini lebih kecil
dari target awal 5–10 relawan yang tercatat di §1.4, sehingga diperlakukan sebagai **pilot**,
bukan bukti evaluasi generalisasi signer. Transformasi fitur numerik sudah dibekukan sebagai
`1.0-pilot`; daftar kelas statis/dynamic masih memerlukan tinjauan. Dataset pilot sekarang
tersedia, tetapi tidak cukup untuk model produksi atau evaluasi generalisasi. Artefak
sintetis Batch 0 bukan model produk.

---

## 13. Batch 5 — Fondasi pilot koleksi dan domain (parsial)

### 13.1 Dibangun pada sesi ini

- `/dev/collect` hanya tersedia di development. Alat membuka kamera/landmarker lokal,
  meminta konfirmasi operator bahwa persetujuan tertulis sudah didapat di luar aplikasi,
  dan menyimpan sampel hanya di memori tab. Ekspor JSON dilakukan manual; tidak ada
  unggahan.
- Sampel memuat label kandidat A–Z + `netral`, status `needs_owner_content`, ID signer
  samaran, waktu, ukuran frame, landmark, fitur 131 nilai, dan kondisi cahaya/jarak/latar.
  Tidak ada gambar/video. JSON menyatakan `trainingAllowed: false`.
- Ringkasan hitungan per label, validasi ID samaran, unduh JSON, dan hapus sampel sesi.
- Alur capture diperbarui mengikuti kendala dua tangan: set label/ID/kondisi lebih dahulu,
  countdown 3 detik, lalu auto-capture satu sampel setelah fitur stabil 800 ms. Capture
  berikutnya menunggu tangan lepas atau perubahan pose, target 10 sampel per sesi, tersedia
  jeda/lanjut/berhenti, progres, dan hapus sampel individual. Tidak ada burst buta atau
  voice command.
- `ml/validate_dataset.py` memvalidasi ekspor lokal: schema, BISINDO, status kandidat,
  signer ID, kondisi, 131 fitur finite, landmark valid, dan kesesuaian fitur hasil hitung
  ulang. Parser Python menerima landmark objek `{x,y,z}`; kontrak JSON dan arti fitur tidak
  berubah.
- `ml/collect/PROTOCOL.md` berisi protokol pilot dan formulir consent draf; pemilik harus
  melengkapi dan menyetujuinya sebelum mengajak relawan.
- `docs/ml-notes.md` dinaikkan ke `1.0-pilot`: transformasi numerik, penanganan ambiguitas,
  threshold, dan formula wrist-offset dibekukan untuk pilot saja. Ini tidak memverifikasi
  bentuk/isyarat maupun flag `dynamic`.
- `extractFeatures`, `createCommitEngine`, preset sensitivitas, unit test, dan fixture
  golden bersama TypeScript/Python dibuat. Golden test memakai fixture matematis netral,
  bukan data atau pose BISINDO.
- E2E production memeriksa `/dev/collect` tetap 404 pada build production.

### 13.2 Status dataset pilot

- Pemilik menyediakan `ml/datasets/bisindo/pilot-01/pilot-01.json`: **452 sampel**, A–Z
  **412**, `netral` **40**, **1 signer** (`pilot-01`). Hitungan A–Z per kelas tersedia di
  laporan `ml/reports/pilot-01-diagnostic.json`.
- Seluruh 452 sampel memiliki kondisi **terang/dekat/polos**. Rentang waktunya sekitar 82
  menit, tetapi tidak ada `sessionId` dan tidak ada bukti sesi independen.
- Semua sampel `needs_owner_content`; `trainingAllowed: false` tetap tidak berubah. Pemilik
  mengotorisasi eksperimen teknis lokal melalui CLI override eksplisit, bukan izin training
  produk.
- Eksperimen menggunakan split acak berstrata per sampel (70/15/15), bukan split signer atau
  sesi. Karena sampel berasal dari signer/rentang yang sama, metrik test diagnostik rentan
  leakage. Ini **bukan** akurasi test representatif atau generalisasi.

### 13.3 Eksperimen training lokal (diagnostik pipeline saja)

- `ml/train_pilot.py` menolak berjalan tanpa `--allow-experimental-training`, memvalidasi
  dataset, memakai seed tetap, melatih MLP 131→128→64→27, menghitung top-1,
  precision/recall/F1 per kelas dan confusion matrix, lalu mengekspor Keras + TF.js.
- Artefak lokal: `ml/experiments/pilot-01/artifacts/` (`pilot-model.h5`, TF.js model/shard,
  `meta.json`). Folder artifacts di-ignore Git. Tidak ada koneksi ke translator/UI.
- Laporan agregat: `ml/reports/pilot-01-diagnostic.json`; berisi checksum sumber, split,
  hitungan, metrik, konfigurasi, dan batas klaim, tanpa salinan landmark.
- Hasil run: split train **315**, validation **60**, test diagnostik **77**. Top-1 diagnostik
  **0,8831**, macro precision **0,9070**, macro recall **0,8938**, macro F1 **0,8927**.
  Angka tersebut hanya menunjukkan pipeline menghasilkan metrik; tidak boleh dipakai sebagai
  klaim akurasi BISINDO karena leakage dan dataset sangat terbatas.
- Label kelas di laporan mengikuti kandidat pemilik; tidak ada kelas yang dinyatakan
  tervalidasi. `netral` adalah pose non-BISINDO acak dan mungkin tidak mewakili penggunaan.

### 13.4 Belum dikerjakan / diblokir

- Belum ada classifier/useTranslator atau UI output translator. Tidak ada prediksi palsu.
- Kelas pilot belum ditinjau dan flag `dynamic` belum ditetapkan komunitas/pemilik. Label
  saat ini tidak boleh dianggap sebagai kelas produk.
- Threshold stability gate merupakan nilai awal pilot, belum diuji kenyamanan atau
  kestabilannya lintas perangkat. Stabil bukan berarti pose benar atau label terverifikasi.
- Pilot 1–3 signer adalah target terbatas yang berbeda dari catatan lama 5–10 signer;
  perlakukan sebagai pilot saja dan jangan klaim generalisasi.
- Model produksi, evaluasi lintas signer, `reference-poses.json`, dan uji H-A-L-O tetap
  menunggu label ditinjau, sesi/kondisi lebih beragam, signer tambahan, dan validasi manual.

### 13.5 Verifikasi

| Perintah / pemeriksaan | Hasil |
| --- | --- |
| `pnpm format:check` | Lulus |
| `pnpm lint` | Lulus |
| `pnpm typecheck` | Lulus |
| `pnpm test` | **87/87 lulus** dalam 15 file |
| `python -m unittest discover -s ml/tests -v` | **6/6 lulus**; mencakup parity fitur, validasi dataset, split deterministik, metrik, dan override training |
| `python -m ml.validate_dataset ml/datasets/bisindo/pilot-01/pilot-01.json` | Lulus: 452 sampel, 27 label, 1 signer; `trainingAllowed=false` |
| `ml/.venv/Scripts/python.exe -m ml.train_pilot --allow-experimental-training` | Lulus; 452 sampel, TF.js diekspor ke folder eksperimen; metrik diagnostik saja |
| `pnpm build` | Lulus; route `/dev/collect` memberi 404 pada production via guard runtime |
| `pnpm e2e` | **4/4 lulus**, termasuk `/dev/collect` tidak tersedia pada production dan E2E kamera Batch 4 |
| Guardrail `any`, hex di komponen/fitur, `console.log`, TODO/FIXME | 0 temuan |

Batch 5 tetap **parsial** sampai data, kelas yang ditinjau, training/evaluasi, model
produksi, dan integrasi translator yang nyata tersedia. Tidak ada commit/push.

### 13.6 Tester browser eksperimen (development-only)

- `/dev/translator-test` memuat LayersModel TF.js dan `meta.json` dari artefak lokal pilot
  melalui endpoint Node development-only dengan nama file allowlist. Route halaman dan
  endpoint sama-sama 404 di production; artefak tetap di `ml/`, tidak disalin ke `public/`
  atau `public/models/`.
- Kamera, landmark, ekstraksi fitur, inferensi, prediksi frame, dan commit teks berjalan di
  browser. Halaman menampilkan skor softmax (bukan skor keyakinan yang terkalibrasi), teks
  bebas hasil commit engine, reset/clear, serta spot-check target mandiri A–Z/`netral`.
  Spot-check hanya membandingkan label pilihan pengguna dengan prediksi live yang stabil;
  bukan evaluasi independen atau pengganti tinjauan label.
- Metadata memperlihatkan versi model, jumlah signer, kondisi, status label belum ditinjau,
  dan `notForProduction`. Banner menyebut jelas satu signer, satu kondisi, potensi leakage,
  bukan akurasi representatif, dan bukan production. Halaman terpisah; tidak mengubah atau
  menghubungkan route `/translator`.
- Dependency `@tensorflow/tfjs@4.22.0` ditambahkan untuk memuat dan menjalankan artefak
  TF.js hasil ekspor di tester browser. Import TF.js hanya dilakukan secara dinamis di
  halaman tester, bukan landing bundle. Alasan: menguji jalur ekspor/inferensi browser yang
  sebelumnya belum diverifikasi.
- Smoke test pada server development: halaman tester terbuka tanpa error browser; endpoint
  metadata/model/shard menjawab 200 dan berisi modelVersion/27 label; nama file di luar
  allowlist menjawab 404. E2E production memastikan halaman tester dan endpoint metadata
  sama-sama 404. Ini memverifikasi pemuatan artefak dan guard route, bukan inferensi kamera
  dengan tangan nyata atau akurasi model.

### 13.7 Verifikasi tester development

| Perintah / pemeriksaan | Hasil |
| --- | --- |
| `pnpm format:check` | Lulus |
| `pnpm lint` | Lulus |
| `pnpm typecheck` | Lulus |
| `pnpm test` | **90/90 lulus** dalam 16 file |
| `pnpm build` | Lulus; halaman dev-only dan endpoint artifact dinamis terbangun |
| `pnpm e2e` | **4/4 lulus**; page dan endpoint tester tidak tersedia di production |
| Dev browser smoke test | Halaman 200 tanpa page error; metadata/model/shard 200; file tidak di-allowlist 404 |

---

## 14. Batch 5 — Integrasi translator dan perbaikan teknis (model produksi tetap diblokir)

Catatan: pernyataan di §13.4 bahwa belum ada classifier/useTranslator/UI translator sudah
digantikan oleh bagian ini. Model produksi dan pengenalan huruf di `/translator` tetap
belum tersedia sampai data, tinjauan label, dan evaluasi yang layak tersedia.

### 14.1 Dibangun pada sesi ini

- **Domain translator:** `classifier.ts` (validasi fitur, pemilihan prediksi teratas, label
  keyakinan Yakin/Ragu/Tidak yakin), `result-text.ts` (tambah spasi manual, hapus karakter,
  penggabungan event commit, deskripsi pengumuman), `shortcuts.ts` (pemetaan pintasan
  Spasi/Backspace/C/Esc dan pengecualian target input). Semua diuji unit.
- **Adapter classifier produksi:** `src/lib/ml/classifier-meta.ts` memvalidasi `meta.json`
  dengan Zod: `signSystem` BISINDO, `inputDim: 131`, `outputDim` = jumlah label unik,
  `trainingAllowed: true`, `notForProduction: false`, `labelsReviewed: true`,
  `signerCount >= 3`, dan `datasetSha256` 64 hex. `src/lib/ml/classifier.ts` memuat
  `/models/<sistem>/classifier/meta.json` (`no-store`); 404 menjadi `unavailable`, tanpa
  fallback ke artefak pilot. TF.js diimpor dinamis setelah metadata valid, topologi model
  dicocokkan dengan metadata, tensor dibersihkan (`tf.tidy` + `dispose`), dan `dispose()`
  idempoten. Metadata pilot/eksperimen selalu ditolak.
- **Hook translator:** `use-model-classifier` (state loading/ready/unavailable/error, retry,
  dispose saat unmount), `use-speech` (deteksi `speechSynthesis`, `id-ID`, tanpa audio
  otomatis, fallback visual), `use-translator-camera` (kamera + HandLandmarker, pencegahan
  mulai ganda/pembatalan saat stop, `data-camera-active`, cleanup track/landmarker), dan
  `use-translator` (landmark -> fitur -> classifier single-flight -> commit engine, reset
  engine saat model/sensitivitas berubah, pengumuman huruf, aksi teks).
- **UI `/translator`:** `translator-workspace`, `translator-stage`, `confidence-meter`,
  `result-panel`, `model-status-notice`, dan `translator-settings`. Layout dua kolom desktop
  dan tumpuk mobile, bingkai kamera 4:3 + overlay landmark, meter keyakinan dengan ikon dan
  teks (bukan warna saja), tombol Spasi/Hapus/Bersihkan/Salin/Baca, umpan balik "Tersalin",
  pesan gagal salin, fallback TTS, pengaturan sensitivitas/kamera/mirror, tips, bantuan
  pintasan, layar penuh dengan fallback CSS, toolbar mobile lengket dengan area aman,
  `aria-live="polite"` untuk huruf yang di-commit, dan satu `role="status"` untuk state
  kamera. Saat `meta.json` belum ada, UI menampilkan "Model produksi belum tersedia" secara
  jujur; kamera dan landmark tetap dapat dicoba, tetapi tidak ada prediksi huruf.
  `src/features/camera/ui/camera-workspace.tsx` lama dihapus dan digantikan.
- **Konten:** `translator.ts`/`translator.schema.ts` + validasi di `validate.ts`; teks
  `memuat-model` menyebut "Hanya sekali, lalu tersimpan." sesuai `CONTENT.md` §D.3;
  `ModelLoader` tidak lagi memakai `role="status"` agar status utama unik. Konten diuji
  terhadap schema, klaim terlarang, emoji, dan kelengkapan pintasan.
- **Collector & tooling ML:** sampel collector baru wajib memiliki `sessionId`
  (`sesi-<base36>-<base36>`) yang di-reset saat sesi baru. Validator Python menerima dataset
  lama tanpa `sessionId` dan melaporkan jumlah sesi/sampel lama. `ml/splits.py` menyediakan
  split grup deterministik/disjoint untuk signer/sesi; `ml/train_pilot.py` menambah
  `--split-by diagnostic-sample|signer|session`, menolak split signer < 3 signer atau sesi
  < 3 sesi, dan mencatat metode/field/peringatan di laporan. Mode default tetap
  `diagnostic-sample` agar laporan pilot lama dapat direproduksi; tidak ada angka baru yang
  diklaim. Split grup memprioritaskan pengisian ketiga split agar tidak ada split kosong.
- **Performa kamera:** `useHandTracking` tidak lagi memicu re-render per frame untuk
  landmark; overlay `LandmarkCanvas` digambar imperatif lewat subscription + rAF,
  `requestVideoFrameCallback` dengan fallback rAF, sampel luminans 1 detik dengan kanvas
  kecil reuse (maks 64 px), dan `ResizeObserver`/`MutationObserver` tema. Refactor ini
  menjaga perilaku lifecycle dan tetap kompatibel dengan `/dev/collect` serta
  `/dev/translator-test`.
- **Tes:** unit domain/adapter/hook/komponen, test konten, dan E2E translator baru
  (state model jujur, tidak ada request pilot/pihak ketiga, kontrol aksesibel, sensitivitas,
  tips, bantuan pintasan).
- **Dokumentasi pemilik:** `docs/owner-requirements.md` (kebutuhan data/konten/keputusan) dan
  `docs/device-test-checklist.md` (checklist uji perangkat nyata Batch 4 + translator).
  `ml/README.md` diperbarui untuk `sessionId` dan `--split-by`.

### 14.2 Asumsi dan keputusan

- Satu dependensi ditambahkan: `@tensorflow/tfjs@4.22.0`, karena stack proyek menetapkan
  TF.js sebagai runtime classifier di browser (WebGL, fallback CPU). Paket ini hanya diimpor
  dinamis setelah `meta.json` produksi valid sehingga tidak masuk bundel awal `/translator`.
  Tidak ada perubahan pada `trainingAllowed` data pilot dan tidak ada koneksi model pilot ke
  `/translator` production.
- `signerCount >= 3` ditegakkan di metadata produksi sebagai pengaman tambahan agar artefak
  satu-signer tidak dapat lolos hanya dengan mengubah flag.
- Kamera dan landmark boleh aktif tanpa model produksi; prediksi dan commit tidak berjalan
  tanpa classifier sehingga tidak ada teks palsu.
- Split `diagnostic-sample` dipertahankan sebagai default hanya untuk reproduksi pilot;
  evaluasi representatif wajib memakai `--split-by signer` atau `--split-by session`.
- Batch 6 (`learn`) dan konten/aset Batch 6–8 tidak disentuh.

### 14.3 Verifikasi

| Perintah / pemeriksaan | Hasil |
| --- | --- |
| `pnpm format:check` | Lulus |
| `pnpm lint` | Lulus |
| `pnpm typecheck` | Lulus |
| `pnpm test` | **142/142 lulus** dalam 25 file |
| `pnpm build` | Lulus (route production: `/`, `/translator`, `/dev/...` 404-guarded) |
| `pnpm e2e` | **6/6 lulus** (termasuk alur kamera dan dua tes translator baru) |
| `python -m unittest discover -s ml/tests -v` (venv) | **10/10 lulus** |
| `python -m ml.validate_dataset ml/datasets/bisindo/pilot-01/pilot-01.json` | Lulus: 452 sampel, 27 label, 1 signer, 0 sesi lama; `trainingAllowed=false` |
| `python -m ml.train_pilot --help` | Opsi `--split-by {diagnostic-sample,signer,session}` tersedia |
| Guardrail `any`, hex di `src/components`/`src/features`, `console.log`, TODO/FIXME | 0 temuan |
| Bundle awal `/` (chunk terdaftar manifest, gzip) | **115,8 KB** (< 150 KB) |
| Bundle awal `/translator` (chunk terdaftar manifest, gzip) | **138,5 KB**; TF.js/MediaPipe tidak di bundel awal |
| Pengukuran lokal LCP `/` (Playwright/CDP, mobile 390 px, CPU 4x, Slow 4G) | LCP = FCP **1,96 dtk**; bukan pengganti Lighthouse/uji perangkat nyata |

### 14.4 Masih diblokir

- Dataset multi-signer/multi-sesi dengan variasi kondisi, tinjauan label dan flag `dynamic`,
  izin `trainingAllowed: true`, evaluasi lintas signer/sesi, tuning threshold berbasis
  evaluasi, serta ekspor `public/models/bisindo/classifier/`.
- Uji perangkat nyata dan Lighthouse resmi (checklist disiapkan di
  `docs/device-test-checklist.md`).
- Konten dan aset Batch 6–8 (lihat `docs/owner-requirements.md`).

---

## 15. Batch 6-8 - Learn, Kamus, Kartu Darurat, Pengaturan, dan Halaman Statis (30 Desember 2026)

### 15.1 Yang dibangun

- **Aset 26 huruf:** foto AI Gemini berdasarkan referensi pose BISINDO dari pemilik
  (folder referensi `public/signs/bisindo/bisindo_content/` tidak diubah) dikonversi ke
  WebP 1024x1024 di `public/signs/bisindo/letters/{a..z}.webp`. Semua entri
  `status: "ready"`, `reviewedBy: "Pemilik proyek"`, `source` menyebut AI Gemini +
  referensi pose BISINDO pemilik, lisensi aset milik proyek, deskripsi bentuk tangan
  generik.
- **Konten + skema Zod:** `learn`, `dictionary`, `letters`, `emergency`, `settings`,
  `guide`, `about` (termasuk privasi) di `src/content/id/*` dan divalidasi
  `validateSiteContent()`; test konten mencakup skema, 26 huruf, frasa darurat, klaim
  terlarang, dan emoji.
- **Learn Mode:** domain murni `progress.ts` (XP, streak harian zona waktu perangkat,
  level, badge permanen, unlock 70% unit sebelumnya, `learnedLetters`) dan `quiz.ts`
  (3 soal per huruf), store Zustand + persist + skema Zod termigrasi, hook hidrasi,
  halaman `/learn` (header XP/streak/level, lencana, peta jalur 8 unit), halaman
  `/learn/[letter]` (Kenali, Latih kamera memakai classifier + commit engine yang sama
  dengan translator dengan opsi `autoSpace` dan callback `onCommit`, Kuis 3 soal, layar
  selesai dengan rincian XP, badge, streak, dan tautan pelajaran berikutnya). Huruf
  dinamis melewati latihan kamera dengan penjelasan "lihat peragaan"; latihan yang
  dilewati tidak memberi XP; pelajaran ulang tidak memberi XP tambahan.
- **Kamus:** `/dictionary` (grid 26 huruf, pencarian, saring Semua/Sudah dipelajari/Belum,
  penanda dipelajari dari `learnedLetters`), `/dictionary/[slug]` (detail, jumlah tangan,
  catatan huruf dinamis, huruf mirip, tombol "Tandai sudah/belum dipelajari", tautan
  "Latih huruf ini"), `generateStaticParams` + metadata per huruf, fallback jujur
  "Peragaan untuk huruf ini menyusul" bila aset belum siap.
- **Kartu Darurat:** `/emergency` (10 frasa resmi `CONTENT.md`, nomor 112 sebagai teks
  dengan catatan, frasa buatan sendiri dengan validasi Zod/batas panjang/jumlah, status
  simpan/hapus), pembaca layar penuh (fokus, kunci scroll, Escape, tombol "Balik layar"
  rotasi 180 derajat, TTS dengan fallback visual), store lokal sendiri.
- **Pengaturan:** `/settings` (tema terang/gelap/ikuti perangkat, kurangi animasi, suara
  default mati, ukuran teks hasil, sensitivitas, pilih kamera, cerminkan kamera, spasi
  otomatis, "Hapus semua data saya" dengan dialog konfirmasi yang menghapus tiga store
  lokal + tema tanpa menyentuh kunci lain). Pengaturan diterapkan lintas fitur lewat
  `RuntimePreferences` dan dibaca translator workspace serta latih-step.
- **Halaman lain:** `/guide`, `/about`, `/privacy`, 404 kustom `not-found.tsx`,
  `robots.ts`, `sitemap.ts` (semua route + 26 huruf kamus), `lang="id"`, metadata per
  halaman, `<Analytics />` cookieless Vercel di root layout.
- **Tes:** unit test domain (learn, kuis, frasa kustom, settings), test komponen Learn,
  Kamus, Kartu Darurat, Pengaturan, test konten, dan E2E baru
  `e2e/batch6-8.spec.ts` (alur learn, kamus, frasa darurat + reload + balik layar,
  persistensi pengaturan + hapus data, halaman statis/metadata/404). Total 189 unit test
  di 33 file dan 11 E2E.

### 15.2 Asumsi dan keputusan

- **Foto huruf:** pemilik mengizinkan 26 foto AI Gemini (berdasarkan referensi pose
  BISINDO pemilik) dipakai langsung sebagai aset `ready` tanpa menunggu tinjauan komunitas
  tambahan.
- **Urutan unit:** 1 E,I,L,O,U,V,X,Y; 2 C,F,K,R,T; 3 A,B,D,S; 4 G,H,M,N; 5 P,Q,W; 6 J,Z
  (butuh gerakan); 7 Ejaan kata pendek dan 8 Angka 0-9 berstatus `coming_soon`.
  `handCount`, `dynamic`, dan `similarTo` mengikuti rekomendasi unit yang disetujui pemilik
  dan dicatat sebagai asumsi untuk tinjauan komunitas.
- **Ambang Learn (`learnConfig`):** unlock 70%, kuis 3 soal, XP latihan pertama +10,
  kuis +5 per jawaban benar pertama, bonus unit +30, level Pemula 0 / Terampil 150 /
  Mahir 400 / Ahli 700. Badge permanen memakai `streak.best` dan union badge lama.
- **`learnedLetters`:** field baru di `LearnProgress` untuk penanda kamus; diisi saat
  pelajaran pertama selesai dan dapat diubah manual dari detail kamus.
- **Dependensi baru (dengan alasan):** `@vercel/analytics@2.0.1` untuk statistik kunjungan
  tanpa cookie sesuai Batch 8; `@types/canvas-confetti@1.9.0` untuk tipe umpan balik
  konfeti yang sudah ada di stack. Keduanya ringan dan tidak memuat data kamera.
- **Translator:** `commit-engine`/`useTranslator` menerima `autoSpace` dan `onCommit`
  agar latih-step memakai logika commit yang sama; perilaku default tidak berubah.
- **Route dinamis:** `/learn/[letter]` dan `/dictionary/[slug]` tidak memakai
  `dynamicParams = false` karena tidak kompatibel dengan `cacheComponents: true` di
  Next.js 16.5.3; huruf/slug tak dikenal ditangani `notFound()` di halaman.
- **Frasa kustom:** `parseCustomPhrases` memvalidasi per item agar item rusak/duplikat/
  melebihi batas dibuang tanpa membuang frasa valid lain.
- **Warna umpan balik:** `src/lib/feedback/feedback.ts` membaca `--signal` dan `--on-ink`
  dari CSS, tanpa hex literal; hook hidrasi Learn/Emergency/Settings memakai
  `useSyncExternalStore` + rehydrate di effect.
- **Kamera latihan:** `LatihCameraView` diekstrak agar tidak mengakses ref saat render
  (aturan ESLint `react-hooks/refs`).
- **Keputusan multi-sesi (30 Desember 2026):** signer tetap `pilot-01`, tetapi data akan
  dipecah menjadi 3-5 sesi dengan `sessionId` berbeda. Split `--split-by session` boleh
  dipakai untuk evaluasi lintas sesi, tetapi hasilnya tidak boleh diklaim sebagai
  multi-signer atau generalisasi lintas signer.
- **Uji lokal pemilik (30 Desember 2026):** cahaya terang, cahaya redup, latar ramai,
  latar polos, huruf A di latar berbeda, browser lain, dan tangan diputar balik tercatat
  di `docs/device-test-checklist.md` bagian 8. Uji Android/iOS/Firefox/perangkat nyata,
  4G, dan Lighthouse production ditunda sampai deploy (pending after deploy).

### 15.3 Verifikasi

| Perintah / pemeriksaan | Hasil |
| --- | --- |
| `pnpm format:check` | Lulus |
| `pnpm lint` | Lulus |
| `pnpm typecheck` | Lulus |
| `pnpm test` | **189/189 lulus** dalam 33 file |
| `pnpm build` | Lulus (70 halaman statis termasuk 26 `/dictionary/[slug]` dan 26 `/learn/[letter]`; `/dev/*` 404-guarded) |
| `pnpm e2e` | **11/11 lulus** (termasuk 5 tes Batch 6-8) |
| `python -m unittest discover -s ml/tests -v` (venv) | **10/10 lulus** |
| Guardrail `any`, hex di `src/components`/`src/features`, `console.log`, TODO/FIXME | 0 temuan |

### 15.4 Masih terbuka

- Tinjauan komunitas atas `handCount`, `dynamic`, `similarTo`, deskripsi bentuk tangan
  generik, dan foto AI; unit 7-8 menunggu konten.
- Alamat kontak resmi untuk `/privacy`.
- Dataset multi-sesi untuk signer `pilot-01` (3-5 sesi), dataset multi-signer terpisah,
  model produksi, tuning threshold berbasis evaluasi, uji perangkat nyata/Lighthouse
  setelah deploy, dan PWA/offline penuh (Batch 10).
- Folder referensi `public/signs/bisindo/bisindo_content/` (~42 MB) sebaiknya tidak
  di-commit ke repo; simpan di luar repo atau tambahkan ke `.gitignore`.

## 16. Batch 9-10 - Polish dan fitur P1 yang tidak diblokir (31 Desember 2026)

### 16.1 Keputusan final dan cakupan

1. **Multi-signer dibatalkan total.** Signer tetap `pilot-01`. Multi-sesi dengan
   `sessionId` berbeda tetap boleh untuk diagnostik pipeline, tetapi evaluasi hanya
   diagnostik dan tidak boleh diklaim multi-signer atau generalisasi lintas signer.
   Keputusan ini menggantikan rencana penambahan signer di bagian 15.2/15.4 dan
   `docs/owner-requirements.md`.
2. **Model produksi tetap ditolak.** `trainingAllowed: false` tidak diubah; model pilot
   tidak diekspor ke `public/models/bisindo/classifier/`; `/translator` tetap tanpa
   prediksi dan H-A-L-O produksi tidak diklaim. Gerbang `signerCount >= 3` tetap ada.
3. **F11 (hint), F12 (angka), F15 (kata sehari-hari)** tidak dikerjakan karena
   `reference-poses.json`, dataset angka, dan sumber kata terverifikasi belum tersedia.
4. **F10 sisi kamera** menunggu model produksi; yang dibangun hanya shell percakapan dua
   sisi dengan riwayat di memori, input teks, dan TTS.
5. **F14 PWA** diimplementasikan, tetapi offline penuh dan uji perangkat nyata belum
   diuji/divonfirmasi; tidak ada klaim offline penuh.

### 16.2 Yang dibangun

- **F9 Teks ke Abjad Jari (`/text-to-sign`):** input teks dinormalisasi menjadi huruf
  kapital dan spasi (maksimal 24 huruf), memakai 26 aset huruf berstatus `ready` yang
  sudah ada. Kontrol Putar/Jeda/Ulangi/Bersihkan dan kecepatan `lambat/sedang/cepat`
  (1200/800/500 ms) dari `textToSignConfig`. Parsing murni di
  `src/features/text-to-sign/domain/sequence.ts`.
- **F10 Mode Percakapan (`/conversation`):** shell dua sisi: "Sisi Tuli" dan "Sisi lawan
  bicara" (input teks + tombol Baca/TTS). Riwayat hanya di memori (maksimal 50 pesan, 280
  karakter per pesan) tanpa persistensi. Sisi Tuli menampilkan "Pengenal abjad jari belum
  tersedia" secara jujur. TTS memakai `useSpeech` dengan fallback visual; `stop`
  ditambahkan ke hook tersebut.
- **F13 Game kuis (`/game`):** mode "Tebak Isyarat" (gambar -> pilih 1 dari 4 huruf, 10
  soal, 10 poin per jawaban benar, tanpa batas waktu). Ambang hasil
  `resultHighRatio: 0.8` dan `resultMidRatio: 0.5` di `gameConfig` dengan
  `resolveResultTier`. Mode "Isyaratkan!" ditandai "Menyusul".
- **F14 PWA:** `src/app/manifest.ts`; ikon PNG 192/512/maskable/apple-touch dan
  `src/app/favicon.ico` 32x32 dibuat oleh `scripts/generate-pwa-icons.mjs` (Node murni);
  `public/sw.js` melakukan precache halaman inti/ikon dengan `Promise.allSettled` dan
  runtime cache same-origin untuk `/_next/static/`, `/signs/`, `/mediapipe/`,
  `/models/`, `/icons/`, `/sounds/`. Navigasi network-first dengan fallback cache;
  aset cache-first. Service worker hanya didaftarkan di production; indikator offline
  memakai teks konten.
- **F16 E2E dan Lighthouse CI:** `e2e/batch9-10.spec.ts` menguji F9, F10, F13, manifest/SW/
  indikator offline, dan axe WCAG A/AA pada `/`, `/text-to-sign`, `/conversation`,
  `/game`, `/dictionary`, `/emergency`. `lighthouserc.json` (desktop, 3 run, median,
  ambang tidak diturunkan) dan job CI `e2e` serta `lighthouse` ditambahkan.
- **Landing dan aksesibilitas:** kartu `text-to-sign` berstatus "Baru" dengan tautan
  "Buka Teks ke Abjad Jari"; footer menautkan `/text-to-sign`, `/conversation`, `/game`;
  nav utama tetap 5 tautan; sitemap memuat tiga route baru. Tautan kartu kamus memakai
  `<span className="sr-only">` agar lolos axe `label-content-name-mismatch` (test
  disesuaikan). `<Analytics />` hanya dirender bila `process.env.VERCEL === "1"` agar
  tidak memicu 404 `/_vercel/insights/script.js` di lokal/CI. `.lighthouseci/` diabaikan.
- **Perbaikan kecil:** selector alert E2E percakapan memakai `getByText`; uji axe menunggu
  900 ms setelah `goto` agar animasi masuk selesai; `.gitkeep` di direktori yang kini
  berisi kode dihapus.
- **Polish UI/UX lanjutan:** tema gelap memakai charcoal netral; token border/elevation dan
  transisi tema ditambahkan dengan fallback tanpa View Transitions. Kartu fitur/CTA memakai
  tilt terbatas untuk pointer desktop; Reveal, marquee, dan kurva jalur belajar menghormati
  reduced-motion, sementara dekorasi berhenti saat kamera aktif. Beranda, kamus, halaman
  `/guide`, `/about`, `/privacy`, pengaturan, dan kartu belajar dipoles tanpa menambah
  konten isyarat atau statistik baru. Tile A-Z di landing menaut ke detail kamus; chip XP
  dibuat lebih ringkas; teks eyebrow sekunder memakai warna muted.
- **Hydration:** seluruh cabang render reduced-motion memakai
  `usePrefersReducedMotion` dengan server snapshot stabil, bukan nilai awal browser-only
  dari `motion/useReducedMotion`. Perubahan ini menghilangkan React #418 pada Lighthouse;
  tahun footer tetap diserialisasi sebagai nilai stabil.
- **Jalur belajar:** ikon ceklis/gembok `LetterTile` menempati baris indikator tersendiri,
  tidak lagi menutupi huruf. Garis penghubung desktop dan mobile menjadi kontinu dengan
  kurva Bezier bergelombang yang tangent-nya sambung halus, menghubungkan tepi unit 01 ke
  unit 08 tanpa melintas isi kartu. Latar kartu unit yang belum tersedia dibuat opak agar
  garis tidak tampak menembus unit 07; tes UI mengunci tata letak indikator tile.
- **Polish UI/UX putaran kedua (1 Januari 2027):** konten kritikal tidak lagi bergantung
  pada `opacity: 0` + `whileInView` sehingga tidak ada bagian kosong sebelum animasi
  terpicu. Bento "Satu alat, banyak jalan." diseimbangkan (kartu Translator setinggi dua
  kartu kanan; baris bawah tiga kartu sama tinggi) dan diisi demo kamera/konstelasi.
  Marquee A-Z tetap berjalan saat pointer di atasnya, punya variasi bob per tile, dan
  tombol jeda/putar aksesibel (label di `src/content/id/landing.ts` + schema Zod). Kartu
  ABC Learn Preview menjadi fan stack tanpa parallax yang saling menutupi, dengan siklus
  aktif A-B-C yang berhenti di luar viewport dan menghormati reduced-motion. Jalur belajar
  memakai gelombang ganda berdekorasi (garis utama, garis putus-putus, ruas signal yang
  digambar, titik mutiara, ornamen ujung) dengan `vector-effect="non-scaling-stroke"` dan
  rel seluler di sisi kiri. `/translator` diberi padding atas untuk header fixed, susunan
  panggung 7/12 + panel hasil 5/12 yang setara tinggi di desktop, notice model kontekstual,
  control deck pengaturan tiga kolom, dan toolbar hasil yang rapi di mobile. Transisi
  antar-halaman ringan ditambahkan lewat `src/app/template.tsx`, judul hero memakai
  entrance bertahap, dan hook reduced-motion kini juga membaca `data-reduce-motion`.
- **Polish UI/UX putaran ketiga (1 Januari 2027):** tata letak bento dibuat deterministik
  agar kartu "Belajar bertahap" dan "Privasi dulu" tidak lagi berdempetan; kartu "Pengenal
  abjad jari" memakai foto huruf asli H/A/L/O dari `src/content/id/letters.ts` dengan
  crossfade dan sorotan huruf aktif yang sinkron (siklus hanya saat terlihat dan menghormati
  reduced-motion). Transisi tema memakai circular reveal View Transitions melalui
  `applyThemeChange` (`src/lib/theme/theme-transition.ts`, 5 tes) dengan fallback transisi
  warna CSS 420 ms, origin dari tombol/tengah viewport, serta menghormati reduced-motion dan
  `data-reduce-motion`. Navigasi header tetap 5 tautan dengan dropdown desktop (hover, klik,
  keyboard, Escape, klik luar) untuk grup Belajar (6 halaman) dan Lainnya (3 halaman termasuk
  `/settings`), plus sheet mobile berisi seluruh rute dan indikator aktif. Marquee A-Z miring
  kini CSS murni (`marquee-slide`, dua salinan grup, `translate3d` ke -50%) tanpa tombol
  jeda/putar, dengan bob per tile dan hover scale/rotate; gerak berhenti otomatis pada
  reduced-motion dan `data-camera-active`. `/settings` dirapikan menjadi dua kolom dengan
  pemilih tema bergambar pratinjau; padding bawah kartu "Kamus abjad" diperbaiki agar judul,
  deskripsi, dan baris tombol tidak bertumpuk (celah 5 px pada 390-1440 px); aksen garis
  judul section dan float halus di CTA akhir ditambahkan. Catatan: 404
  `/models/bisindo/classifier/meta.json` pada `/translator` adalah perilaku jujur state
  "Model produksi belum tersedia" (bukan regresi); halaman lain tidak memicu permintaan itu.
- **Polish UI/UX putaran keempat (1 Januari 2027):**
  1. Panel dropdown desktop "Belajar"/"Lainnya" dibuat tenang dan profesional: border tipis
     `border-border`, permukaan `bg-surface/95` dengan `backdrop-blur-xl`, `shadow-card`,
     sudut `rounded-card` (menghapus `border-2 border-ink`/`shadow-lift` yang tebal); ikon
     item memakai border tipis dengan hover lembut tanpa rotasi mencolok.
  2. `Marquee` ditulis ulang menjadi komponen JS berbasis `requestAnimationFrame` dengan dua
     salinan grup dan wrap modulo yang mulus (tanpa lompatan saat loop). Pita A–Z kini
     bergerak otomatis ke kanan (`direction="right"`, satu siklus 30 detik) dan dapat
     digeser manual kanan-kiri dengan mouse/sentuh (pointer capture, `touch-action: pan-y`,
     kursor grab/grabbing) plus inersia ringan; gerak otomatis berhenti saat pengguna
     menyeret, marquee di luar viewport (IntersectionObserver), tab tersembunyi,
     `data-camera-active="true"`, serta `prefers-reduced-motion`/`data-reduce-motion`.
     Tidak ada tombol jeda/putar (sesuai keputusan putaran ketiga).
  3. Transisi tema dibuat lebih hidup: jalur View Transitions 650 ms dengan circular reveal
     dari origin klik dan animasi lapisan lama (opacity + scale halus); fallback tanpa View
     Transitions memakai ripple radial lembut + transisi warna global 520 ms. Lapisan
     overlay dibersihkan otomatis, `pointer-events: none`, dan tidak tampil saat reduced
     motion.
  4. Scroll reveal diperluas ke teks dan kartu: `Reveal` punya varian baru `fade`,
     `slide-left`, `slide-right` serta `as="li|header|section|article"` dan dukungan atribut
     aria. Diterapkan ke visual hero, seluruh slot bento, heading/langkah/visual Cara Kerja,
     footer, header + kartu Learn, detail kamus (referensi, panel deskripsi, huruf mirip),
     studio Teks-ke-Isyarat, Game Kuis, Darurat (nomor darurat, frasa bawaan dan kustom),
     Percakapan, Pengaturan, dan header Translator. Semua lintasan reveal tetap aman:
     reduced-motion merender konten statis (tanpa opacity 0 yang menahan konten), dan
     elemen kritis tidak bergantung pada animasi.
  5. Audit lanjutan: menambah `loading.tsx` (boundary Suspense + skeleton bermerek) untuk
     `/dictionary/[slug]` dan `/learn/[letter]`; ini menghilangkan peringatan dev Next
     "params ... outside of `<Suspense>`" dan menstabilkan kerangka halaman saat navigasi
     antar-huruf. Audit Playwright/Chrome nyata (1440 px dan 390 px) mengonfirmasi dropdown
     baru, gerak + drag marquee, pemakaian View Transitions dan fallback overlay, reveal
     landing (23 elemen tampil semua setelah scroll), sheet mobile (13 tautan), tanpa
     overflow horizontal, serta render 8 halaman dalam tanpa error konsol baru.
  6. Perbaikan pill sensitivitas di `/translator`: fieldset mendapat `content-start` dan
     baris chip mendapat `flex flex-wrap items-start gap-2` sehingga chip tidak tumpuk
     pada ukuran kecil; tes E2E di `e2e/translator.spec.ts` memastikan tinggi tombol
     Rendah/Sedang/Tinggi < 80 px setelah buka tips dan pintasan keyboard.
  7. `ServiceWorkerRegister` (src/components/layout/service-worker-register.tsx) kini
     membersihkan registrasi service worker lama dan cache `isyaratku-*` pada mode
     pengembangan, karena SW produksi yang sudah terdaftar memakai cache-first untuk
     `/_next/static` dan dapat menjalankan chunk lama saat `pnpm dev`. Build produksi
     tetap mendaftarkan `/sw.js` untuk PWA.
  8. Perbaikan reduced-motion: preferensi aplikasi menjadi sumber keputusan utama setelah
     `RuntimePreferences` memasang `data-reduce-motion="true|false"`. Toggle aplikasi
     off kini mengizinkan animasi walau OS/browser melaporkan `prefers-reduced-motion:
     reduce`; toggle on tetap mematikan animasi. Satu resolver dipakai hook motion,
     transisi tema, feedback, dan halaman desain dev. CSS tidak lagi memadamkan gerak
     berdasarkan media query OS secara terpisah; pengaturan aplikasi mengendalikan aturan
     CSS melalui atribut root.

### 16.3 Asumsi dan keputusan

- **Dependensi baru (dengan alasan):** `@axe-core/playwright@4.14.1` (dev) untuk uji WCAG
  otomatis di Playwright; `@lhci/cli@0.18.0` (dev) untuk Lighthouse CI. Tidak ada
  dependensi runtime baru: ikon dibuat dengan skrip Node, service worker berupa JS murni,
  dan manifest memakai `MetadataRoute.Manifest`.
- **Kecepatan F9** adalah nilai jeda UI di `textToSignConfig`, bukan hasil evaluasi.
- **F13** memilih mode gambar -> huruf karena tidak membutuhkan kamera/model; ambang hasil
  adalah keputusan produk, bukan kalibrasi statistik. Riwayat F10 sengaja tidak
  dipersistensi.
- **F14:** cache hanya same-origin GET; navigasi offline memakai fallback cache atau
  halaman `/` yang tersimpan; belum ada uji perangkat nyata/offline penuh.
- **Lighthouse:** setelah fix hydration, Best Practices 0.96 dan React #418 tidak muncul.
  Retest sesudah polish jalur belajar (31 Desember 2026) sempat bervariasi/rendah pada
  Performance: dua set run mendapat median 0.73 dan 0.74 (LCP 1.0 s, FCP 0.3 s, CLS 0,
  TBT 570-710 ms). Retest setelah polish putaran kedua (1 Januari 2027, Chrome headless
  lokal, desktop, 3 run median) memberi Performance 0.99 pada ketiga run, Accessibility 1,
  Best Practices 0.96, SEO 1, LCP ~0.9 s, FCP ~0.25 s, CLS 0, TBT 0 ms; assertion lulus.
  Angka ini berasal dari server lokal dan bukan pengganti uji perangkat nyata atau
  Lighthouse production setelah deploy. Konfigurasi tetap 3 run + median dan ambang tidak
  diturunkan. Rerun dengan mesin idle (proses Chrome bersih) memberi Performance 1.00
  pada ketiga run, TBT 0-85 ms, LCP ~0.25 s, CLS 0; assertion lulus.
- **Marquee JS menggantikan animasi CSS (putaran keempat):** drag manual 1:1 + inersia dan
  jeda berbasis visibilitas/`data-camera-active` sulit dilakukan andal dengan keyframes CSS,
  sehingga `Marquee` memakai satu loop `requestAnimationFrame` yang hanya menulis
  `transform` (komposit) dan satu `ResizeObserver`/`IntersectionObserver` per marquee.
  Tidak ada dependensi baru. Kecepatan default 42 dtk dan pita A–Z 30 dtk per satu lebar
  grup; angka ini preferensi visual, bukan hasil riset. Arah default pita A–Z adalah
  `right` sesuai permintaan pemilik.
- **Boundary `loading.tsx`:** dua rute dinamis (`/dictionary/[slug]`, `/learn/[letter]`)
  memakai skeleton server component agar akses `params` memiliki boundary Suspense dan
  navigasi terasa stabil; skeleton hanya memakai token dan animasi opacity (dimatikan
  reduced-motion oleh aturan global).
- **Anggaran JS awal < 150 KB gzip belum tercapai:** transfer skrip landing pada run akhir
  sekitar 312-319 KiB (17 request). Ini gap yang jujur dilaporkan; optimasi lanjutan
  diperlukan.
- **Percobaan optimasi yang dibatalkan:** memecah menu seluler dan `RuntimePreferences`
  ke `next/dynamic` tidak menurunkan TBT secara konsisten dan menambah kompleksitas,
  sehingga dikembalikan ke kode semula.
- **Status aset huruf:** tetap memakai 26 foto AI Gemini berdasarkan referensi pose
  pemilik (`status: "ready"`, `reviewedBy: "Pemilik proyek"`); deskripsi bentuk tangan
  generik dan asumsi `handCount`/`dynamic`/`similarTo` masih perlu tinjauan komunitas.

### 16.4 Verifikasi

| Perintah / pemeriksaan | Hasil |
| --- | --- |
| `pnpm format:check` | Lulus |
| `pnpm lint` | Lulus |
| `pnpm typecheck` | Lulus |
| `pnpm test` | **236/236 lulus** dalam 42 file (termasuk resolver reduced-motion, override preferensi OS, tes transisi tema, marquee, dropdown, dan Reveal) |
| `pnpm build` | Lulus (termasuk boundary `loading.tsx` baru untuk dua rute dinamis) |
| `pnpm e2e` | **17/17 lulus** (termasuk tes OS `prefers-reduced-motion: reduce` dengan toggle aplikasi off/on/off, 5 tes Batch 9-10, axe 6 halaman, dan regresi tinggi chip sensitivitas di `/translator`) |
| `pnpm lighthouse` | Putaran keempat (1 Januari 2027, `next start` 127.0.0.1:3200, desktop, 3 run): run pertama tepat setelah E2E memberi 0.71/0.79/0.73 (TBT 476-724 ms, bootup 229-356 ms) karena kontensi proses sisa; pengulangan setelah mesin idle memberi **1.00/1.00/1.00**, Accessibility 1, Best Practices 0.96, SEO 1, FCP ~0.25 s, LCP 0.25-0.26 s, CLS 0, TBT 0 ms — assertion lulus. Pola varians yang sama dengan putaran ketiga; rerun akhir dengan mesin idle (proses Chrome bersih) memberi 1.00/1.00/1.00, TBT 0-85 ms, LCP ~0.25 s, CLS 0 — bukan regresi kode |
| Audit Playwright/Chrome manual putaran keempat | 19/21 pemeriksaan skrip awal lulus; 2 "gagal" drag karena koordinat marquee belum di-scroll ke viewport (bukan bug). Skrip verifikasi lanjutan mengonfirmasi drag kiri/kanan menggerakkan track (delta besar saat melintasi wrap = loop mulus), View Transitions dipakai, fallback overlay muncul/dibersihkan, dan peringatan params hilang setelah `loading.tsx`. Pemeriksaan lanjasan mengonfirmasi marquee A-Z bergerak otomatis ke kanan (transform berubah otomatis), drag memperbaiki posisi, semua reveal tampil setelah scroll (0 elemen dengan opacity 0), chip sensitivitas tetap 48 px dengan tips/pintasan terbuka, dan `/translator` tanpa overflow horizontal |
| Guardrail `any`, hex di `src/components`/`src/features`, `console.log`, TODO/FIXME | 0 temuan |

### 16.5 Masih terbuka

- Uji perangkat nyata (Android Chrome, iOS Safari, laptop, Firefox), 4G, dan Lighthouse
  production setelah deploy; verifikasi offline penuh PWA dan H-A-L-O produksi.
- Dataset multi-sesi `pilot-01` (3-5 sesi) untuk diagnostik pipeline; model produksi
  tetap tidak tersedia/ditolak, dan `trainingAllowed` tetap `false`.
- F10 sisi kamera, F11 hint (`reference-poses.json`), F12 angka, F15 kata sehari-hari,
  konten unit 7-8, kontak resmi `/privacy`, dan domain final.
- Anggaran JS awal landing < 150 KB gzip (saat ini ~312-319 KiB transfer skrip).
- Folder referensi `public/signs/bisindo/bisindo_content/` (~42 MB) belum dipindah/di-ignore.

## 17. Polish UI/UX dan audit putaran kelima (2 Januari 2027)

### 17.1 Ringkasan perubahan

- **Cara Kerja auto-advance:** bagian "Dari kamera ke huruf." tidak lagi memakai
  `lg:h-[300vh]`, sticky, atau `useScroll`. Tiga langkah berganti otomatis tiap 5 detik
  lewat hook `useStepAutoplay` (sejak perbaikan bug putaran keenam, tanpa tombol
  Jeda/Lanjutkan dan tanpa indikator langkah tambahan; kartu langkah 01-03 di kiri dapat
  diklik langsung). Putaran berhenti hanya saat bagian di luar viewport, tab tersembunyi,
  atau reduced-motion, dan klik manual memulai ulang interval. Panel visual di kanan
  mengikuti langkah aktif; bilah tipis pada kartu aktif menunjukkan sisa waktu. Animasi
  pindai memakai `transform`/`opacity`, bukan properti layout. Copy kontrol lama sudah
  dihapus dari `src/content/id/landing.ts` + skemanya.
- **Reveal bertahap:** `SectionHeading` mendapat prop opsional `reveal` (eyebrow -> judul
  per kata -> deskripsi) dan diterapkan di Fitur, Belajar, Privasi, Darurat, Tanya Jawab,
  serta Cara Kerja. Offset `Reveal` dibuat lebih terasa dan pemicunya diakhirkan (20%
  terlihat, margin bawah -10%): `rise` 44 px, slide 56 px, scale 0.9. `SplitText` kini
  menganimasikan opacity + geser per kata/letter, mempertahankan spasi sebagai teks asli
  sehingga teks yang disalin/terbaca screen reader tetap benar. `body` diberi
  `overflow-x: clip` agar animasi geser horizontal tidak memicu scrollbar samping di
  halaman non-landing.
- **CTA akhir:** tetap satu tautan ke `/translator`; label terlihat "Klik" dengan nama
  aksesibel "Klik untuk membuka halaman Terjemahkan" (`ctaAriaLabel` di konten).
- **Toolbar hasil translator:** Spasi, Hapus, Bersihkan, Salin, dan Baca kini berada dalam
  satu kelompok rata kiri tepat di bawah kotak hasil (flex-wrap), bukan terpisah/terdorong
  ke kanan.
- **Navigasi desktop:** tautan biasa, pemicu dropdown, dan item dropdown memakai latar
  `signal` + teks `on-signal` saat hover/fokus; pemicu yang terbuka juga berwarna kuning.
  Indikator aktif menyesuaikan kontras di atas kuning.
- **Lencana belajar:** kartu lencana didesain ulang menjadi kartu medali koleksi dengan
  ikon lucide per lencana, bingkai putus-putus untuk terkunci, centang/gembok + teks status
  (bukan warna saja), dan grid 1/2/3 kolom. `<li tabIndex={0}>` dihapus karena kartu bukan
  kontrol interaktif; nama aksesibel "Lencana {nama}: {status}" tetap dipertahankan.
- **Progres Game Kuis:** status tiap soal dihitung domain lewat `resolveQuestionProgress`
  (bukan mengasumsikan semua soal yang sudah lewat benar). Hijau hanya untuk jawaban benar,
  merah untuk jawaban belum tepat, kuning untuk soal aktif, dan netral untuk belum dijawab;
  disertai legenda ikon + teks, label aksesibel per soal, dan penghapusan perhitungan skor
  ganda (`liveScore`/`finalScore`).
- **Mode gelap nyaman:** token gelap diganti dari biru dingin menjadi grafit hangat
  (`--bg #14120F`, `--surface #1C1915`, `--surface-2 #26221C`, `--border #3D372E`,
  `--fg #F5F1E8`, `--fg-muted #C7BFB2`); `--ink` diangkat menjadi `#221D17` agar panel
  gelap tetap terbedakan dari latar, tautan menjadi hangat (`#FFD166`), dan kontras teks
  utama/sekunder/status diperiksa >= 4,5:1 (hasil hitung: `fg`/`bg` 16,59; `fg-muted`/`bg`
  10,26; `signal-text`/`bg` 12,97; `success`/`surface` 9,46; `danger`/`surface` 7,21).
- **theme-color browser/PWA:** `pwaConfig.themeColor` menjadi pasangan `light`/`dark`
  (`#F6F3EC`/`#14120F`), `viewport.themeColor` menghasilkan dua meta berbasis media query,
  dan komponen klien `ThemeColorSync` memperbarui semua `meta[name="theme-color"]` saat
  `resolvedTheme` berubah (mis. pengguna memilih tema berbeda dari sistem). Manifest PWA
  hanya mendukung satu warna sehingga memakai warna terang; keterbatasan ini dicatat di
  `pwa.config.ts` dan `UIUX.md`.
- **Dokumen:** `UIUX.md`, `CONTENT.md`, dan `PRD.md` (berkas lokal yang di-ignore) sudah
  diselaraskan dengan perilaku baru. `docs/progress.md` ini adalah catatan yang dilacak git.

### 17.2 Asumsi dan keputusan

- Interval putaran 5 detik adalah keputusan produk/visual, bukan hasil evaluasi.
  Putaran tidak lagi berhenti saat hover/fokus; pengguna yang ingin membaca lebih lama
  dapat mengklik langkah yang sama untuk memulai ulang interval, dan reduced-motion
  mematikan putaran otomatis sepenuhnya (pemilihan manual tetap berfungsi).
- Kuning hover navigasi memakai token `signal`/`on-signal` (bukan hex mentah) dan tetap
  menyertakan fokus keyboard; status aktif tetap ditandai garis/atribut `aria-current`.
- Tidak ada dependensi baru pada putaran ini; ikon lencana dan kontrol memakai
  `lucide-react` yang sudah ada.
- Pemilihan ikon lencana (`Footprints`, `Flame`, `CalendarCheck`, `Layers`,
  `BookOpenCheck`, `PenLine`) adalah keputusan visual; makna/syarat lencana tidak diubah.
- `overflow-x: clip` dipilih daripada `hidden` agar `position: sticky` di halaman lain
  tetap bekerja.

### 17.3 Verifikasi

| Perintah / pemeriksaan | Hasil |
| --- | --- |
| `pnpm format:check` | Lulus |
| `pnpm lint` | Lulus |
| `pnpm typecheck` | Lulus |
| `pnpm test` | **246/246 lulus** dalam 44 file (termasuk autoplay, HowItWorks reduced-motion, theme-color sync, lencana, progres kuis) |
| `pnpm build` | Lulus |
| `pnpm e2e` | **17/17 lulus** (termasuk label CTA Klik, pemilihan langkah Cara Kerja, dan axe WCAG A/AA 6 halaman) |
| Guardrail `any`, hex di `src/components`/`src/features`, `console.log`, TODO/FIXME | 0 temuan |

### 17.4 Perbaikan bug putaran keenam (2 Januari 2027)

- **Cara Kerja:** kontrol "Jeda/Lanjutkan" dan grup indikator langkah tambahan dihapus
  beserta copy/skema `howItWorks.controls`. Tiga kartu langkah 01–03 kini menjadi satu-satunya
  kontrol pemilihan langkah. Putaran otomatis berjalan setiap 5 detik saat bagian terlihat
  dan tab aktif; tidak lagi berhenti karena hover atau fokus, sehingga panel visual dan
  kartu aktif tetap berganti otomatis bahkan setelah pengguna mengklik kartu langkah
  (fokus tetap di tombol). Pilihan manual memulai ulang interval lewat `selectionNonce` di
  `useStepAutoplay`; bilah tipis `scaleX` pada kartu aktif menunjukkan sisa waktu dan
  dihilangkan saat reduced-motion.
- **Tidak ada bug wiring pada reveal:** pemeriksaan browser production build menunjukkan
  `Reveal` dan `SplitText` sudah berjalan, tetapi perubahan putaran sebelumnya terlalu
  halus dan pemicunya terlalu awal sehingga terasa sama. Pemicu `Reveal` diakhirkan
  (20% terlihat, margin bawah -10%) dengan offset lebih jelas (`rise` 44 px, slide 56 px,
  scale 0.9). `SplitText` kini menganimasikan opacity + geser per kata/letter dan
  dipicu oleh elemen pembungkus (`useInView`), bukan per kata di dalam wadah
  `overflow-hidden`; versi per kata dengan offset 0,65em dan ambang 0,5 terbukti tidak
  pernah terdeteksi IntersectionObserver dan kata judul tertutup selamanya.
- **Koreografi tambahan:** bento memakai arah masuk berbeda (scale, geser kiri, geser
  kanan, naik) dengan stagger lebih panjang; simpul diagram privasi muncul berurutan;
  baris FAQ muncul bertahap; kartu darurat masuk dari kanan; simpul jalur belajar
  memudar + membesar; badge XP memakai `Counter` yang menghitung naik saat terlihat.
- **Dokumen dan tes:** `UIUX.md`, `CONTENT.md`, `PRD.md` (lokal, di-ignore) diselaraskan;
  e2e `foundation.spec.ts` memilih langkah lewat kartu langkah dan memastikan tidak ada
  tombol Jeda/Lanjutkan; tes hook autoplay ditambah kasus klik ulang langkah aktif.

Verifikasi putaran keenam:

| Perintah / pemeriksaan | Hasil |
| --- | --- |
| `pnpm format:check` | Lulus |
| `pnpm lint` | Lulus |
| `pnpm typecheck` | Lulus |
| `pnpm test` | **247/247 lulus** dalam 44 file |
| `pnpm build` | Lulus |
| `pnpm e2e` | **17/17 lulus** (termasuk axe WCAG A/AA 6 halaman) |
| Pemeriksaan browser Playwright (production build) | Putaran Cara Kerja 01 → 02 → 03 tetap berjalan saat kursor di atas panel dan setelah kartu 03 diklik (lalu kembali ke 01); hanya 3 tombol langkah, 0 tombol Jeda/Lanjutkan; semua elemen `[data-reveal]` mencapai opacity 1 setelah scroll dan kata judul beranimasi bertahap; 0 error halaman |
| Guardrail `any`, hex di `src/components`/`src/features`, `console.log`, TODO/FIXME | 0 temuan |
