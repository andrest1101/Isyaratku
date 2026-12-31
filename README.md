# IsyaratKu

IsyaratKu adalah aplikasi web untuk **mengenali abjad jari BISINDO** dari kamera di
browser dan membantu belajar abjad jari lewat jalur belajar bertahap. Fokus v1 adalah
**abjad jari (fingerspelling)**, bukan bahasa isyarat penuh. IsyaratKu bukan penerjemah
bahasa isyarat dan bukan pengganti juru bahasa isyarat.

## Status proyek (31 Desember 2026)

Yang sudah berjalan:

- Landing page dan halaman pendukung (`/guide`, `/about`, `/privacy`, `/settings`).
- `/translator` dengan kamera dan landmark tangan lokal; karena model produksi belum
  tersedia, halaman menampilkan state jujur "Model produksi belum tersedia" tanpa
  prediksi palsu.
- `/learn` (jalur belajar, kuis, XP, streak, badge) dan `/dictionary` (26 huruf).
- `/emergency` (kartu darurat, frasa kustom lokal, mode layar penuh, TTS).
- `/text-to-sign` (F9): ubah teks menjadi urutan gambar huruf abjad jari.
- `/conversation` (F10): layar percakapan dua sisi dengan riwayat di memori; sisi kamera
  abjad jari menunggu model produksi.
- `/game` (F13): kuis "Tebak Isyarat"; mode "Isyaratkan!" berstatus "Menyusul".
- PWA (F14): manifest, ikon, service worker, dan indikator offline. Registrasi service
  worker hanya di production. Offline penuh belum diuji di perangkat nyata.

Keterbatasan penting:

- **Model produksi belum tersedia dan saat ini ditolak.** Keputusan final 31 Desember 2026:
  multi-signer dibatalkan total; data pilot hanya dari satu signer (`pilot-01`) dan
  `trainingAllowed` tetap `false`. Evaluasi multi-sesi hanya diagnostik pipeline dan
  tidak boleh diklaim sebagai multi-signer atau generalisasi lintas signer. Tidak ada
  klaim akurasi, H-A-L-O produksi, atau klaim bahwa aplikasi menerjemahkan bahasa isyarat.
- Uji perangkat nyata (Android Chrome, iOS Safari, laptop/Firefox), 4G, Lighthouse
  production, dan offline penuh PWA belum dilakukan.
- F11 (petunjuk isyarat), F12 (angka), dan F15 (kata sehari-hari) menunggu data/konten
  terverifikasi.
- Anggaran JS awal landing < 150 KB gzip belum tercapai (lihat bagian Verifikasi).

## Menjalankan proyek

Prasyarat: Node.js 24 dan pnpm 12.30.1.

```bash
pnpm install
pnpm dev
```

Perintah kualitas:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm e2e
pnpm lighthouse
```

`pnpm e2e` memakai Playwright dengan kamera palsu (`--use-fake-device-for-media-stream`)
dan build produksi di port `3100`. `pnpm lighthouse` memakai Lighthouse CI (desktop, 3 run, median) di port `3200`
dan memerlukan server port tersebut bebas.

## Privasi dan arsitektur

- Inferensi berjalan di browser; tidak ada video, frame, atau landmark yang dikirim ke
  server atau pihak ketiga.
- Progres belajar, pengaturan, dan frasa kustom disimpan lokal di perangkat melalui
  kontainer penyimpanan sendiri, dengan kontrol "Hapus semua data saya".
- `/dev/collect` hanya ada di development dan hanya menyimpan vektor landmark + label
  (tanpa gambar), dengan persetujuan relawan.
- Vercel Analytics cookieless hanya dirender saat `VERCEL=1`.

Stack: Next.js App Router, React, TypeScript strict, Tailwind CSS v4, Zustand, Zod,
Motion, MediaPipe Tasks Vision, TensorFlow.js, Vitest, Playwright, dan Lighthouse CI.
Ikon PWA/favicon dibuat dengan `scripts/generate-pwa-icons.mjs`.

## Pipeline ML dan batas data

- Spesifikasi fitur: [`docs/ml-notes.md`](docs/ml-notes.md).
- Pipeline dan batas data: [`ml/README.md`](ml/README.md).
- Dataset pilot `pilot-01` hanya untuk diagnostik pipeline; tidak ada artefak model
  produksi di `public/models/bisindo/classifier/`.
- Kebutuhan pemilik yang belum tersedia: [`docs/owner-requirements.md`](docs/owner-requirements.md).

## Verifikasi terakhir (31 Desember 2026, lokal)

| Pemeriksaan            | Hasil                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`    | Lulus                                                                                                         |
| `pnpm lint`            | Lulus                                                                                                         |
| `pnpm typecheck`       | Lulus                                                                                                         |
| `pnpm test`            | 219/219 lulus di 40 file                                                                                      |
| `pnpm build`           | Lulus                                                                                                         |
| `pnpm e2e`             | 16/16 lulus (termasuk axe WCAG A/AA pada 6 halaman)                                                           |
| `pnpm lighthouse`      | Performance 1, Accessibility 1, Best Practices 0.96, SEO 1; LCP 250-254 ms; CLS 0; TBT 0 (median 3 run lokal) |
| Transfer skrip landing | ~312-319 KiB (17 request) - **di atas target < 150 KB gzip**                                                  |

Catatan pengukuran: performa lokal dapat bervariasi bila ada proses lain di mesin. Uji
perangkat nyata, 4G, dan Lighthouse production tetap diperlukan.

## Riwayat dan dokumen

- [`docs/progress.md`](docs/progress.md) - catatan lengkap keputusan, implementasi, dan
  verifikasi per batch.
- [`TASK.md`](TASK.md) - daftar tugas per batch.
- [`e2e/`](e2e) - tes E2E termasuk aksesibilitas otomatis.
