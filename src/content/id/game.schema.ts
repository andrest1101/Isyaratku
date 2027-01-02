import { z } from "zod";

const copyLine = z.string().trim().min(1);
const copyLines = z.array(copyLine).min(1);

export const gameContentSchema = z.object({
  page: z.object({
    metaTitle: copyLine,
    metaDescription: copyLine,
    eyebrow: copyLine,
    title: copyLine,
    subtitle: copyLine,
  }),
  modes: z.object({
    activeTitle: copyLine,
    activeText: copyLine,
    pendingTitle: copyLine,
    pendingText: copyLine,
    pendingBadge: copyLine,
  }),
  start: z.object({
    title: copyLine,
    body: copyLine,
    action: copyLine,
    rulesLabel: copyLine,
    rules: copyLines,
    unavailable: copyLine,
  }),
  question: z.object({
    count: copyLine,
    prompt: copyLine,
    imageAlt: copyLine,
    optionAria: copyLine,
    scoreLabel: copyLine,
    correctLabel: copyLine,
    wrongLabel: copyLine,
    progressLabel: copyLine,
    progressItem: copyLine,
    currentLabel: copyLine,
    unansweredLabel: copyLine,
  }),
  feedback: z.object({
    correct: copyLines,
    incorrect: copyLines,
    correctAnswer: copyLine,
    next: copyLine,
    finish: copyLine,
  }),
  result: z.object({
    title: copyLine,
    scoreLabel: copyLine,
    scoreValue: copyLine,
    correctLabel: copyLine,
    messageHigh: copyLine,
    messageMid: copyLine,
    messageLow: copyLine,
    replay: copyLine,
    learn: copyLine,
    dictionary: copyLine,
  }),
});

export type GameContent = z.infer<typeof gameContentSchema>;
