import { z } from "zod";

const linkSchema = z.object({
  href: z.string().trim().min(1),
  label: z.string().trim().min(1),
});

const ctaSchema = z.object({
  href: z.string().trim().min(1),
  label: z.string().trim().min(1),
});

const labeledItemSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1),
});

const faqSchema = z.object({
  question: z.string().trim().min(1),
  answer: z.string().trim().min(1),
});

const navLinkEntrySchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1),
  href: z.string().trim().min(1),
});

const navMenuEntrySchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1),
  items: z.array(linkSchema).min(1),
});

const navEntrySchema = z.union([navLinkEntrySchema, navMenuEntrySchema]);

const landingContentSchema = z.object({
  nav: z.object({
    ariaLabel: z.string().trim().min(1),
    entries: z.array(navEntrySchema).min(1),
    cta: ctaSchema,
    menuLabel: z.string().trim().min(1),
    menuTitle: z.string().trim().min(1),
    menuDescription: z.string().trim().min(1),
    mobileAriaLabel: z.string().trim().min(1),
  }),
  hero: z.object({
    eyebrow: z.string().trim().min(1),
    titleLead: z.string().trim().min(1),
    titleEmphasis: z.string().trim().min(1),
    subtitle: z.string().trim().min(1),
    primaryCta: ctaSchema,
    secondaryCta: ctaSchema,
    privacyNote: z.string().trim().min(1),
    scrollHint: z.string().trim().min(1),
    constellationLabel: z.string().trim().min(1),
    constellationMeta: z.string().trim().min(1),
    constellationKicker: z.string().trim().min(1),
    constellationPoses: z
      .array(
        z.object({
          id: z.enum(["open", "pinch", "point"]),
          label: z.string().trim().min(1),
        }),
      )
      .length(3),
  }),
  marquee: z.object({
    screenReaderLabel: z.string().trim().min(1),
    alphabet: z.string().trim().min(1),
  }),
  howItWorks: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    steps: z
      .array(
        z.object({
          number: z.string().trim().min(1),
          title: z.string().trim().min(1),
          body: z.string().trim().min(1),
        }),
      )
      .min(1),
    visual: z.object({
      ariaLabel: z.string().trim().min(1),
      cameraLabel: z.string().trim().min(1),
      constellationLabel: z.string().trim().min(1),
      resultLabel: z.string().trim().min(1),
      resultWord: z.string().trim().min(1),
      resultLetter: z.string().trim().length(1),
      resultActiveIndex: z.number().int().nonnegative(),
      stepLabel: z.string().trim().min(1),
    }),
  }),
  features: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    comingSoonLabel: z.string().trim().min(1),
    labels: z.object({
      translatorDemo: z.string().trim().min(1),
      dictionaryFront: z.string().trim().min(1),
      dictionaryBack: z.string().trim().min(1),
      dictionaryFlip: z.string().trim().min(1),
      openDictionary: z.string().trim().min(1),
      textToSignDemo: z.string().trim().min(1),
      openTextToSign: z.string().trim().min(1),
    }),
    items: z
      .array(
        z.object({
          id: z.enum(["translator", "learn", "dictionary", "emergency", "privacy", "text-to-sign"]),
          title: z.string().trim().min(1),
          body: z.string().trim().min(1),
          note: z.string().trim().optional(),
        }),
      )
      .min(1),
  }),
  learnPreview: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    body: z.string().trim().min(1),
    cta: ctaSchema,
    xpValue: z.number().int().nonnegative(),
    xpLabel: z.string().trim().min(1),
    assetNote: z.string().trim().min(1),
    pathLabel: z.string().trim().min(1),
    steps: z.array(z.string().trim().min(1)).min(1),
    referenceLetters: z.array(z.string().trim().min(1)).min(1),
    letterLinkAria: z.string().trim().min(1),
  }),
  privacy: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    body: z.string().trim().min(1),
    link: linkSchema,
    nodes: z.array(labeledItemSchema).min(3),
    lockLabel: z.string().trim().min(1),
    diagramLabel: z.string().trim().min(1),
    arrowLabels: z.array(z.string().trim().min(1)).min(2),
  }),
  emergency: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    body: z.string().trim().min(1),
    hint: z.string().trim().min(1),
    cardLabel: z.string().trim().min(1),
    phrase: z.string().trim().min(1),
    backBadge: z.string().trim().min(1),
    flipToBackLabel: z.string().trim().min(1),
    flipToFrontLabel: z.string().trim().min(1),
    statusFront: z.string().trim().min(1),
    statusBack: z.string().trim().min(1),
    cta: ctaSchema,
  }),
  faq: z.object({
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    items: z.array(faqSchema).min(1),
  }),
  finalCta: z.object({
    titleLead: z.string().trim().min(1),
    titleEmphasis: z.string().trim().min(1),
    cta: ctaSchema,
    ctaAriaLabel: z.string().trim().min(1),
    constellationLabel: z.string().trim().min(1),
  }),
  footer: z.object({
    navAriaLabel: z.string().trim().min(1),
    linksTitle: z.string().trim().min(1),
    links: z.array(linkSchema).min(1),
    note: z.string().trim().min(1),
    backToTop: z.string().trim().min(1),
    copyrightTemplate: z.string().trim().min(1),
  }),
  og: z.object({
    imageAlt: z.string().trim().min(1),
    badge: z.string().trim().min(1),
    subtitle: z.string().trim().min(1),
    footerNote: z.string().trim().min(1),
  }),
});

export type LandingContent = z.infer<typeof landingContentSchema>;

export { landingContentSchema };
