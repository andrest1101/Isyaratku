import { z } from "zod";

const siteContentSchema = z.object({
  name: z.string().trim().min(1),
  tagline: z.string().trim().min(1),
  description: z.string().trim().min(1).max(160),
  url: z.string().trim().min(1),
  locale: z.string().trim().min(1),
  home: z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1).max(160),
  }),
});

export type SiteContent = z.infer<typeof siteContentSchema>;

export const siteContent: SiteContent = siteContentSchema.parse({
  name: "IsyaratKu",
  tagline: "Jembatan Komunikasi Tanpa Suara.",
  description:
    "IsyaratKu membantu kamu mengenali abjad jari BISINDO lewat kamera, langsung di browser. Belajar bahasa isyarat dasar tanpa instalasi.",
  url: "https://[DOMAIN-FINAL]",
  locale: "id_ID",
  home: {
    title: "IsyaratKu: Jembatan Komunikasi Tanpa Suara",
    description:
      "Kenali abjad jari BISINDO lewat kamera dan belajar bahasa isyarat dasar. Langsung di browser, videomu tetap di perangkatmu.",
  },
});
