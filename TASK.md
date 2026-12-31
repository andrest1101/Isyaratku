# TASK.md — Rencana Kerja Terfase: IsyaratKu

> **Untuk agent:** kerjakan **satu batch** dalam satu waktu, berurutan. Centang kotak saat selesai. Di akhir batch jalankan `pnpm lint && pnpm typecheck && pnpm test && pnpm build`, laporkan hasilnya, lalu **berhenti dan tunggu persetujuan**. **Jangan commit.** Commit dilakukan manual oleh pemilik (lihat `AGENTS.md` bagian 7).
>
> Bila syarat batch belum terpenuhi (mis. aset belum disediakan), **berhenti dan minta**. Jangan mengarang.

**Branch:** `feature/isyaratku-mvp` · **Urutan otoritas dokumen:** `AGENTS.md` > `PRD.md` > `UIUX.md` > `CONTENT.md` > `TASK.md`.

---

## Batch 0: Discovery dan Kelayakan

**Syarat:** pemilik menjawab keputusan 1–3 di `PRD.md` bagian 14.

- [x] Rangkum jawaban keputusan ke `docs/progress.md` (BISINDO/SIBI, sumber dataset, sumber aset referensi)
- [ ] Prototipe sekali pakai (di luar `src/`): kamera + `HandLandmarker` berjalan di browser dengan 2 tangan, FPS terukur di laptop dan ponsel
- [x] Uji kelayakan ekspor model: latih MLP kecil dengan data acak di `ml/`, ekspor ke TF.js, muat di browser, bandingkan keluaran dengan Python (golden vector)
- [x] Putuskan: TF.js atau cadangan MLP TS murni. Catat alasan di `docs/progress.md`
- [x] Tulis `docs/ml-notes.md`: spesifikasi vektor fitur final (PRD 4.2), daftar kelas, kelas `dynamic`
- [x] Verifikasi dokumentasi MediaPipe terbaru: nama paket, cara hosting WASM dan model sendiri

**Selesai bila:** prototipe jalan, keputusan terdokumentasi, spesifikasi fitur dibekukan.

---

## Batch 1: Fondasi

- [x] `pnpm create next-app@latest` (TypeScript, Tailwind, ESLint, App Router, alias `@/*`, pnpm)
- [x] Pasang dependency inti dan catat alasannya di `docs/progress.md`: `motion`, `lucide-react`, `next-themes`, `zustand`, `zod`, `clsx`, `tailwind-merge`, `canvas-confetti`; dev: `vitest`, `@testing-library/react`, `@playwright/test`, `prettier`, `prettier-plugin-tailwindcss`
- [x] Init shadcn/ui (hanya primitive yang dipakai)
- [x] `tsconfig` strict + `noUncheckedIndexedAccess`; ESLint melarang `any`
- [x] Skrip: `dev`, `build`, `lint`, `typecheck`, `test`, `format`, `e2e`
- [x] Struktur folder sesuai `PRD.md` bagian 5
- [x] `src/config/site.ts`, `src/config/translator.config.ts` (PRD Lampiran A)
- [x] `next/font`: Bricolage Grotesque, Geist Sans, Geist Mono
- [x] Header keamanan di `next.config` (`Permissions-Policy: camera=(self)`, CSP termasuk `wasm-unsafe-eval`)
- [x] `.gitignore` aman, `.env.example`, `README.md` ringkas
- [x] Workflow CI: lint, typecheck, test, build
- [x] Dokumen privat tetap di root dan di-ignore (keputusan pemilik 27 Desember 2026; butir "pindahkan dokumen ke `/docs`" tidak dijalankan)

**Selesai bila:** semua skrip hijau pada project kosong.

---

## Batch 2: Design System dan Motion Primitives

**Acuan:** `UIUX.md`.

