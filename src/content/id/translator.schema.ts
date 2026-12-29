import { z } from "zod";

const copyLine = z.string().trim().min(1);

const translatorContentSchema = z.object({
  page: z.object({
    eyebrow: copyLine,
    title: copyLine,
    note: copyLine,
    privacy: copyLine,
  }),
  model: z.object({
    loadingLabel: copyLine,
    unavailableTitle: copyLine,
    unavailableText: copyLine,
    errorTitle: copyLine,
    errorText: copyLine,
    retry: copyLine,
    readyLabel: copyLine,
  }),
  actions: z.object({
    space: copyLine,
    backspace: copyLine,
    clear: copyLine,
    copy: copyLine,
    copyDone: copyLine,
    read: copyLine,
    fullscreen: copyLine,
    exitFullscreen: copyLine,
  }),
  result: z.object({
    title: copyLine,
    empty: copyLine,
    ariaLabel: copyLine,
    announcedLetter: copyLine,
    announcedSpace: copyLine,
  }),
  confidence: z.object({
    title: copyLine,
    labels: z.object({
      tinggi: copyLine,
      sedang: copyLine,
      rendah: copyLine,
    }),
    idle: copyLine,
    neutral: copyLine,
    help: copyLine,
  }),
  settings: z.object({
    title: copyLine,
    sensitivityLabel: copyLine,
    sensitivity: z.object({
      rendah: copyLine,
      sedang: copyLine,
      tinggi: copyLine,
    }),
    sensitivityHelp: copyLine,
    tipsTitle: copyLine,
    showTips: copyLine,
    hideTips: copyLine,
  }),
  shortcuts: z.object({
    title: copyLine,
    show: copyLine,
    hide: copyLine,
    items: z
      .array(
        z.object({
          keys: z.array(copyLine).min(1),
          description: copyLine,
        }),
      )
      .min(4),
  }),
  tts: z.object({
    unsupported: copyLine,
  }),
  copy: z.object({
    failed: copyLine,
  }),
  prediction: z.object({
    error: copyLine,
  }),
});

export type TranslatorContent = z.infer<typeof translatorContentSchema>;

export { translatorContentSchema };
