import { z } from "zod";

const tokenSchema = z.object({
  token: z.string().trim().min(1),
  label: z.string().trim().min(1),
});

const typeSpecSchema = z.object({
  className: z.string().trim().min(1),
  label: z.string().trim().min(1),
  sample: z.string().trim().min(1),
});

const specimenSchema = z.object({
  className: z.string().trim().min(1),
  label: z.string().trim().min(1),
});

const stepSchema = z.object({
  value: z.string().trim().min(1),
  label: z.string().trim().min(1),
  title: z.string().trim().min(1),
  body: z.string().trim().min(1),
});

const faqSchema = z.object({
  question: z.string().trim().min(1),
  answer: z.string().trim().min(1),
});

const designContentSchema = z.object({
  header: z.object({
    label: z.string().trim().min(1),
    backHome: z.string().trim().min(1),
  }),
  hero: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    emphasis: z.array(z.string().trim().min(1)),
    intro: z.string().trim().min(1),
    primaryCta: z.string().trim().min(1),
    secondaryCta: z.string().trim().min(1),
    constellationLabel: z.string().trim().min(1),
    constellationMeta: z.string().trim().min(1),
  }),
  tokens: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    colorsTitle: z.string().trim().min(1),
    typographyTitle: z.string().trim().min(1),
    shapeTitle: z.string().trim().min(1),
    colors: z.array(tokenSchema).min(1),
    typography: z.array(typeSpecSchema).min(1),
    radii: z.array(specimenSchema).min(1),
    shadows: z.array(specimenSchema).min(1),
  }),
  components: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    buttonsTitle: z.string().trim().min(1),
    buttonsHint: z.string().trim().min(1),
    primaryButton: z.string().trim().min(1),
    secondaryButton: z.string().trim().min(1),
    ghostButton: z.string().trim().min(1),
    disabledButton: z.string().trim().min(1),
    cardsTitle: z.string().trim().min(1),
    cards: z.array(
      z.object({
        mode: z.enum(["static", "tilt", "spotlight"]),
        modeLabel: z.string().trim().min(1),
        title: z.string().trim().min(1),
        body: z.string().trim().min(1),
        index: z.string().trim().min(1),
      }),
    ),
    tilesTitle: z.string().trim().min(1),
    tilesHint: z.string().trim().min(1),
    tileStatuses: z.object({
      default: z.string().trim().min(1),
      learned: z.string().trim().min(1),
      locked: z.string().trim().min(1),
      active: z.string().trim().min(1),
    }),
    badgesTitle: z.string().trim().min(1),
    badges: z.array(
      z.object({
        tone: z.enum(["neutral", "signal", "success", "danger", "ink"]),
        icon: z.enum(["info", "check", "alert", "hand"]),
        label: z.string().trim().min(1),
      }),
    ),
    chipsTitle: z.string().trim().min(1),
    chipsHint: z.string().trim().min(1),
    chips: z.array(z.string().trim().min(1)),
  }),
  motion: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    revealTitle: z.string().trim().min(1),
    revealItems: z.array(
      z.object({
        variant: z.enum(["rise", "mask", "scale", "draw"]),
        label: z.string().trim().min(1),
        body: z.string().trim().min(1),
      }),
    ),
    splitSample: z.string().trim().min(1),
    splitEmphasis: z.array(z.string().trim().min(1)),
    counterTitle: z.string().trim().min(1),
    counters: z.array(
      z.object({
        label: z.string().trim().min(1),
        value: z.number(),
      }),
    ),
    marqueeTitle: z.string().trim().min(1),
    marqueeDescription: z.string().trim().min(1),
    marqueeLabel: z.string().trim().min(1),
    alphabet: z.string().trim().min(1),
  }),
  constellation: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    poseLabel: z.string().trim().min(1),
    poses: z.array(
      z.object({
        value: z.enum(["open", "pinch", "point"]),
        label: z.string().trim().min(1),
      }),
    ),
    replay: z.string().trim().min(1),
    progressLabel: z.string().trim().min(1),
    secondHandLabel: z.string().trim().min(1),
  }),
  radix: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    tabsTitle: z.string().trim().min(1),
    tabs: z.array(stepSchema),
    accordionTitle: z.string().trim().min(1),
    faqs: z.array(faqSchema),
    dialogLabel: z.string().trim().min(1),
    dialogTrigger: z.string().trim().min(1),
    dialogTitle: z.string().trim().min(1),
    dialogBody: z.string().trim().min(1),
    dialogAllow: z.string().trim().min(1),
    dialogLater: z.string().trim().min(1),
    sheetLabel: z.string().trim().min(1),
    sheetTrigger: z.string().trim().min(1),
    sheetTitle: z.string().trim().min(1),
    sheetLinks: z.array(z.string().trim().min(1)),
    sheetNote: z.string().trim().min(1),
    tooltipLabel: z.string().trim().min(1),
    tooltipTrigger: z.string().trim().min(1),
    tooltipBody: z.string().trim().min(1),
    toastLabel: z.string().trim().min(1),
    toastTrigger: z.string().trim().min(1),
    toastTitle: z.string().trim().min(1),
    toastBody: z.string().trim().min(1),
  }),
  themeMirror: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    lightLabel: z.string().trim().min(1),
    darkLabel: z.string().trim().min(1),
    cardTitle: z.string().trim().min(1),
    cardBody: z.string().trim().min(1),
    badge: z.string().trim().min(1),
    cta: z.string().trim().min(1),
    tileAriaLabel: z.string().trim().min(1),
  }),
  noise: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    decorativeLabel: z.string().trim().min(1),
    pauseLabel: z.string().trim().min(1),
    resumeLabel: z.string().trim().min(1),
    pausedStatus: z.string().trim().min(1),
    runningStatus: z.string().trim().min(1),
    noiseMeta: z.string().trim().min(1),
  }),
  footer: z.object({
    note: z.string().trim().min(1),
  }),
});