- [x] Token warna, radius, spasi di `globals.css` (`@theme`), terang dan gelap, tanpa hex di komponen
- [x] ThemeProvider + ThemeToggle (tanpa kedipan)
- [x] `MotionConfig reducedMotion="user"` di root
- [x] Komponen dasar: `Button` (varian + magnetis), `Card` (static/tilt/spotlight), `LetterTile`, `Badge`, `Chip`, `Container`, `SectionHeading`
- [x] Primitif motion: `Reveal` (rise/mask/scale/draw), `SplitText`, `Counter`, `Marquee`, `ScrollProgress`
- [x] Komponen berbasis Radix yang di-restyle: `Dialog`, `Sheet`, `Tabs`, `Accordion`, `Tooltip`, `Toast`
- [x] SVG `HandConstellation` (21 titik, 20 garis) dengan props pose dan `draw` progress
- [x] Efek butiran (noise) sebagai utilitas
- [x] Halaman uji internal `/dev/design` (hanya development) menampilkan seluruh token dan komponen di kedua tema
- [x] Gaya global `data-camera-active` yang menjeda animasi hias

**Selesai bila:** halaman uji benar di terang/gelap dan reduced motion; tidak ada elemen dari daftar "Dilarang" (`UIUX.md` 1.2).

---

## Batch 3: Landing Page

**Acuan:** `UIUX.md` bagian 6, `CONTENT.md` bagian C.

- [x] Layout marketing: navbar (sembunyi saat turun, muncul saat naik, tautan aktif `layoutId`), footer, skip link, bilah progres scroll
- [x] Lenis hanya di halaman marketing (dimatikan saat reduced motion)
- [x] Hero: judul per kata, konstelasi interaktif yang berganti bentuk, tombol magnetis
- [x] Marquee huruf yang mengikuti kecepatan scroll
- [x] "Cara kerja" sticky dengan gambar garis konstelasi terkait scroll
- [x] Bento fitur (6 sel, hover berbeda tiap sel)
- [x] Preview belajar (jalur tergambar, counter)
- [x] Janji privasi (diagram dengan panah tergambar)
- [x] Teaser kartu darurat (flip 3D)
- [x] FAQ accordion
- [x] CTA akhir dengan parallax konstelasi
- [x] Metadata, OG image dinamis (`next/og`)
- [x] Uji: 360/768/1024/1440, terang/gelap, reduced motion
- [x] Ukur Lighthouse dan LCP, catat di `docs/progress.md`

**Selesai bila:** sesuai `UIUX.md`, kode ML tidak ada di bundle awal; target performa landing tercapai atau selisihnya dilaporkan (lihat `docs/progress.md` §11.5).

---

## Batch 4: Kamera dan Landmark

- [x] Hook `useCamera`: izin, daftar perangkat, pilih kamera, mirror, penghentian track pada unmount dan saat tab tersembunyi
- [x] Semua state kamera dari `CONTENT.md` D.3 (ditolak, tidak ada, dipakai lain, tidak aman, error)
- [x] `lib/ml/landmarker.ts`: inisialisasi `HandLandmarker` dari aset yang di-host sendiri, 2 tangan, delegasi GPU dengan cadangan CPU, dynamic import
- [x] Salin WASM dan model ke `/public/mediapipe` lewat skrip yang bisa diulang
- [x] Hook `useHandTracking`: loop `requestVideoFrameCallback` (cadangan rAF), pembatasan FPS, pembersihan penuh
- [x] `LandmarkCanvas`: resolusi mengikuti DPR, gambar sesuai `UIUX.md` 2.1
- [x] `CameraFrame`: siku sudut, garis pindai, jeda saat tangan terdeteksi
- [x] Dialog pra-izin, `ModelLoader` dengan persentase transfer aktual (tanpa progres palsu saat ukuran respons tidak tersedia)
- [x] Deteksi cahaya kurang (luminans rata-rata di bawah ambang)
- [x] Uji unit untuk logika murni (luminans, pemetaan state); E2E kamera palsu. Uji manual kamera di perangkat nyata masih menunggu pemilik
- [ ] Verifikasi tidak ada kebocoran: buka-tutup halaman 20 kali, memori stabil
- [ ] Uji manual cahaya terang dan redup di perangkat nyata
- [ ] Uji Chrome Android, Safari iOS, dan Firefox
- [ ] Uji state error: izin ditolak, tidak ada kamera, kamera dipakai aplikasi lain, dan konteks non-HTTPS
- [ ] Uji performa: waktu muat model pada 4G dan FPS perangkat menengah
- [ ] Audit aksesibilitas: keyboard, `aria-live`, kontras, dan reduced motion

