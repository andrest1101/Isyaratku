"use client";

import { ArrowRight, Award, Check, Flame, Sparkles, Star, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { LetterTile } from "@/components/ui/letter-tile";
import { learnContent } from "@/content/id/learn";
import { ALPHABET_UNIT_IDS, getNextAvailableLesson } from "@/features/learn/domain/progress";
import type {
  LearnProgress,
  LessonCompletionOutcome,
  PracticeOutcome,
} from "@/features/learn/domain/types";
import { useSettingsStore } from "@/features/settings/data/settings-store";
import { triggerSuccessFeedback } from "@/lib/feedback/feedback";
import { formatCopy } from "@/lib/format";

export interface LessonCompleteProps {
  unitId: number;
  outcome: LessonCompletionOutcome;
  practiceOutcome: PracticeOutcome;
  progress: LearnProgress;
}

export function LessonComplete({
  unitId,
  outcome,
  practiceOutcome,
  progress,
}: LessonCompleteProps) {
  const copy = learnContent.lesson.complete;
  const celebratedRef = useRef(false);
  const nextLesson = outcome.firstCompletion ? getNextAvailableLesson(progress) : null;

  useEffect(() => {
    if (celebratedRef.current || !outcome.firstCompletion) {
      return;
    }
    celebratedRef.current = true;
    triggerSuccessFeedback({ sound: useSettingsStore.getState().settings.sound });
  }, [outcome.firstCompletion]);

  const isFinalAlphabetUnit = unitId === ALPHABET_UNIT_IDS[ALPHABET_UNIT_IDS.length - 1];
  const levelLabel = learnContent.levels[outcome.levelAfter];
  const nextLetter = nextLesson ? nextLesson.lessonId.toUpperCase() : null;

  return (
    <section
      aria-labelledby="lesson-complete-title"
      className="mx-auto max-w-2xl rounded-panel border-2 border-ink bg-surface p-6 text-center shadow-hard md:p-8"
    >
      <span
        aria-hidden="true"
        className="mx-auto flex size-16 items-center justify-center rounded-full border-2 border-ink bg-signal text-on-signal shadow-hard"
      >
        <Check className="size-8" strokeWidth={2.5} />
      </span>

      <h2
        id="lesson-complete-title"
        className="mt-5 font-display text-3xl font-extrabold tracking-tight text-fg md:text-4xl"
      >
        {outcome.firstCompletion
          ? formatCopy(copy.title, { xp: outcome.awardedXp })
          : copy.replayTitle}
      </h2>

      {!outcome.firstCompletion ? (
        <p className="mt-3 text-sm text-fg-muted">{copy.replayNote}</p>
      ) : null}

      {outcome.levelAfter !== outcome.levelBefore ? (
        <p className="mx-auto mt-5 inline-flex items-center gap-2 rounded-pill border border-ink bg-signal px-4 py-2 text-sm font-semibold text-on-signal">
          <TrendingUp aria-hidden="true" className="size-4" />
          {formatCopy(copy.levelUp, { level: levelLabel })}
        </p>
      ) : null}

      {outcome.firstCompletion ? (
        <div className="mt-6 grid gap-3 text-left">
          <div className="rounded-card border border-border bg-surface-2 p-5">
            <h3 className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
              {copy.xpTitle}
            </h3>
            <ul className="mt-3 grid gap-2 text-sm text-fg">
              {outcome.practiceXp > 0 ? (
                <li className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <Star aria-hidden="true" className="size-4 text-signal-text" />
                    {formatCopy(copy.xpPractice, { xp: outcome.practiceXp })}
                  </span>
                </li>
              ) : null}
              {outcome.quizXp > 0 ? (
                <li className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <Sparkles aria-hidden="true" className="size-4 text-signal-text" />
                    {formatCopy(copy.xpQuiz, { xp: outcome.quizXp })}
                  </span>
                </li>
              ) : null}
              {outcome.unitBonusXp > 0 ? (
                <li className="flex items-center justify-between gap-3 font-semibold">
                  <span className="flex items-center gap-2">
                    <Award aria-hidden="true" className="size-4 text-success" />
                    {formatCopy(copy.xpUnit, { xp: outcome.unitBonusXp })}
                  </span>
                </li>
              ) : null}
              <li className="mt-1 flex items-center justify-between gap-3 border-t border-border pt-2 font-display text-lg font-bold">
                <span>{copy.xpTitle}</span>
                <span>{formatCopy(copy.xpTotal, { xp: outcome.awardedXp })}</span>
              </li>
            </ul>
            {practiceOutcome === "skipped" ? (
              <p className="mt-3 text-xs leading-relaxed text-fg-muted">
                {copy.skippedPracticeNote}
              </p>
            ) : null}
          </div>

          {outcome.unitCompleted ? (
            <p className="flex items-start gap-3 rounded-card border border-success/60 bg-success/15 p-4 text-sm font-medium text-fg">
              <Award aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
              <span>{isFinalAlphabetUnit ? copy.unitCompleteFinal : copy.unitComplete}</span>
            </p>
          ) : null}

          {outcome.newBadges.length > 0 ? (
            <ul className="grid gap-2">
              {outcome.newBadges.map((badgeId) => (
                <li
                  key={badgeId}
                  className="flex items-center gap-3 rounded-card border border-signal/60 bg-signal/10 px-4 py-3 text-sm font-semibold text-fg"
                >
                  <Award aria-hidden="true" className="size-5 shrink-0 text-signal-text" />
                  {formatCopy(copy.newBadge, { name: learnContent.badges[badgeId].name })}
                </li>
              ))}
            </ul>
          ) : null}

          <p className="flex items-center justify-center gap-2 rounded-card border border-border bg-surface-2 px-4 py-3 text-sm text-fg-muted">
            <Flame aria-hidden="true" className="size-4 text-signal-text" />
            {formatCopy(copy.streakLabel, { days: progress.streak.current })}
          </p>
        </div>
      ) : null}

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        {nextLesson && nextLetter ? (
          <Link
            href={`/learn/${nextLesson.lessonId}`}
            prefetch={false}
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-control border-2 border-ink bg-signal px-6 text-base font-semibold text-on-signal shadow-hard transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            <span className="w-7">
              <LetterTile letter={nextLetter} size="sm" status="active" interactive={false} />
            </span>
            {copy.nextLesson}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
        <Link
          href="/learn"
          prefetch={false}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control border-2 border-border bg-transparent px-6 text-base font-semibold text-fg hover:border-signal hover:bg-surface-2"
        >
          {copy.backToPath}
        </Link>
      </div>
    </section>
  );
}
