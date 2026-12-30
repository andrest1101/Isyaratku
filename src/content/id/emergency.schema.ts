import { z } from "zod";

const copyLine = z.string().trim().min(1);

export const emergencyPhraseSchema = z.object({
  id: z.string().trim().min(1),
  text: copyLine,
});

export const emergencyContentSchema = z.object({
  page: z.object({
    metaTitle: copyLine,
    metaDescription: copyLine,
    eyebrow: copyLine,
    title: copyLine,
    subtitle: copyLine,
    note: copyLine,
    numberLabel: copyLine,
    numberValue: copyLine,
    numberNote: copyLine,
  }),
  sections: z.object({
    defaultTitle: copyLine,
    customTitle: copyLine,
    customEmpty: copyLine,
  }),
  actions: z.object({
    openFullscreen: copyLine,
    read: copyLine,
    stopRead: copyLine,
    flip: copyLine,
    unflip: copyLine,
    close: copyLine,
    add: copyLine,
    delete: copyLine,
    save: copyLine,
    cancel: copyLine,
    deleteCustom: copyLine,
  }),
  custom: z.object({
    formTitle: copyLine,
    inputLabel: copyLine,
    placeholder: copyLine,
    maxLengthNote: copyLine,
    tooLong: copyLine,
    empty: copyLine,
    savedStatus: copyLine,
    deletedStatus: copyLine,
    limitReached: copyLine,
  }),
  reader: z.object({
    title: copyLine,
    hint: copyLine,
    flippedHint: copyLine,
    unsupported: copyLine,
    speakingStatus: copyLine,
  }),
  phrases: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        text: copyLine,
      }),
    )
    .min(1),
});

export type EmergencyPhrase = z.infer<typeof emergencyPhraseSchema>;
export type EmergencyContent = z.infer<typeof emergencyContentSchema>;
