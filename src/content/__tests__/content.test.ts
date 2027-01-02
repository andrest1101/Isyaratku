import { describe, expect, it } from "vitest";

import { commonContent } from "@/content/id/common";
import { commonContentSchema } from "@/content/id/common.schema";
import { designContent } from "@/content/id/design";
import { landingContent } from "@/content/id/landing";
import { landingContentSchema } from "@/content/id/landing.schema";
import { siteContent } from "@/content/id/site";
import { siteContentSchema } from "@/content/id/site.schema";
import { cameraContent } from "@/content/id/camera";
import { cameraContentSchema } from "@/content/id/camera.schema";
import { translatorContent } from "@/content/id/translator";
import { translatorContentSchema } from "@/content/id/translator.schema";

const requiredTokens = [
  "--bg",
  "--surface",
  "--surface-2",
  "--border",
  "--fg",
  "--fg-muted",
  "--ink",
  "--ink-deep",
  "--ink-soft",
  "--signal",
  "--on-signal",
  "--signal-text",
  "--success",
  "--danger",
  "--link",
  "--on-ink",
];

describe("design system content", () => {
  it("covers every color token from the design spec", () => {
    const tokens = designContent.tokens.colors.map((item) => item.token);

    expect(tokens).toEqual(expect.arrayContaining(requiredTokens));
    expect(tokens).toHaveLength(requiredTokens.length);
  });

  it("shows all four reveal variants and three card modes", () => {
    expect(designContent.motion.revealItems.map((item) => item.variant)).toEqual([
      "rise",
      "mask",
      "scale",
      "draw",
    ]);
    expect(designContent.components.cards.map((item) => item.mode)).toEqual([
      "tilt",
      "spotlight",
      "static",
    ]);
  });

  it("keeps the A-Z marquee alphabet complete and unique", () => {
    const letters = Array.from(designContent.motion.alphabet);

    expect(letters).toHaveLength(26);
    expect(new Set(letters).size).toBe(26);
  });

  it("avoids forbidden claims and patronizing terms in showcase copy", () => {
    const copy = JSON.stringify({ commonContent, designContent });
    const forbiddenPattern =
      /menerjemahkan bahasa isyarat|menggantikan juru bahasa isyarat|akurasi 100%|solusi untuk tuli|penderita|\bSIBI\b/i;

    expect(copy).not.toMatch(forbiddenPattern);
    expect(copy).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});

describe("landing content", () => {
  it("validates site, common, and landing content with their Zod schemas", () => {
    expect(() => siteContentSchema.parse(siteContent)).not.toThrow();
    expect(() => commonContentSchema.parse(commonContent)).not.toThrow();
    expect(() => landingContentSchema.parse(landingContent)).not.toThrow();
  });

  it("keeps the A-Z alphabet complete and the marquee label intact", () => {
    const letters = Array.from(landingContent.marquee.alphabet);

    expect(letters).toHaveLength(26);
    expect(new Set(letters).size).toBe(26);
    expect(letters.join("")).toBe("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    expect(landingContent.marquee.screenReaderLabel).toBe("Abjad A sampai Z");
  });

  it("has three how-it-works steps and six unique bento features", () => {
    expect(landingContent.howItWorks.steps.map((step) => step.number)).toEqual(["01", "02", "03"]);
    expect(landingContent.finalCta.cta).toEqual({ href: "/translator", label: "Klik" });
    expect(landingContent.finalCta.ctaAriaLabel).toBe("Klik untuk membuka halaman Terjemahkan");
    expect(landingContent.features.items).toHaveLength(6);
    expect(new Set(landingContent.features.items.map((item) => item.id)).size).toBe(6);
    expect(landingContent.features.items.find((item) => item.id === "text-to-sign")?.note).toBe(
      "Baru",
    );
    expect(landingContent.footer.links.map((link) => link.href)).toEqual(
      expect.arrayContaining(["/text-to-sign", "/conversation", "/game"]),
    );
  });

  it("keeps all FAQ entries answerable and names BISINDO, not SIBI, as the system", () => {
    expect(landingContent.faq.items).toHaveLength(8);
    const comparisonQuestion = landingContent.faq.items.find(
      (item) => item.question === "BISINDO atau SIBI?",
    );
    expect(comparisonQuestion?.answer).toBe("IsyaratKu memakai BISINDO.");

    const copyWithoutComparison = JSON.stringify({
      ...landingContent,
      faq: {
        ...landingContent.faq,
        items: landingContent.faq.items.filter((item) => item !== comparisonQuestion),
      },
    });
    expect(copyWithoutComparison).not.toMatch(/\bSIBI\b/i);
  });

  it("avoids forbidden claims, placeholders, and emojis in landing copy", () => {
    const copy = JSON.stringify(landingContent);
    const forbiddenPattern =
      /menggantikan juru bahasa isyarat|akurasi 100%|solusi untuk tuli|penderita|\[PEMILIK\]|\[DOMAIN|_\(sesuaikan/i;

    expect(copy).not.toMatch(forbiddenPattern);
    // Simbol hak cipta (©) bukan emoji; abaikan sebelum memeriksa pictograph.
    expect(copy.replaceAll("©", "")).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(landingContent.footer.copyrightTemplate).toContain("{year}");
    expect(landingContent.footer.copyrightTemplate).toContain("IsyaratKu");
    expect(landingContent.hero.subtitle).toContain("IsyaratKu");
  });

  it("only points to internal routes and keeps every href rooted", () => {
    const navHrefs = landingContent.nav.entries.flatMap((entry) =>
      "items" in entry ? entry.items.map((item) => item.href) : [entry.href],
    );
    const hrefs = [
      ...navHrefs,
      landingContent.nav.cta.href,
      landingContent.hero.primaryCta.href,
      landingContent.hero.secondaryCta.href,
      landingContent.learnPreview.cta.href,
      landingContent.privacy.link.href,
      landingContent.emergency.cta.href,
      landingContent.finalCta.cta.href,
      ...landingContent.footer.links.map((link) => link.href),
    ];

    expect(hrefs.every((href) => href.startsWith("/"))).toBe(true);
  });
});

describe("translator and camera content", () => {
  it("validates translator and camera content with their Zod schemas", () => {
    expect(() => translatorContentSchema.parse(translatorContent)).not.toThrow();
    expect(() => cameraContentSchema.parse(cameraContent)).not.toThrow();
  });

  it("uses the required Indonesian copy from CONTENT.md section D", () => {
    expect(translatorContent.page.title).toBe("Pengenal Abjad Jari");
    expect(translatorContent.page.note).toBe(
      "IsyaratKu mengenali abjad jari. Alat ini bukan pengganti juru bahasa isyarat.",
    );
    expect(translatorContent.actions).toMatchObject({
      space: "Spasi",
      backspace: "Hapus",
      clear: "Bersihkan",
      copy: "Salin",
      copyDone: "Tersalin",
      read: "Baca",
      fullscreen: "Layar penuh",
    });
    expect(translatorContent.result.empty).toBe("Hurufnya akan muncul di sini.");
    expect(translatorContent.result.announcedLetter).toBe("Huruf {letter} ditambahkan.");
    expect(translatorContent.confidence.labels).toEqual({
      tinggi: "Yakin",
      sedang: "Ragu",
      rendah: "Tidak yakin",
    });
    expect(translatorContent.settings.sensitivityHelp).toBe(
      "Rendah: lebih sedikit salah, lebih lambat. Tinggi: lebih cepat, lebih mudah salah.",
    );
    expect(translatorContent.tts.unsupported).toBe(
      "Perangkatmu belum mendukung suara. Kamu tetap bisa membaca teksnya di layar.",
    );
    expect(cameraContent.states["memuat-model"].text).toBe(
      "Memuat model {percent}%. Hanya sekali, lalu tersimpan.",
    );
  });

  it("avoids forbidden claims, placeholders, and emojis in translator copy", () => {
    const copy = JSON.stringify({ translatorContent, cameraContent });
    const forbiddenPattern =
      /menerjemahkan bahasa isyarat|menggantikan juru bahasa isyarat|akurasi 100%|solusi untuk tuli|penderita|\bSIBI\b|\[PEMILIK\]|\[DOMAIN|_\(sesuaikan/i;

    expect(copy).not.toMatch(forbiddenPattern);
    expect(copy).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it("keeps the translator shortcuts help complete", () => {
    const keys = translatorContent.shortcuts.items.flatMap((item) => item.keys);
    expect(keys).toEqual(["Spasi", "Backspace", "Esc", "C"]);
  });
});

describe("learn, dictionary, emergency, settings, and static page content", () => {
  it("validates all Batch 6-8 content with their Zod schemas", async () => {
    const [learn, letters, dictionary, emergency, settings, guide, aboutSchema, about, privacy] =
      await Promise.all([
        import("@/content/id/learn"),
        import("@/content/id/letters"),
        import("@/content/id/dictionary"),
        import("@/content/id/emergency"),
        import("@/content/id/settings"),
        import("@/content/id/guide"),
        import("@/content/id/about.schema"),
        import("@/content/id/about"),
        import("@/content/id/privacy"),
      ]);
    const [
      learnSchema,
      lettersSchema,
      dictionarySchema,
      emergencySchema,
      settingsSchema,
      guideSchema,
    ] = await Promise.all([
      import("@/content/id/learn.schema"),
      import("@/content/id/letters.schema"),
      import("@/content/id/dictionary.schema"),
      import("@/content/id/emergency.schema"),
      import("@/content/id/settings.schema"),
      import("@/content/id/guide.schema"),
    ]);

    expect(() => learnSchema.learnContentSchema.parse(learn.learnContent)).not.toThrow();
    expect(() => lettersSchema.lettersContentSchema.parse(letters.lettersContent)).not.toThrow();
    expect(() =>
      dictionarySchema.dictionaryContentSchema.parse(dictionary.dictionaryContent),
    ).not.toThrow();
    expect(() =>
      emergencySchema.emergencyContentSchema.parse(emergency.emergencyContent),
    ).not.toThrow();
    expect(() =>
      settingsSchema.settingsContentSchema.parse(settings.settingsContent),
    ).not.toThrow();
    expect(() => guideSchema.guideContentSchema.parse(guide.guideContent)).not.toThrow();
    expect(() => aboutSchema.aboutContentSchema.parse(about.aboutContent)).not.toThrow();
    expect(() => aboutSchema.privacyContentSchema.parse(privacy.privacyContent)).not.toThrow();
  });

  it("has 26 ready letters A-Z with valid generic descriptions", async () => {
    const { lettersContent } = await import("@/content/id/letters");
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const ready = lettersContent.filter((entry) => entry.status === "ready");
    expect(ready).toHaveLength(26);

    for (const [index, entry] of lettersContent.entries()) {
      expect(entry.letter).toBe(alphabet[index]);
      expect(entry.slug).toBe(entry.letter.toLowerCase());
      expect(entry.reviewedBy).toBeTruthy();
      expect(entry.description).toBe(`Peragaan huruf ${entry.letter} dalam abjad jari BISINDO.`);
      expect(entry.imageSrc).toBe(`/signs/bisindo/letters/${entry.slug}.webp`);
      expect(entry.dynamic).toBe(entry.letter === "J" || entry.letter === "Z");
    }
  });

  it("keeps emergency phrases honest and the national number as text only", async () => {
    const { emergencyContent } = await import("@/content/id/emergency");
    expect(emergencyContent.phrases).toHaveLength(10);
    expect(new Set(emergencyContent.phrases.map((phrase) => phrase.id)).size).toBe(10);
    expect(emergencyContent.page.numberValue).toBe("112");
    expect(emergencyContent.page.numberNote).toContain("tidak tersedia");
  });

  it("avoids forbidden claims, placeholders, and emojis in Batch 6-8 copy", async () => {
    const modules = await Promise.all([
      import("@/content/id/learn"),
      import("@/content/id/letters"),
      import("@/content/id/dictionary"),
      import("@/content/id/emergency"),
      import("@/content/id/settings"),
      import("@/content/id/guide"),
      import("@/content/id/about"),
      import("@/content/id/privacy"),
    ]);
    const copy = JSON.stringify(modules);
    const forbiddenPattern =
      /menerjemahkan bahasa isyarat|menggantikan juru bahasa isyarat|akurasi 100%|solusi untuk tuli|penderita|\bSIBI\b|\[PEMILIK\]|\[DOMAIN|_\(sesuaikan/i;

    expect(copy).not.toMatch(forbiddenPattern);
    expect(copy).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});

describe("Batch 9-10 content", () => {
  it("validates text-to-sign, conversation, and game content with Zod", async () => {
    const [textToSign, textToSignSchema, conversation, conversationSchema, game, gameSchema] =
      await Promise.all([
        import("@/content/id/text-to-sign"),
        import("@/content/id/text-to-sign.schema"),
        import("@/content/id/conversation"),
        import("@/content/id/conversation.schema"),
        import("@/content/id/game"),
        import("@/content/id/game.schema"),
      ]);

    expect(() =>
      textToSignSchema.textToSignContentSchema.parse(textToSign.textToSignContent),
    ).not.toThrow();
    expect(() =>
      conversationSchema.conversationContentSchema.parse(conversation.conversationContent),
    ).not.toThrow();
    expect(() => gameSchema.gameContentSchema.parse(game.gameContent)).not.toThrow();
  });

  it("keeps P1 copy honest and free of forbidden claims and emojis", async () => {
    const modules = await Promise.all([
      import("@/content/id/text-to-sign"),
      import("@/content/id/conversation"),
      import("@/content/id/game"),
    ]);
    const copy = JSON.stringify(modules);
    const forbiddenPattern =
      /menerjemahkan bahasa isyarat|menggantikan juru bahasa isyarat|akurasi 100%|solusi untuk tuli|penderita|\bSIBI\b|\[PEMILIK\]|\[DOMAIN|_\(sesuaikan/i;

    expect(copy).not.toMatch(forbiddenPattern);
    expect(copy).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
