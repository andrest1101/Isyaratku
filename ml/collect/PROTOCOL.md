# Protokol pilot koleksi landmark BISINDO

> **Status: draf untuk tinjauan pemilik.** Bukan nasihat hukum dan bukan persetujuan
> final. Pemilik wajib meninjau wording, penggunaan data, pihak yang mengakses, penyimpanan
> lembar persetujuan, serta retensi/penghapusan sebelum meminta relawan berpartisipasi.

## Tujuan dan batas

- Menguji alur koleksi landmark untuk riset/pengembangan pengenal **kandidat abjad jari**.
- Mengumpulkan kandidat A–Z dan `netral` sesuai PRD. Label belum ditinjau komunitas;
  tidak berarti bentuk isyaratnya benar, statis, atau siap dipakai training.
- Pilot awal yang diusulkan pemilik: 1–3 relawan, 10–20 sampel per label. Ini eksplorasi
  teknis, bukan ukuran yang cukup untuk klaim akurasi atau generalisasi signer.
- Tidak merekam, menyimpan, atau mengekspor foto, video, audio, nama, nomor kontak, atau
  identitas langsung relawan. Hanya landmark/fitur dan metadata teknis yang diperlukan.
- `/dev/collect` tidak mengunggah data. Sampel berada di memori tab; pemilik mengunduh JSON
  secara manual. Menutup atau memuat ulang tab menghapus sampel yang belum diekspor.

## Sebelum sesi

1. Pemilik meninjau dan menyetujui draf persetujuan di bawah; relawan membaca, bertanya,
   menyetujui secara tertulis, dan dapat menolak tanpa konsekuensi.
2. Pemilik mencatat persetujuan tertulis secara terpisah. Jangan masukkan nama/tanda tangan
   ke JSON dataset. Checklist di UI hanya konfirmasi operator, bukan tanda tangan digital.
3. Pemilik memberikan instruksi label yang sudah disepakati untuk sesi. Jangan minta
   relawan memperagakan huruf yang belum memiliki sumber/validasi jika tujuan sesi belum
   dijelaskan dan disetujui.
4. Buat ID pseudonim untuk setiap signer (`relawan-01` dan seterusnya); jangan gunakan
   nama, inisial, tanggal lahir, atau kontak sebagai ID.
5. Jelaskan bahwa frame dengan handedness ambigu, skala telapak degeneratif, atau
   confidence rendah tidak direkam.

## Pencatatan sampel

- Ambil sampel per label/kondisi yang disepakati. Ubah cahaya, jarak, dan latar secara
  terencana; tandai kondisi di UI, jangan menebak setelah sesi.
- Collector menghitung mundur tiga detik, lalu menunggu landmark stabil 800 ms sebelum
  menyimpan satu frame landmark. Setelah satu sampel, operator melepas tangan atau mengubah
  pose dengan jelas sebelum capture berikutnya. Target sesi UI saat ini 10 sampel; sesi
  berhenti sendiri ketika target tercapai. Tidak ada burst sampling atau video.
- `stableMs`, `maxMeanDelta`, dan `rearmMeanDelta` adalah threshold awal usability yang
  belum divalidasi lintas perangkat/relawan. Stabilitas hanya mengukur perubahan fitur,
  bukan kebenaran label.
- Gunakan kamera mentah yang tidak dicerminkan; preview mirror tidak memengaruhi data.
- Periksa hitungan kelas dan signer sebelum ekspor. Catat ekspor sebagai pilot dan simpan
  metadata consent secara terpisah.
- Hentikan sesi bila relawan menarik persetujuan atau merasa tidak nyaman. Hapus sesi di
  UI dan ikuti proses penghapusan yang disetujui pemilik untuk file yang sudah diekspor.

## Draf lembar persetujuan relawan

**Judul:** Persetujuan sukarela untuk pilot koleksi landmark abjad jari

Saya telah diberi penjelasan bahwa:

- Kegiatan ini menguji pengumpulan koordinat landmark tangan untuk kandidat abjad jari
  BISINDO; alat ini bukan penerjemah bahasa isyarat penuh.
- Kamera digunakan untuk menghitung landmark di perangkat. Aplikasi koleksi tidak
  menyimpan atau mengekspor gambar/video. JSON dapat berisi landmark, fitur numerik,
  label kandidat, ID samaran, waktu pengambilan, dan kondisi cahaya/jarak/latar.
- Data hanya diekspor manual oleh pemilik proyek. Data tidak diunggah otomatis. Data pilot
  belum boleh dipakai training atau dipublikasikan sampai label ditinjau dan izin yang
  sesuai dikonfirmasi.
- Saya boleh bertanya, berhenti, atau menolak ikut. Cara dan batas waktu meminta
  penghapusan sampel yang sudah diekspor harus dijelaskan oleh pemilik sebelum sesi.
- Tidak ada imbalan atau konsekuensi yang dijanjikan dalam draf ini; pemilik menjelaskan
  hal tersebut sebelum meminta persetujuan.

Saya memahami penjelasan tersebut dan **secara sukarela** setuju ikut pilot ini.

- ID pseudonim relawan: ____________________
- Tujuan dan penggunaan data yang dijelaskan pemilik: ____________________
- Pemilik/pengumpul yang menjelaskan: ____________________
- Tanggal: ____________________
- Tanda tangan/konfirmasi tertulis relawan: ____________________
- Tanda tangan/konfirmasi pemilik: ____________________

> Pemilik harus melengkapi cara menghubungi untuk menarik partisipasi, batas retensi,
> penghapusan ekspor, penggunaan untuk training/evaluasi, serta apakah ada penggunaan
> presentasi/portofolio. Jangan gunakan draf ini sampai bagian tersebut ditinjau dan
> disepakati.

## Batas evaluasi

Data harus dipisah berdasarkan signer, bukan frame acak. Dengan 1 signer tidak ada test
lintas-signer; 2–3 signer hanya memungkinkan pilot yang sangat kecil dan tidak mendukung
klaim performa umum. Jangan gabungkan data signer ke split berbeda. Simpan laporan dan
catat keterbatasan secara eksplisit.
