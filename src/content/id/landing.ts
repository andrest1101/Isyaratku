import type { LandingContent } from "@/content/id/landing.schema";
import { siteConfig } from "@/config/site";

const brand = siteConfig.name;
const middleDot = "\u00b7";

export const landingContent: LandingContent = {
  nav: {
    ariaLabel: "Navigasi utama",
    entries: [
      { id: "home", label: "Beranda", href: "/" },
      { id: "translator", label: "Terjemahkan", href: "/translator" },
      {
        id: "learn",
        label: "Belajar",
        items: [
          { href: "/learn", label: "Jalur Belajar" },
          { href: "/dictionary", label: "Kamus Abjad" },
          { href: "/text-to-sign", label: "Teks ke Isyarat" },
          { href: "/game", label: "Game Kuis" },
          { href: "/conversation", label: "Percakapan" },
          { href: "/guide", label: "Panduan" },
        ],
      },
      { id: "emergency", label: "Darurat", href: "/emergency" },
      {
        id: "more",
        label: "Lainnya",
        items: [
          { href: "/about", label: "Tentang" },
          { href: "/privacy", label: "Privasi" },
          { href: "/settings", label: "Pengaturan" },
        ],
      },
    ],
    cta: { href: "/translator", label: "Mulai Terjemahkan" },
    menuLabel: "Buka menu",
    menuTitle: "Menu",
    menuDescription: "Pilih halaman atau ganti tema tampilan.",
    mobileAriaLabel: "Navigasi seluler",
  },
  hero: {
    eyebrow: "BAHASA ISYARAT, TERLIHAT",
    titleLead: "Tunjukkan tanganmu.",
    titleEmphasis: "Lihat hurufnya.",
    subtitle: `${brand} mengenali abjad jari BISINDO lewat kamera. Langsung di browser, tanpa instalasi.`,
    primaryCta: { href: "/translator", label: "Mulai Terjemahkan" },
    secondaryCta: { href: "/learn", label: "Belajar dari nol" },
    privacyNote: "Videomu tidak pernah keluar dari perangkatmu.",
    scrollHint: "Gulir untuk lihat caranya",
    constellationLabel: "Konstelasi 21 titik tangan yang bergerak mengikuti kursor",
    constellationMeta: `21 titik ${middleDot} 20 garis`,
    constellationKicker: "ABJAD JARI BISINDO",
    constellationPoses: [
      { id: "open", label: "Bentuk terbuka" },
      { id: "pinch", label: "Bentuk menjepit" },
      { id: "point", label: "Bentuk menunjuk" },
    ],
  },
  marquee: {
    screenReaderLabel: "Abjad A sampai Z",
    alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  },
  howItWorks: {
    eyebrow: "Cara kerja",
    title: "Dari kamera ke huruf.",
    description: "Tiga langkah singkat. Semua berjalan di browser.",
    steps: [
      {
        number: "01",
        title: "Izinkan kamera",
        body: "Buka IsyaratKu dan izinkan kamera. Tidak perlu unduh apa pun.",
      },
      {
        number: "02",
        title: "Tunjukkan abjad jari",
        body: "Kamera menandai titik-titik tanganmu dan mengenali bentuknya.",
      },
      {
        number: "03",
        title: "Baca hasilnya",
        body: "Huruf muncul menjadi teks besar. Kamu bisa menyalin atau mendengarnya dibacakan.",
      },
    ],
    visual: {
      ariaLabel:
        "Ilustrasi cara kerja: kamera menangkap tangan, titik tangan tergambar, lalu huruf muncul sebagai hasil.",
      cameraLabel: "Kamera",
      constellationLabel: "Titik tangan",
      resultLabel: "Hasil",
      resultWord: "HALO",
      resultLetter: "A",
      resultActiveIndex: 1,
      stepLabel: "Langkah",
    },
  },
  features: {
    eyebrow: "Fitur",
    title: "Satu alat, banyak jalan.",
    description: "Kenali abjad jari, belajar bertahap, dan siapkan frasa penting.",
    comingSoonLabel: "Segera hadir",
    labels: {
      translatorDemo: "Contoh huruf yang dikenali: H, A, L, O",
      dictionaryFront: "Sisi depan kartu kamus",
      dictionaryBack: "Contoh huruf abjad A sampai I",
      dictionaryFlip: "Balik kartu kamus",
      openDictionary: "Buka kamus",
      textToSignDemo: "Contoh kata HALO dipecah menjadi huruf",
      openTextToSign: "Buka Teks ke Abjad Jari",
    },
    items: [
      {
        id: "translator",
        title: "Pengenal abjad jari",
        body: "Tunjukkan huruf, lihat teksnya muncul. Mendukung satu dan dua tangan.",
      },
      {
        id: "learn",
        title: "Belajar bertahap",
        body: "Jalur belajar dengan latihan kamera, kuis, dan poin harian.",
      },
      {
        id: "dictionary",
        title: "Kamus abjad",
        body: "Lihat bentuk tangan setiap huruf kapan saja.",
      },
      {
        id: "emergency",
        title: "Kartu darurat",
        body: "Frasa penting dalam teks besar. Tanpa kamera, tanpa internet.",
      },
      {
        id: "privacy",
        title: "Privasi dulu",
        body: "Semua diproses di perangkatmu. Tanpa akun.",
      },
      {
        id: "text-to-sign",
        title: "Ketik jadi isyarat",
        body: "Ketik kata dan lihat urutan abjad jarinya, huruf demi huruf.",
        note: "Baru",
      },
    ],
  },
  learnPreview: {
    eyebrow: "Belajar",
    title: "Belajar sedikit setiap hari.",
    body: "Selesaikan satu pelajaran, kumpulkan poin, jaga rangkaian harianmu.",
    cta: { href: "/learn", label: "Mulai belajar" },
    xpValue: 10,
    xpLabel: "Poin latihan pertama",
    assetNote: "Peragaan menyusul",
    pathLabel: "Pratinjau jalur belajar",
    steps: ["Kenali", "Latih", "Kuis"],
    referenceLetters: ["A", "B", "C"],
    letterLinkAria: "Lihat huruf {letter} di kamus",
  },
  privacy: {
    eyebrow: "Privasi",
    title: "Videomu tetap di perangkatmu.",
    body: "Kamera diproses langsung di browser. Tidak ada video yang diunggah atau disimpan. Kamu bisa mematikan kamera kapan saja.",
    link: { href: "/privacy", label: "Baca selengkapnya" },
    nodes: [
      { id: "camera", label: "Kamera" },
      { id: "browser", label: "Browser" },
      { id: "text", label: "Teks" },
    ],
    lockLabel: "Di perangkatmu",
    diagramLabel: "Alur kamera ke browser lalu menjadi teks, tanpa mengirim video",
    arrowLabels: ["Diproses di browser", "Menjadi teks"],
  },
  emergency: {
    eyebrow: "Kartu darurat",
    title: "Siap untuk saat mendesak.",
    body: "Pilih frasa, tampilkan dalam teks besar ke lawan bicaramu. Bisa dibaca keras-keras juga.",
    hint: "Coba balik kartunya.",
    cardLabel: "Kartu Darurat",
    phrase: "Tolong bantu saya.",
    backBadge: "Layar penuh",
    flipToBackLabel: "Balik kartu untuk melihat tampilan layar penuh",
    flipToFrontLabel: "Balik kartu kembali ke sisi depan",
    statusFront: "Sisi depan kartu ditampilkan.",
    statusBack: "Sisi belakang kartu ditampilkan.",
    cta: { href: "/emergency", label: "Buka Kartu Darurat" },
  },
  faq: {
    eyebrow: "Tanya jawab",
    title: "Pertanyaan yang sering muncul.",
    description: "Jawaban singkat dan jujur tentang apa yang bisa dan belum bisa dilakukan.",
    items: [
      {
        question: "Apakah IsyaratKu menerjemahkan semua bahasa isyarat?",
        answer:
          "Belum. IsyaratKu mengenali abjad jari BISINDO. Bahasa isyarat juga punya kata, gerakan, dan ekspresi wajah yang belum dikenali alat ini.",
      },
      {
        question: "Apakah ini pengganti juru bahasa isyarat?",
        answer: "Bukan. Untuk situasi penting, tetap gunakan juru bahasa isyarat.",
      },
      {
        question: "Apakah videoku direkam?",
        answer:
          "Tidak. Kamera diproses di perangkatmu. Tidak ada video yang dikirim atau disimpan.",
      },
      {
        question: "Perlu akun atau unduh aplikasi?",
        answer: "Tidak. Buka saja tautannya.",
      },
      {
        question: "Kenapa hurufnya kadang salah?",
        answer: "Cahaya, latar, dan jarak memengaruhi hasil. Coba tips di halaman Panduan.",
      },
      {
        question: "BISINDO atau SIBI?",
        answer: "IsyaratKu memakai BISINDO.",
      },
      {
        question: "Bisa dipakai di HP?",
        answer: "Bisa. Pakai browser terbaru dan izinkan kamera.",
      },
      {
        question: "Gratis?",
        answer: "Ya.",
      },
    ],
  },
  finalCta: {
    titleLead: "Mulai sekarang.",
    titleEmphasis: "Cukup satu tautan.",
    cta: { href: "/translator", label: "Klik" },
    ctaAriaLabel: "Klik untuk membuka halaman Terjemahkan",
    constellationLabel: "Konstelasi tangan hias di latar",
  },
  footer: {
    navAriaLabel: "Tautan footer",
    linksTitle: "Jelajahi",
    links: [
      { href: "/translator", label: "Terjemahkan" },
      { href: "/learn", label: "Belajar" },
      { href: "/dictionary", label: "Kamus" },
      { href: "/emergency", label: "Darurat" },
      { href: "/text-to-sign", label: "Teks ke Isyarat" },
      { href: "/conversation", label: "Percakapan" },
      { href: "/game", label: "Game Kuis" },
      { href: "/guide", label: "Panduan" },
      { href: "/about", label: "Tentang" },
      { href: "/privacy", label: "Privasi" },
      { href: "/settings", label: "Pengaturan" },
    ],
    note: `${brand} mengenali abjad jari. Alat ini bukan pengganti juru bahasa isyarat.`,
    backToTop: "Kembali ke atas",
    copyrightTemplate: `\u00a9 {year} ${brand}. Dibuat oleh Andre Robert Silitonga.`,
  },
  og: {
    imageAlt: `${brand}: abjad jari BISINDO lewat kamera, langsung di browser`,
    badge: "Abjad jari BISINDO",
    subtitle: "Kenali abjad jari lewat kamera, langsung di browser. Tanpa instalasi.",
    footerNote: "Videomu tetap di perangkatmu.",
  },
};
