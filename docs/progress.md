# Progres IsyaratKu

## Status saat ini — 27 Desember 2026

- **Tahap:** Batch 0 (Discovery dan Kelayakan), ruang lingkup dipersempit atas persetujuan
  pemilik: hanya spike netral sistem. **Belum ada aplikasi Next.js, landing page, model
  isyarat, dataset, backend, atau basis data yang dibuat.**
- **Cabang kerja:** `dev` (menggantikan `feature/isyaratku-mvp` atas persetujuan pemilik).
  `main` tidak disentuh. Semua perubahan belum di-commit dan dilakukan manual oleh pemilik.
- **Yang sudah selesai di Batch 0:** prototipe kamera + `HandLandmarker` dua tangan,
  uji ekspor MLP sintetis ke TF.js + golden vector Python vs browser, verifikasi
  dokumentasi resmi MediaPipe, keputusan TF.js, `docs/ml-notes.md` (draf Batch 0),
  investigasi awal laporan 7,5 fps di laptop nyata (metrik diagnostik baru, §4.1), dan
  laporan ini.
- **Yang belum bisa diselesaikan:** keputusan sistem isyarat/dataset/aset referensi,
  kelas final dan flag `dynamic`, pengukuran FPS di perangkat fisik (laptop pengguna dan
  ponsel), serta verifikasi proyek penuh (`pnpm lint` dkk. aplikasi final) karena aplikasi
  final belum ada.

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
| 1 | Brief di `README.md` root menyebut platform berbasis AI dengan rencana pengenalan gerakan dinamis; `PRD.md`/`CONTENT.md` membatasi v1 pada pengenalan **abjad jari** dan menempatkan gerakan dinamis di luar v1 (P2), dengan daftar klaim terlarang di PRD §1.4 | `PRD.md`/`CONTENT.md` menang untuk kebenaran produk. `README.md` root tidak diubah pada Batch 0 dan perlu diperbarui di Batch 1. Semua materi Batch 0 memakai istilah abjad jari, tanpa klaim terlarang. |
| 2 | `TASK.md` menyebut cabang `feature/isyaratku-mvp`; pemilik memakai `dev` | `dev` dipakai untuk seluruh kerja Batch 0; `main` tidak disentuh. |
| 3 | `TASK.md` menulis urutan otoritas dokumen berlapis; pemilik mengusulkan otoritas per domain | Urutan persetujuan pemilik §1.1 butir 3 dipakai; konflik dilaporkan, bukan diputuskan sendiri. |
| 4 | Brief merencanakan pengenalan statis lalu dinamis; `PRD.md` §4.3 menetapkan huruf yang butuh gerakan ditandai `dynamic: true` dan dikeluarkan dari classifier statis | Mengikuti `PRD.md`. Tidak ada huruf yang ditandai `dynamic` oleh agen; verifikasi menunggu referensi komunitas. |
| 5 | `TASK.md` mensyaratkan jawaban keputusan 1–3 PRD §14 sebelum Batch 0; jawaban belum ada | Pemilik mengizinkan hanya spike netral sistem. Batch 0 berstatus sebagian; tidak ada data/kelas/aset isyarat yang dikarang. |
| 6 | `PRD.md`/`TASK.md` menempatkan dokumen privat di `docs/`, sedangkan `.gitignore` mengabaikan `PRD.md`, `UIUX.md`, `CONTENT.md`, `AGENTS.md` di root | Dokumen privat tetap di root dan tetap ter-ignore agar tidak masuk Git. `docs/` hanya berisi `progress.md` dan `ml-notes.md`. Pemindahan dokumen privat ditunda sampai pemilik memutuskan kebijakan pelacakannya. |
| 7 | `TASK.md` menjadwalkan pemasangan dependensi aplikasi di Batch 1; spike membutuhkan dependensi lebih awal | Dependensi hanya dipasang terisolasi di `prototype/` dan `ml/.venv` (keduanya di-ignore). Tidak ada `package.json` root, Next.js, atau dependensi aplikasi final yang dipasang. |
| 8 | `PRD.md` memakai istilah "Fase" (Fase 0, Fase 5), `TASK.md` memakai "Batch" | Dianggap penomoran yang sama; dokumen Batch 0 memakai "Batch" untuk urutan kerja dan menyebut "Fase" hanya saat mengutip PRD. |

### 1.3 Keputusan PRD §14

| # | Keputusan | Status |
| --- | --- | --- |
| 1 | Sistem isyarat: BISINDO saja atau SIBI juga | **Belum dijawab pemilik.** PRD merekomendasikan BISINDO; agen tidak menganggapnya final. |
| 2 | Sumber dataset dan jumlah relawan penanda isyarat | **Belum dijawab pemilik.** Belum ada dataset yang dikumpulkan. |
| 3 | Penyedia dan peninjau aset referensi huruf | **Belum dijawab pemilik.** Belum ada aset isyarat yang dibuat/diunduh. |
| 4 | Domain final dan nama repo | Belum waktunya (sebelum Batch 3). |
| 5 | Penguji keterpakaian dan akses ke Teman Tuli | Belum waktunya (sebelum Batch 9). |
| 6 | Lembaga/komunitas peninjau konten | Belum waktunya (sebelum rilis). |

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
2. **Jawab keputusan PRD §14 butir 1–3** (sistem isyarat, sumber dataset/relawan, aset
   referensi) sebelum Batch 5 dan sebelum konten isyarat dibuat.
3. **Tinjau kebijakan dokumen privat:** tetap di root yang di-ignore atau dipindah ke
   `docs/` dengan konsekuensi ter-track.
4. **Batch 0 belum boleh ditandai selesai penuh di `TASK.md`:** syarat "spesifikasi fitur
   dibekukan" baru terpenuhi untuk bagian netral sistem; bagian kelas/dinamis/dataset
   masih menunggu pemilik.
5. **Verifikasi proyek penuh belum berlaku:** tidak ada `src/`, `package.json` root,
   ESLint, Vitest, atau build Next.js pada Batch 0. Yang sudah diverifikasi hanya
   prototipe dan eksperimen ML di bawah.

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
