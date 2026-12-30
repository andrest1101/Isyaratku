import { z } from "zod";

const copyLine = z.string().trim().min(1);

export const aboutContentSchema = z.object({
  metaTitle: copyLine,
  metaDescription: copyLine,
  eyebrow: copyLine,
  title: copyLine,
  paragraphs: z.array(copyLine).min(1),
  limitationsTitle: copyLine,
  limitations: z.array(copyLine).min(1),
  technicalTitle: copyLine,
  technicalText: copyLine,
  technicalPending: copyLine,
  creatorTitle: copyLine,
  creatorName: copyLine,
  creatorText: copyLine,
  ethicsTitle: copyLine,
  ethicsText: copyLine,
});

export const privacyContentSchema = z.object({
  metaTitle: copyLine,
  metaDescription: copyLine,
  eyebrow: copyLine,
  title: copyLine,
  lead: copyLine,
  points: z.array(copyLine).min(1),
  settingsCta: z.object({
    href: z.string().trim().startsWith("/"),
    label: copyLine,
  }),
  contactNote: copyLine,
});

export type AboutContent = z.infer<typeof aboutContentSchema>;
export type PrivacyContent = z.infer<typeof privacyContentSchema>;
