import { z } from "zod";

const copyLine = z.string().trim().min(1);

export const settingsContentSchema = z.object({
  page: z.object({
    metaTitle: copyLine,
    metaDescription: copyLine,
    eyebrow: copyLine,
    title: copyLine,
    subtitle: copyLine,
    loading: copyLine,
    savedStatus: copyLine,
    privacyNote: copyLine,
  }),
  sections: z.object({
    appearanceTitle: copyLine,
    translatorTitle: copyLine,
    dataTitle: copyLine,
  }),
  theme: z.object({
    label: copyLine,
    light: copyLine,
    dark: copyLine,
    system: copyLine,
    hint: copyLine,
  }),
  reduceMotion: z.object({
    label: copyLine,
    help: copyLine,
  }),
  sound: z.object({
    label: copyLine,
    help: copyLine,
  }),
  textSize: z.object({
    label: copyLine,
    options: z.object({
      normal: copyLine,
      besar: copyLine,
      "sangat-besar": copyLine,
    }),
  }),
  sensitivity: z.object({
    label: copyLine,
    help: copyLine,
    options: z.object({
      rendah: copyLine,
      sedang: copyLine,
      tinggi: copyLine,
    }),
  }),
  camera: z.object({
    label: copyLine,
    defaultDevice: copyLine,
    fallback: copyLine,
    unavailable: copyLine,
  }),
  mirror: z.object({
    label: copyLine,
    help: copyLine,
  }),
  autoSpace: z.object({
    label: copyLine,
    help: copyLine,
  }),
  data: z.object({
    description: copyLine,
    deleteLabel: copyLine,
    confirmText: copyLine,
    confirmDelete: copyLine,
    cancel: copyLine,
    deletedStatus: copyLine,
  }),
});

export type SettingsContent = z.infer<typeof settingsContentSchema>;