**Selesai bila:** overlay stabil di desktop dan ponsel, kamera selalu mati dengan benar, semua state error tampil.

---

## Batch 5: Classifier dan Translator

**Syarat:** keputusan kelas yang boleh dikumpulkan dan versi spesifikasi fitur disepakati. Dataset/model produksi belum tersedia; kerjakan tooling koleksi dan domain yang tidak memerlukan data lebih dulu. Training, evaluasi representatif, ekspor model produksi, dan acceptance test H-A-L-O tetap menunggu dataset nyata yang memadai. Model sintetis Batch 0 bukan model produk.

**Domain (TS murni, 100% unit test):**

- [x] `extractFeatures(landmarks, handedness)` sesuai `docs/ml-notes.md` v1.0-pilot
- [x] Golden-vector test TS vs Python memakai fixture JSON bersama
- [x] `createCommitEngine(config)`: penghalusan, ambang, stabil, cooldown, spasi otomatis, `repeatHoldMs`
- [x] Preset sensitivitas dari `translatorConfig`

**Integrasi:**

- [ ] `lib/ml/classifier.ts`: muat model, `predict(features)` dengan `tf.tidy`/dispose, dynamic import
- [ ] Hook `useTranslator` yang merangkai kamera, landmark, fitur, classifier, commit engine
- [ ] `ConfidenceMeter`, `ResultPanel` (huruf jatuh dengan spring, kursor berkedip)
- [ ] Toolbar: Spasi, Hapus, Bersihkan, Salin, Baca (TTS dengan deteksi dukungan dan cadangan visual)
- [ ] Pintasan keyboard dan `aria-live`
- [ ] Layout dua kolom desktop dan tumpuk mobile, mode layar penuh
- [ ] Pengaturan cepat: sensitivitas, mirror
- [ ] Catatan tetap "bukan pengganti juru bahasa isyarat"
- [ ] Evaluasi awal tercatat di `ml/reports/` dan ringkasannya di `docs/progress.md`

**Selesai bila:** semua unit test lolos, FPS memenuhi target, alur "H-A-L-O" menghasilkan "HALO" dalam uji manual dengan penanda isyarat berbeda.

### Track ML (paralel, folder `ml/`)

- [x] Halaman `/dev/collect`: auto-capture lokal dengan countdown, stability gate, satu sampel per pose, jeda/berhenti, target sesi 10, dan hapus sampel; hanya development, tanpa gambar, label kandidat dan ekspor memblokir training
- [x] Validator JSON pilot lokal: skema, BISINDO, signer ID, kondisi, fitur 131 finite dan konsistensi fitur-landmark
- [x] Draf formulir persetujuan relawan dan protokol pengumpulan (variasi cahaya, jarak, latar); wajib ditinjau pemilik sebelum dipakai
- [x] Skrip MLP dan split train/validation/test diagnostik berstrata per sampel; bukan split signer/sesi dan metrik rentan leakage
- [x] Laporan diagnostik top-1, precision/recall/F1 per kelas, dan confusion matrix; bukan evaluasi representatif
- [x] Ekspor TF.js + `meta.json` eksperimen di `ml/experiments/pilot-01/artifacts/`; tidak dipakai production
- [ ] Hitung `reference-poses.json` (untuk hint P1)
- [x] `ml/README.md`: cara menjalankan validasi dan eksperimen lokal dengan override eksplisit

**Catatan data:** pilot saat ini hanya satu signer dan satu kondisi. Split diagnostik berstrata per sampel bukan evaluasi independen dan dapat bocor. Data/label tetap kandidat, `trainingAllowed: false`; eksperimen lokal memerlukan override dan tidak boleh diklaim sebagai generalisasi atau produk. Evaluasi lanjutan harus split berdasarkan signer/sesi yang benar-benar independen. Jangan membuat data, kelas, flag `dynamic`, model, atau hasil evaluasi palsu.

---

## Batch 6: Learn Mode

