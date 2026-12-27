# Pipeline ML — IsyaratKu

Folder ini disiapkan untuk pipeline ML Batch 5 ke atas. **Belum ada dataset bahasa
isyarat, model produksi, atau skrip koleksi di sini.** Artefak Batch 0 hanya smoke test
ekspor di [`experiments/export-smoke/`](experiments/export-smoke/).

## Status Batch 0

- Spesifikasi fitur dan kelas: [`docs/ml-notes.md`](../docs/ml-notes.md) (draf Batch 0;
  bagian kelas, `dynamic`, dan dataset belum final).
- Keputusan dan hasil: [`docs/progress.md`](../docs/progress.md).
- Eksperimen ekspor: [`experiments/export-smoke/README.md`](experiments/export-smoke/README.md).
- Laporan evaluasi produksi nanti disimpan di `ml/reports/`.

## Lingkungan Python untuk ekspor TF.js

Kombinasi yang teruji (27 Desember 2026): Python **3.11**, `tensorflow==2.15.0`,
`keras==2.15.0`, `tensorflowjs==4.22.0`, `numpy==1.26.4`, `setuptools<81`.

Mengapa bukan Python 3.13 + TensorFlow terbaru:

- `tensorflowjs 4.22.0` mensyaratkan `tensorflow-decision-forests==1.8.1`, yang hanya
  tersedia untuk TensorFlow `~=2.15.0` dan tidak punya paket Windows resmi.
- `tensorflowjs 4.22.0` mengimpor `tensorflow_decision_forests` tanpa syarat. Di Windows,
  wheel 1.8.1 berisi `inference.so` (ELF Linux sehingga gagal dimuat) — ini masalah
  upstream yang terdokumentasi. Workaround di Windows ada di skrip ekspor (modul stub
  khusus untuk import; tidak dipakai untuk logika konversi). Di Linux/macOS jalur ini
  berjalan tanpa workaround.
- Ekspor `.keras` (format Keras 2.15) dengan converter 4.22.0 menghasilkan nama bobot
  `layers\dense/vars/0` yang tidak cocok dengan layer bernama; ekspor HDF5 `.h5` dengan
  `--input_format=keras --output_format=tfjs_layers_model` menghasilkan nama bobot yang
  benar. Skrip smoke memakai jalur `.h5`.

## Rencana isi Batch 5 (belum dibuat)

- Koleksi landmark lewat `/dev/collect` (hanya vektor + label, dengan persetujuan).
- Pelatihan MLP, evaluasi per penanda isyarat, laporan di `ml/reports/`.
- Ekspor model final + `meta.json` ke `public/models/classifier/`.
- `reference-poses.json` untuk mesin petunjuk.

Jangan menambahkan data isyarat sintetis atau karangan ke folder ini.
