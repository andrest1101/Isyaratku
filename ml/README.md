# Pipeline ML — IsyaratKu

Pipeline Batch 5 mempunyai **dataset pilot 452 sampel**, tetapi belum ada model produksi.
Eksperimen training lokal hanya diagnostik pipeline; artefak Batch 0 tetap smoke test ekspor di
[`experiments/export-smoke/`](experiments/export-smoke/), bukan model BISINDO.

## Fondasi koleksi dan domain

- Spesifikasi fitur: [`docs/ml-notes.md`](../docs/ml-notes.md) v1.0-pilot untuk transformasi
  numerik. Kelas dan flag `dynamic` masih kandidat dan menunggu tinjauan.
- Protokol/persetujuan koleksi: [`collect/PROTOCOL.md`](collect/PROTOCOL.md), draf yang
  wajib ditinjau pemilik sebelum relawan diminta ikut.
- `/dev/collect` mengekspor landmark dan fitur ke JSON lokal; semua sampel ditandai belum
  ditinjau dan ekspor menyatakan `trainingAllowed: false`.
- Parser Python menerima landmark berbentuk objek `{x, y, z}`, sama seperti JSON collector.
  Validasi ekspor lokal tanpa upload atau modifikasi file:

  ```bash
  python -m ml.validate_dataset path/to/pilot.json
  ```

- Dataset `datasets/bisindo/pilot-01/pilot-01.json`: A–Z 412, `netral` 40, 1 signer
  (`pilot-01`), dan semua sampel pada kondisi terang/dekat/polos. Semua label masih
  `needs_owner_content`; file sumber tetap `trainingAllowed: false`.
- Eksperimen lokal yang diotorisasi pemilik memerlukan override eksplisit:

  ```powershell
  ml/.venv/Scripts/python.exe -m ml.train_pilot --allow-experimental-training
  ```

  Untuk mengulang setelah memeriksa artefak yang ada, tambahkan `--overwrite`. JSON sumber
  tidak pernah diubah. Model tidak dipakai oleh translator dan bukan untuk production.

- Collector memakai countdown 3 detik dan menunggu pose stabil 800 ms sebelum mencatat satu
  sampel. Ia menunggu pelepasan tangan atau perubahan pose sebelum capture berikutnya; target
  sesi saat ini 10 sampel. Threshold ini nilai pilot untuk uji usability, bukan hasil evaluasi.
- Golden vector fitur bersama TypeScript/Python: `src/features/translator/domain/__tests__/fixtures/features-v1.json`.
  Jalankan `pnpm test` dan `python -m unittest discover -s ml/tests -v`.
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

## Batas dan pekerjaan lanjutan

- Eksperimen saat ini memakai split acak berstrata per sampel, bukan split signer/sesi.
  Data berasal dari 1 signer, satu rentang pengambilan sekitar 82 menit, satu kondisi, dan
  label belum ditinjau. Metrik di `reports/pilot-01-diagnostic.json` hanya diagnostik
  pipeline; berpotensi leakage dan tidak mengukur generalisasi atau akurasi BISINDO.
- Evaluasi lebih bermakna memerlukan sesi independen (`sessionId`), variasi kondisi, tinjauan
  label/flag `dynamic`, dan signer tambahan untuk evaluasi lintas signer.
- Model production, ekspor ke `public/models/bisindo/classifier/`, dan integrasi translator
  tetap diblokir sampai gerbang data dan evaluasi yang sesuai dipenuhi.
- `reference-poses.json` dari sampel yang layak dan label yang ditinjau.

Jangan menambahkan data isyarat sintetis atau karangan. Jangan menyebut eksperimen pilot
sebagai akurasi representatif atau mengklaim translator sudah berfungsi penuh.
