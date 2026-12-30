import { z } from "zod";

const copyLine = z.string().trim().min(1);

export const guideContentSchema = z.object({
  metaTitle: copyLine,
  metaDescription: copyLine,
  eyebrow: copyLine,
  title: copyLine,
  subtitle: copyLine,
  tips: z
    .array(
      z.object({
        title: copyLine,
        text: copyLine,
      }),
    )
    .min(1),
  reminderTitle: copyLine,
  reminderText: copyLine,
  cta: z.object({
    href: z.string().trim().startsWith("/"),
    label: copyLine,
  }),
});

export type GuideContent = z.infer<typeof guideContentSchema>;
