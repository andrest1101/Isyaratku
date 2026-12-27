# Export Smoke — Uji Kelayakan MLP ke TF.js

Eksperimen sekali pakai Batch 0 untuk membuktikan alur:

```text
data acak → MLP Keras (131 → 64 → 32 → 3 dummy) → HDF5 (.h5) → TF.js layers model
→ dimuat tf.loadLayersModel di browser → dibandingkan dengan 5 golden vector Python
```

**Bukan model isyarat.** Kelas `sintetis-0..2` dummy, data acak dengan seed tetap, tidak
ada hubungannya dengan huruf atau bahasa isyarat. Jangan memakai artefak ini di produk.

## Lingkungan

- Python **3.11** (diuji `3.11.18`). Python 3.13 tidak kompatibel dengan pin TF-DF 1.8.1.
- `tensorflow==2.15.0`, `keras==2.15.0`, `tensorflowjs==4.22.0`,
  `numpy==1.26.4`, `setuptools<81` — lihat [`requirements.txt`](requirements.txt).
- Alasan pin dan workaround Windows ada di [`ml/README.md`](../../README.md).

## Reproduksi

Dari akar repositori:

```powershell
# butuh Python 3.11; di mesin pengembang digunakan uv untuk memasang CPython 3.11.18
py -3.11 -m venv ml/.venv
ml/.venv/Scripts/python.exe -m pip install -r ml/experiments/export-smoke/requirements.txt
ml/.venv/Scripts/python.exe ml/experiments/export-smoke/train_export.py
```

Di Linux/macOS gunakan `python3.11 -m venv ml/.venv` dan `ml/.venv/bin/python`.
Jika memakai `uv`: `uv venv --python 3.11 ml/.venv` lalu
`uv pip install --python ml/.venv/Scripts/python.exe -r ml/experiments/export-smoke/requirements.txt`.

Keluaran:

- `artifacts/keras/smoke-model.h5` — model Keras (di-ignore Git).
- `artifacts/tfjs/model.json` + `group1-shard1of1.bin` — hasil ekspor (di-ignore Git).
- `artifacts/golden-vector.json` — 5 input, probabilitas Python, argmax Python.
- `artifacts/model-info.json` — versi lingkungan, ukuran artefak, penanda dummy.
- Salinan model + golden vector ke `prototype/public/tfjs-smoke/` (di-ignore Git) untuk
  halaman `/export-check/`.

Lalu jalankan verifikasi browser dari `prototype/`:

```powershell
pnpm build
pnpm exec playwright test e2e/export-check.spec.ts
```

## Catatan teknis yang ditemukan

1. `tensorflowjs 4.22.0` menarik `tensorflow-decision-forests==1.8.1` (hanya untuk TF
   `~=2.15.0`). Di Windows, paket TF-DF tidak didukung; wheel-nya berisi `inference.so`
   ELF Linux dan import `tensorflowjs` gagal. Skrip mendaftarkan modul stub
   `tensorflow_decision_forests` sebelum import **khusus di Windows**; jalur ekspor MLP
   Keras tidak memanggil TF-DF. Di Linux/macOS tidak ada stub.
2. Ekspor `.keras` dengan Keras 2.15 + converter 4.22.0 menghasilkan bobot bernama
   `layers\dense/vars/0` yang ditolak `tf.loadLayersModel`. Ekspor HDF5 `.h5` dengan
   `--input_format=keras --output_format=tfjs_layers_model` menghasilkan bobot bernama
   `hidden_1/kernel`, `hidden_1/bias`, dst. dan berhasil dimuat.
3. `tensorflow-hub 0.16.1` masih membutuhkan `pkg_resources`, sehingga `setuptools<81`
   dipin di requirements.

## Hasil aktual

Lihat [`docs/progress.md`](../../../docs/progress.md) §5 dan
`prototype/test-results/export-check-*.json`: 5/5 argmax cocok, selisih absolut maksimum
`1,19e-7` (WebGL) dan `1,79e-7` (CPU) terhadap toleransi `1e-4`; ukuran artefak TF.js
`45.545` byte.
