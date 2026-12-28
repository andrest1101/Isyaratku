# Pipeline ML — IsyaratKu

Pipeline Batch 5 sedang menyiapkan pilot koleksi. **Belum ada dataset terisi atau model
produksi.** Artefak Batch 0 hanya smoke test ekspor di
[`experiments/export-smoke/`](experiments/export-smoke/), bukan model BISINDO.

## Status Batch 0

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

## Masih menunggu data/kelas yang disetujui

- Pelatihan MLP, evaluasi per penanda isyarat, laporan di `ml/reports/`.
- Ekspor model final + `meta.json` ke `public/models/bisindo/classifier/`.
- `reference-poses.json` dari sampel yang layak dan label yang ditinjau.
- Translator production classifier dan hasil uji H-A-L-O.

Jangan menambahkan data isyarat sintetis atau karangan. Pilot 1–3 signer tidak cukup untuk
klaim akurasi umum; pembagian data evaluasi tetap berdasarkan signer.