- [x] Domain: struktur unit/pelajaran dari `labels.json`, aturan buka unit, XP, streak harian (zona waktu perangkat), level, badge (semua unit test)
- [x] Zustand store dengan `persist`, skema Zod, migrasi versi
- [x] Halaman `/learn`: peta jalur (`ProgressPath`), header XP/streak/level
- [x] Halaman pelajaran: langkah Kenali (kartu referensi), Latih (kamera + validasi memakai commit engine), Kuis (3 soal)
- [x] Umpan balik: konfeti, centang, bunyi opsional, getar; salah: getar bingkai + panel referensi
- [x] Huruf `needs_owner_content` ditampilkan jujur (tanpa karangan)
- [x] Layar selesai pelajaran dan unit, banner badge
- [x] Reset progres dari Pengaturan

**Selesai bila:** alur lengkap berjalan, progres bertahan setelah muat ulang, aturan XP/streak lolos unit test.

**Catatan (30 Desember 2026):** urutan unit, `handCount`, dan flag `dynamic` memakai asumsi yang disetujui pemilik dan masih perlu tinjauan komunitas. Unit 7 (ejaan kata) dan 8 (angka) berstatus `coming_soon`.

---

## Batch 7: Kamus dan Kartu Darurat

- [x] `/dictionary`: grid A-Z, pencarian, filter, penanda dipelajari
- [x] `/dictionary/[slug]`: detail, referensi, "Latih huruf ini"
- [x] `generateStaticParams`, metadata per huruf
- [x] `/emergency`: daftar kartu, tampilan layar penuh, TTS, "Balik layar" (rotasi 180°)
- [x] Frasa kustom tersimpan lokal (validasi Zod, batas panjang)
- [x] Pastikan keduanya terbuka tanpa kamera dan tanpa model

**Selesai bila:** keduanya berjalan tanpa internet setelah kunjungan pertama (verifikasi manual, PWA penuh di Batch 10).

**Catatan (30 Desember 2026):** kedua halaman tidak memuat kamera/model; cache offline setelah kunjungan pertama menunggu PWA di Batch 10. 26 aset huruf memakai foto AI Gemini berdasarkan referensi pose BISINDO pemilik (`status: "ready"`, `reviewedBy: "Pemilik proyek"`), dengan deskripsi bentuk tangan generik yang masih perlu tinjauan komunitas.

---

## Batch 8: Pengaturan, Panduan, Tentang, Privasi, SEO

- [x] `/settings` (atau panel) sesuai `CONTENT.md` bagian H, semua tersimpan lokal
- [x] "Hapus semua data saya" dengan konfirmasi
- [x] `/guide`, `/about`, `/privacy` sesuai `CONTENT.md`
- [x] Sitemap, robots, 404 kustom, `lang="id"`
- [x] Vercel Analytics tanpa cookie
- [x] Audit: tidak ada pelacak pihak ketiga, tidak ada permintaan jaringan berisi data kamera (periksa tab Network)

**Selesai bila:** checklist F6-F8 hijau.

**Catatan (30 Desember 2026):** audit Network di E2E memastikan `/translator` tidak memanggil pihak ketiga; halaman fitur tidak memuat kamera/model kecuali saat latihan kamera dijalankan. Teks kontak resmi di `/privacy` masih menunggu alamat kontak dari pemilik.

---

## Batch 9: Polish

- [ ] Sapu motion: tiap section punya karakter berbeda, reduced motion lengkap, jeda animasi saat kamera aktif
- [ ] Audit aksesibilitas: axe, keyboard penuh, pembaca layar, kontras, fokus
- [ ] Uji perangkat nyata: Android Chrome, iOS Safari, laptop; catat FPS dan waktu muat model
- [ ] Optimasi: ukuran bundle, gambar, cache model dan aset
- [ ] Verifikasi Definition of Done (di bawah)
- [x] Update `docs/progress.md`, README, dan `ml/README.md`
- [ ] Isi bagian Hasil di `CONTENT.md` J.1 dengan hasil evaluasi nyata (dengan persetujuan pemilik)

