import { z } from "zod";

import {
  createInitialProgress,
  type BadgeId,
  type LearnProgress,
} from "@/features/learn/domain/types";

const badgeIds = [
  "langkah-pertama",
  "tiga-hari",
  "seminggu-penuh",
  "unit-tuntas",
  "abjad-lengkap",
  "pengeja-kata",
] as const satisfies readonly BadgeId[];

const dateKeyPattern = /^\d{4}-\d{2}-\d{2}$/;

export const learnProgressSchema = z
  .object({
    xp: z.number().int().min(0),
    streak: z.object({
      current: z.number().int().min(0),
      best: z.number().int().min(0),
      lastActiveDate: z.string().regex(dateKeyPattern).nullable(),
    }),
    completedLessonIds: z.array(z.string().trim().min(1)),
    learnedLetters: z.array(z.string().regex(/^[a-z]$/)).default([]),
    completedUnitIds: z.array(z.number().int().min(1).max(8)),
    badges: z.array(z.enum(badgeIds)),
  })
  .superRefine((progress, context) => {
    if (new Set(progress.completedLessonIds).size !== progress.completedLessonIds.length) {
      context.addIssue({
        code: "custom",
        message: "Pelajaran selesai duplikat",
        path: ["completedLessonIds"],
      });
    }
    if (new Set(progress.learnedLetters).size !== progress.learnedLetters.length) {
      context.addIssue({
        code: "custom",
        message: "Huruf dipelajari duplikat",
        path: ["learnedLetters"],
      });
    }
    if (new Set(progress.completedUnitIds).size !== progress.completedUnitIds.length) {
      context.addIssue({
        code: "custom",
        message: "Unit selesai duplikat",
        path: ["completedUnitIds"],
      });
    }
    if (new Set(progress.badges).size !== progress.badges.length) {
      context.addIssue({
        code: "custom",
        message: "Lencana duplikat",
        path: ["badges"],
      });
    }
  });

export function parseLearnProgress(value: unknown): LearnProgress {
  const parsed = learnProgressSchema.safeParse(value);
  if (!parsed.success) {
    return createInitialProgress();
  }
  return parsed.data;
}
