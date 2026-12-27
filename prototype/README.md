# Prototipe Discovery — IsyaratKu (Batch 0)

Prototipe sekali pakai untuk uji kelayakan teknis, **bukan aplikasi produk**. Tidak ada
pengenalan huruf, dataset bahasa isyarat, backend, atau data kamera yang dikirim/dicatat.
Hasil lengkap dan keputusan ada di [`docs/progress.md`](../docs/progress.md) dan
[`docs/ml-notes.md`](../docs/ml-notes.md).

Ada dua halaman:

- `/camera-landmark/` — kamera + MediaPipe `HandLandmarker` dua tangan, overlay 21 titik,
  metrik FPS/latensi, dan penghentian track kamera.
- `/export-check/` — memuat model MLP sintetis (data acak, kelas dummy) dari
  `public/tfjs-smoke/` dan membandingkan keluarannya dengan golden vector Python.

## Prasyarat

- Node.js `^20.19.0` atau `>=22.12.0` (diuji: Node `24.19.0`) dan pnpm (diuji: `12.30.1`).
- Chrome terpasang di mesin (Playwright memakai `channel: "chrome"`, bukan mengunduh browser).
- Python dengan Pillow hanya untuk membuat fixture kamera palsu (diuji: Python `3.13.5`
  dengan Pillow `12.3.0`).
- Ekspor model memakai lingkungan Python 3.11 di [`ml/`](../ml/README.md); artefaknya sudah
  disalin ke `prototype/public/tfjs-smoke/` dan tidak di-commit.

## Menjalankan

```powershell
cd prototype
pnpm install
pnpm prepare-assets   # salin WASM + unduh model resmi (7.819.105 byte) dan cek SHA-256
pnpm fixture          # buat fixture Y4M dari contoh resmi MediaPipe (butuh Pillow)
pnpm dev              # http://127.0.0.1:5173/camera-landmark/ untuk uji webcam manual
```

Untuk uji otomatis (memakai build produksi `dist/` dan `vite preview` di port 4173):

```powershell
pnpm build
pnpm test:e2e
```

Hasil pengukuran nyata ditulis ke `test-results/*.json` (di-ignore Git).

## Aset yang di-host sendiri

- Berkas WASM `@mediapipe/tasks-vision@1.5.0` yang dipakai `forVisionTasks`
  (`vision_wasm_internal.js` dan `vision_wasm_internal.wasm`) disalin dari `node_modules`
  ke `public/mediapipe/wasm/`. Varian `mask_tracker` tidak dipakai Hand Landmarker dan
  tidak disalin.
- Model: `hand_landmarker.task` (full, float16) dari
  `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`
  (byte-identik dengan tautan model di dokumentasi resmi MediaPipe), SHA-256
  `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1`, lisensi Apache-2.0.
- `FilesetResolver.forVisionTasks("/mediapipe/wasm")` dan model lokal dipakai saat runtime;
  e2e memeriksa tidak ada permintaan ke host pihak ketiga.
- Semua berkas di `public/mediapipe/` dan `public/tfjs-smoke/` di-ignore Git.

## Kamera palsu Playwright

Config Playwright memakai flag Chrome:

```text
--use-fake-device-for-media-stream
--use-fake-ui-for-media-stream
--use-file-for-fake-video-capture=<prototype>/test-assets/generated/woman_hands.y4m
```

Fixture dibuat dari contoh gambar resmi MediaPipe Hand Landmarker
(`woman_hands.jpg`, 640×960, 2 tangan) yang diunduh oleh `scripts/generate-fixture.py` dan
diverifikasi SHA-256-nya. Gambar ini hanya fixture teknis untuk menguji deteksi 2 tangan,
bukan aset atau konten isyarat produk, dan tidak di-commit.

**Cakupan pengujian:** angka FPS di laporan berasal dari Chrome headless di laptop ini
dengan kamera palsu 480×720@30fps. Itu bukan pengukuran perangkat nyata atau ponsel.
Pengukuran di laptop dan ponsel fisik tetap tugas pemilik (lihat `docs/progress.md`).

## Struktur

```text
prototype/
├── camera-landmark/   # halaman spike kamera (Vite + TypeScript)
├── export-check/      # halaman uji golden vector TF.js
├── e2e/               # Playwright: dua tangan, FPS, stop track, golden vector, request check
├── scripts/           # prepare-assets.mjs, generate-fixture.py
├── public/            # aset runtime yang di-ignore Git
├── index.html         # halaman indeks prototipe
└── test-results/      # bukti pengukuran JSON (di-ignore Git)
```
