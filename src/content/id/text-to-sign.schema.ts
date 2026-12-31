import { z } from "zod";

import { textToSignSpeedIds } from "@/config/text-to-sign.config";

const copyLine = z.string().trim().min(1);

const speedOptionSchema = z.object({
  lambat: copyLine,
  sedang: copyLine,
  cepat: copyLine,
});

export const textToSignContentSchema = z.object({
  page: z.object({
    metaTitle: copyLine,
    metaDescription: copyLine,
    eyebrow: copyLine,
    title: copyLine,
    subtitle: copyLine,
  }),
  input: z.object({
    label: copyLine,
    placeholder: copyLine,
    hint: copyLine,
    countLabel: copyLine,
    truncated: copyLine,
  }),
  actions: z.object({
    play: copyLine,
    pause: copyLine,
    replay: copyLine,
    clear: copyLine,
  }),
  speed: z.object({
    label: copyLine,
    options: speedOptionSchema,
  }),
  stage: z.object({
    frameLabel: copyLine,
    emptyTitle: copyLine,
    emptyText: copyLine,
    currentLabel: copyLine,
    activeLabel: copyLine,
    announced: copyLine,
    missingAsset: copyLine,
    done: copyLine,
    imageLabel: copyLine,
  }),
  sequence: z.object({
    label: copyLine,
    letterAria: copyLine,
  }),
});

export type TextToSignContent = z.infer<typeof textToSignContentSchema>;

export { textToSignSpeedIds };