export type DesignContent = z.infer<typeof designContentSchema>;

export const designContent: DesignContent = designContentSchema.parse({
  header: {
    label: "Ruang Uji Desain",
    backHome: "Kembali ke beranda",
  },
  hero: {
    eyebrow: "DESIGN SYSTEM · BATCH 2",
    title: "Bahasa yang terlihat.",
    emphasis: ["terlihat."],
    intro:
      "Token, komponen dasar, primitif gerak, dan komponen Radix yang sudah di-restyle. Semua warna memakai variabel CSS, siap untuk terang dan gelap.",
    primaryCta: "Lihat komponen",
    secondaryCta: "Lihat gerak",
    constellationLabel: "Konstelasi 21 titik tangan",
    constellationMeta: "21 titik · 20 garis",
  },
  tokens: {
    eyebrow: "01 — Token",
    title: "Warna, ruang, bentuk.",
    description:
      "Setiap warna, radius, bayangan, dan skala huruf berasal dari satu sumber di globals.css. Tidak ada nilai hex di dalam komponen.",
    colorsTitle: "Warna",
    typographyTitle: "Tipografi",
    shapeTitle: "Radius dan bayangan",
    colors: [
      { token: "--bg", label: "Latar halaman" },
      { token: "--surface", label: "Kartu dan panel" },
      { token: "--surface-2", label: "Hover dan blok halus" },
      { token: "--border", label: "Garis tipis" },
      { token: "--fg", label: "Teks utama" },
      { token: "--fg-muted", label: "Teks sekunder" },
      { token: "--ink", label: "Permukaan navy" },
      { token: "--ink-deep", label: "Navy terdalam" },
      { token: "--ink-soft", label: "Garis di atas navy" },
      { token: "--signal", label: "Aksen sinyal" },
      { token: "--on-signal", label: "Teks di atas sinyal" },
      { token: "--signal-text", label: "Teks sinyal" },
      { token: "--success", label: "Benar dan lulus" },
      { token: "--danger", label: "Error" },
      { token: "--link", label: "Tautan" },
      { token: "--on-ink", label: "Teks di atas navy" },
    ],
    typography: [
      { className: "text-hero", label: "Hero", sample: "Tunjukkan tanganmu." },
      { className: "text-h2", label: "H2", sample: "Belajar sedikit setiap hari." },
      { className: "text-h3", label: "H3", sample: "Videomu tetap di perangkatmu." },
      {
        className: "text-base",
        label: "Body",
        sample: "Kamera diproses langsung di browser, tanpa mengirim video ke mana pun.",
      },
      { className: "text-label font-mono uppercase", label: "Label", sample: "Abjad jari BISINDO" },
      { className: "text-result font-mono", label: "Hasil huruf", sample: "HALO" },
    ],
    radii: [
      { className: "rounded-control", label: "Kontrol · 12 px" },
      { className: "rounded-card", label: "Kartu · 24 px" },
      { className: "rounded-panel", label: "Panel · 32 px" },
      { className: "rounded-pill", label: "Pil · 999 px" },
    ],
    shadows: [
      { className: "shadow-hard", label: "Hard · tombol utama" },
      { className: "shadow-card", label: "Card · kartu terangkat" },
      { className: "shadow-lift", label: "Lift · dialog dan toast" },
    ],
  },
  components: {
    eyebrow: "02 — Komponen dasar",
    title: "Taktil, bukan generik.",
    description:
      "Tombol punya bayangan keras yang menekan. Kartu punya tiga perilaku. Ubin huruf terasa seperti kartu fisik.",
    buttonsTitle: "Tombol",
    buttonsHint:
      "Tombol utama bergerak sedikit mengikuti kursor pada perangkat dengan pointer halus.",
    primaryButton: "Mulai Terjemahkan",
    secondaryButton: "Belajar dari nol",
    ghostButton: "Lihat caranya",
    disabledButton: "Belum tersedia",
    cardsTitle: "Kartu",
    cards: [
      {
        mode: "tilt",
        modeLabel: "Tilt",
        title: "Belajar bertahap",
        body: "Jalur belajar dengan latihan kamera, kuis, dan poin harian.",
        index: "01",
      },
      {
        mode: "spotlight",
        modeLabel: "Spotlight",
        title: "Privasi dulu",
        body: "Semua diproses di perangkatmu. Tanpa akun.",
        index: "02",
      },
      {
        mode: "static",
        modeLabel: "Static",
        title: "Kartu darurat",
        body: "Frasa penting dalam teks besar. Tanpa kamera, tanpa internet.",
        index: "03",
      },
    ],
    tilesTitle: "Ubin huruf",
    tilesHint: "Status selalu punya ikon atau garis, bukan hanya warna.",
    tileStatuses: {
      default: "Belum dipelajari",
      learned: "Sudah dipelajari",
      locked: "Terkunci",
      active: "Sedang aktif",
    },
    badgesTitle: "Lencana",
    badges: [
      { tone: "neutral", icon: "info", label: "Info" },
      { tone: "signal", icon: "hand", label: "BISINDO" },
      { tone: "success", icon: "check", label: "Tersimpan" },
      { tone: "danger", icon: "alert", label: "Belum tepat" },
      { tone: "ink", icon: "check", label: "Siap" },
    ],
    chipsTitle: "Chip",
    chipsHint: "Pilih satu filter. Status terpilih ditandai centang dan aria-pressed.",
    chips: ["Semua", "Sudah dipelajari", "Belum"],
  },
  motion: {
    eyebrow: "03 — Primitif gerak",
    title: "Gerak yang menjelaskan.",
    description:
      "Hanya transform dan opacity. Saat reduced motion aktif, gerakan berubah menjadi perubahan opacity singkat.",
    revealTitle: "Reveal",
    revealItems: [
      { variant: "rise", label: "Naik", body: "Muncul dari bawah dengan lembut." },
      { variant: "mask", label: "Tirai", body: "Terungkap dari garis dasar." },
      { variant: "scale", label: "Skala", body: "Membesar sedikit dari 94%." },
      { variant: "draw", label: "Gambar", body: "Tergambar dari kiri ke kanan." },
    ],
    splitSample: "Tunjukkan tanganmu. Lihat hurufnya.",
    splitEmphasis: ["Lihat", "hurufnya."],
    counterTitle: "Counter",
    counters: [
      { label: "Titik landmark tangan", value: 21 },
      { label: "Garis sambungan", value: 20 },
    ],
    marqueeTitle: "Marquee abjad",
    marqueeDescription:
      "Pita huruf berjalan pelan dan bertambah cepat mengikuti kecepatan scroll. Animasi dijeda saat kamera aktif.",
    marqueeLabel: "Abjad A sampai Z",
    alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  },
  constellation: {
    eyebrow: "04 — Konstelasi tangan",
    title: "Tangan sebagai konstelasi.",
    description:
      "21 titik dan 20 garis digambar dari koordinat SVG. Props pose dan draw mengatur bentuk serta progres gambar.",
    poseLabel: "Bentuk pose",
    poses: [
      { value: "open", label: "Terbuka" },
      { value: "pinch", label: "Jumput" },
      { value: "point", label: "Menunjuk" },
    ],
    replay: "Gambar ulang",
    progressLabel: "Progres gambar",
    secondHandLabel: "Tangan kedua",
  },
  radix: {
    eyebrow: "05 — Komponen Radix",
    title: "Aksesibel di dalam, khas di luar.",
    description:
      "Dialog, sheet, tab, accordion, tooltip, dan toast memakai perilaku Radix, lalu di-restyle penuh dengan token IsyaratKu.",
    tabsTitle: "Tab",
    tabs: [
      {
        value: "izin",
        label: "01 · Izinkan kamera",
        title: "Izinkan kamera",
        body: "Buka IsyaratKu dan izinkan kamera. Tidak perlu unduh apa pun.",
      },
      {
        value: "tunjuk",
        label: "02 · Tunjukkan",
        title: "Tunjukkan abjad jari",
        body: "Kamera menandai titik-titik tanganmu dan mengenali bentuknya.",
      },
      {
        value: "baca",
        label: "03 · Baca hasil",
        title: "Baca hasilnya",
        body: "Huruf muncul menjadi teks besar. Kamu bisa menyalin atau mendengarnya dibacakan.",
      },
    ],
    accordionTitle: "Accordion",
    faqs: [
      {
        question: "Apakah videoku direkam?",
        answer:
          "Tidak. Kamera diproses di perangkatmu. Tidak ada video yang dikirim atau disimpan.",
      },
      {
        question: "Perlu akun atau unduh aplikasi?",
        answer: "Tidak. Buka saja tautannya.",
      },
    ],
    dialogLabel: "Dialog",
    dialogTrigger: "Buka dialog",
    dialogTitle: "Izinkan kamera?",
    dialogBody:
      "IsyaratKu memakai kamera untuk mengenali tanganmu. Videomu diproses di perangkatmu dan tidak disimpan atau dikirim.",
    dialogAllow: "Izinkan kamera",
    dialogLater: "Nanti saja",
    sheetLabel: "Sheet",
    sheetTrigger: "Buka sheet",
    sheetTitle: "Menu",
    sheetLinks: ["Beranda", "Terjemahkan", "Belajar", "Kamus", "Darurat"],
    sheetNote: "Sheet menutup dengan Esc atau tombol Tutup.",
    tooltipLabel: "Tooltip",
    tooltipTrigger: "Arahkan kursor",
    tooltipBody: "Videomu tetap di perangkatmu.",
    toastLabel: "Toast",
    toastTrigger: "Tampilkan toast",
    toastTitle: "Tersalin",
    toastBody: "Teks sudah disalin ke papan klip.",
  },
  themeMirror: {
    eyebrow: "06 — Dua tema",
    title: "Terang dan gelap berdampingan.",
    description:
      "Panel kiri memakai token terang dan panel kanan memakai token gelap, terlepas dari tema halaman saat ini.",
    lightLabel: "Terang",
    darkLabel: "Gelap",
    cardTitle: "Videomu tetap di perangkatmu.",
    cardBody: "Kamera diproses langsung di browser.",
    badge: "Privasi",
    cta: "Mulai Terjemahkan",
    tileAriaLabel: "A, sedang aktif",
  },
  noise: {
    eyebrow: "07 — Butir dan kamera aktif",
    title: "Butiran halus dan animasi yang menunggu.",
    description:
      "Permukaan navy memakai tekstur butir 3–4%. Saat atribut data-camera-active bernilai true di html, animasi hias berhenti.",
    decorativeLabel: "Animasi hias",
    pauseLabel: "Simulasikan kamera aktif",
    resumeLabel: "Matikan simulasi kamera",
    pausedStatus: "Kamera aktif: animasi hias dijeda.",
    runningStatus: "Kamera tidak aktif: animasi hias berjalan.",
    noiseMeta: "Butir 3–4% di atas --ink",
  },
  footer: {
    note: "Halaman internal. Hanya tersedia saat development.",
  },
});
