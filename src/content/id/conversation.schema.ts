import { z } from "zod";

const copyLine = z.string().trim().min(1);

export const conversationContentSchema = z.object({
  page: z.object({
    metaTitle: copyLine,
    metaDescription: copyLine,
    eyebrow: copyLine,
    title: copyLine,
    subtitle: copyLine,
  }),
  deaf: z.object({
    title: copyLine,
    empty: copyLine,
    fingerspellLabel: copyLine,
    modelTitle: copyLine,
    modelText: copyLine,
    transcriptTitle: copyLine,
    transcriptEmpty: copyLine,
  }),
  hearing: z.object({
    title: copyLine,
    transcriptTitle: copyLine,
    transcriptEmpty: copyLine,
    inputLabel: copyLine,
    placeholder: copyLine,
    hint: copyLine,
  }),
  actions: z.object({
    send: copyLine,
    read: copyLine,
    readAria: copyLine,
    stopRead: copyLine,
    clear: copyLine,
  }),
  status: z.object({
    sent: copyLine,
    cleared: copyLine,
    speaking: copyLine,
    emptyError: copyLine,
    tooLongError: copyLine,
    countLabel: copyLine,
  }),
  note: copyLine,
  ttsUnsupported: copyLine,
});

export type ConversationContent = z.infer<typeof conversationContentSchema>;