**Catatan (31 Desember 2026):** axe otomatis (WCAG A/AA) sudah ditambahkan ke E2E untuk 6
halaman dan semua lulus; audit pembaca layar manual, uji perangkat nyata, dan verifikasi DoD
penuh masih terbuka. Anggaran JS awal landing < 150 KB gzip belum tercapai (~312-319 KiB
transfer skrip). `CONTENT.md` J.1 belum diisi karena belum ada evaluasi produksi yang layak
dan persetujuan pemilik. Keputusan final: multi-signer dibatalkan total, signer tetap
`pilot-01`; multi-sesi hanya untuk diagnostik pipeline.

---

## Batch 10: P1 Terpilih (urut prioritas)

- [ ] F11 Mesin petunjuk isyarat (berbasis aturan, kalimat dari `CONTENT.md` E.4) - diblokir: `reference-poses.json` belum tersedia
- [x] F9 Teks ke Abjad Jari
- [ ] F10 Mode Percakapan - shell dua sisi + riwayat memori + TTS selesai; sisi kamera menunggu model produksi
- [x] F14 PWA (manifest, service worker, cache model/aset, indikator offline) - implementasi selesai; verifikasi offline penuh di perangkat nyata belum dilakukan
- [x] F16 E2E Playwright dengan kamera palsu (`--use-fake-device-for-media-stream`), Lighthouse CI
- [x] F13 Game kuis - mode "Tebak Isyarat"; mode "Isyaratkan!" berstatus "Menyusul"
- [ ] F12 Angka 0–9 (bila dataset siap) - diblokir: dataset angka belum ada
- [ ] F15 Kata sehari-hari (bila sumber terverifikasi) - diblokir: sumber kata terverifikasi belum ada

**Catatan (31 Desember 2026):** model produksi tetap ditolak/diblokir (`trainingAllowed:
false`, `signerCount < 3`); H-A-L-O produksi dan offline penuh PWA tidak diklaim.

---

## Definition of Done (seluruh proyek)

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
grep -rnE ":\s*any\b|as any" src/                      # harus kosong
grep -rnP "#[0-9a-fA-F]{3,8}\b" src/components src/features   # harus kosong (warna lewat token)
grep -rn "console\.log" src/                           # harus kosong
grep -rniE "TODO|FIXME" src/                           # harus kosong
```

- [ ] Tidak ada video, frame, atau landmark yang dikirim ke jaringan (diperiksa di tab Network)
- [ ] Kamera selalu berhenti saat keluar halaman, saat tab tersembunyi, dan saat dimatikan
- [ ] Tidak ada informasi yang hanya lewat bunyi atau hanya lewat warna
- [ ] Tidak ada klaim terlarang (`PRD.md` 1.4)
- [ ] Tidak ada elemen "Dilarang" (`UIUX.md` 1.2)
- [ ] Benar di terang/gelap dan di 360/768/1024/1440 px, reduced motion diuji
- [ ] Target performa dan Lighthouse (`PRD.md` bagian 8) tercapai atau selisihnya dilaporkan
- [ ] Unit test domain: ekstraksi fitur, commit engine, XP/streak, aturan buka unit
- [ ] Semua teks dari `src/content`, tidak ada teks di komponen
- [ ] Aset isyarat hanya yang disediakan pemilik, dengan sumber dan lisensi tercatat
- [ ] `docs/progress.md` lengkap, tidak ada rahasia di repo

---

## Prompt Pembuka untuk opencode (salin per batch)

**Batch 0:**

> Baca `AGENTS.md` dan seluruh `docs/*.md` sampai habis. Kerjakan **Batch 0 (Discovery)** dari `docs/TASK.md`. Jangan membuat project final dulu. Buat prototipe sekali pakai di folder `prototype/` untuk menguji kamera + HandLandmarker dua tangan dan ekspor model ke TF.js. Laporkan FPS, ukuran model, dan temuan. Jangan melakukan git commit atau push. Berhenti setelah selesai.

**Batch 1 dan seterusnya:**

> Baca `AGENTS.md` dan dokumen terkait. Kerjakan **Batch N** dari `docs/TASK.md` saja. Ikuti aturan di `AGENTS.md`. Jangan commit. Setelah selesai jalankan verifikasi, laporkan hasilnya beserta saran pesan commit per kategori (siap salin), lalu berhenti.
