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

export { siteContentSchema };
