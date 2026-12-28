import { z } from "zod";

const commonContentSchema = z.object({
  close: z.string().trim().min(1),
  skipToContent: z.string().trim().min(1),
  theme: z.object({
    label: z.string().trim().min(1),
    light: z.string().trim().min(1),
    dark: z.string().trim().min(1),
    system: z.string().trim().min(1),
    changeHint: z.string().trim().min(1),
  }),
});

export type CommonContent = z.infer<typeof commonContentSchema>;

export const commonContent: CommonContent = commonContentSchema.parse({
  close: "Tutup",
  skipToContent: "Lewati ke konten utama",
  theme: {
    label: "Tema",
    light: "Terang",
    dark: "Gelap",
    system: "Ikuti perangkat",
    changeHint: "Klik untuk mengganti tema",
  },
});
