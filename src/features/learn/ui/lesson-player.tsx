"use client";

import { ArrowLeft, Check, Lock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { LetterTile } from "@/components/ui/letter-tile";
import { learnConfig } from "@/config/learn.config";
import type { LetterEntry } from "@/content/id/letters.schema";
import { learnContent } from "@/content/id/learn";
import { useLearnStore } from "@/features/learn/data/learn-store";
import { isLessonUnlocked } from "@/features/learn/domain/progress";
import type { LessonCompletionOutcome, PracticeOutcome } from "@/features/learn/domain/types";
import { useLearnHydrated } from "@/features/learn/hooks/use-learn-hydrated";
import { formatCopy } from "@/lib/format";
import { cn } from "@/lib/utils";

import { KenaliStep } from "./kenali-step";
import { KuisStep } from "./kuis-step";
import { LatihStep } from "./latih-step";
import { LessonComplete } from "./lesson-complete";

type LessonStep = "kenali" | "latih" | "kuis" | "selesai";

const STEP_ORDER: readonly Exclude<LessonStep, "selesai">[] = ["kenali", "latih", "kuis"];

export interface LessonPlayerProps {
  letter: LetterEntry;
  letters: readonly LetterEntry[];
}

export function LessonPlayer({ letter, letters }: LessonPlayerProps) {
  const hydrated = useLearnHydrated();
  const progress = useLearnStore((state) => state.progress);
  const completeLessonInStore = useLearnStore((state) => state.completeLesson);
  const [step, setStep] = useState<LessonStep>("kenali");
  const [practiceOutcome, setPracticeOutcome] = useState<PracticeOutcome | null>(null);
  const [completion, setCompletion] = useState<LessonCompletionOutcome | null>(null);
  const copy = learnContent.lesson;
  const stepIndex = step === "selesai" ? STEP_ORDER.length : STEP_ORDER.indexOf(step);

  const header = (
    <Reveal variant="slide-right" className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <Link
          href="/learn"
          prefetch={false}
          className="inline-flex min-h-12 items-center gap-2 rounded-control text-sm font-medium text-fg-muted underline-offset-4 hover:text-fg hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {copy.backToPath}
        </Link>
        <p className="mt-2 font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
          {formatCopy(learnContent.path.unitNumber, { number: letter.unit })}
        </p>
        <h1 className="mt-1 flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight text-fg md:text-5xl">
          <span aria-hidden="true" className="w-12 shrink-0 md:w-14">
            <LetterTile
              letter={letter.letter}
              size="sm"
              status={progress.completedLessonIds.includes(letter.slug) ? "learned" : "active"}
              interactive={false}
            />
          </span>
          {formatCopy(copy.metaTitle, { letter: letter.letter })}
        </h1>
      </div>
    </Reveal>
  );

  if (!hydrated) {
    return (
      <Container className="pt-28 pb-20 md:pt-32">
        {header}
        <p className="mt-8 text-fg-muted" role="status" aria-live="polite">
          {learnContent.page.loading}
        </p>
      </Container>
    );
  }

  const unlocked = isLessonUnlocked(progress, letter.unit, letter.slug);

  if (!unlocked) {
    return (
      <Container className="pt-28 pb-20 md:pt-32">
        {header}
        <section className="mt-8 max-w-xl rounded-panel border border-border bg-surface p-6 shadow-card">
          <p className="flex items-center gap-2 font-display text-2xl font-bold text-fg">
            <Lock aria-hidden="true" className="size-5 text-fg-muted" />
            {learnContent.path.actionLocked}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">
            {formatCopy(learnContent.path.lockedHint, {
              percent: learnConfig.unlockPercent,
            })}
          </p>
          <Link
            href="/learn"
            prefetch={false}
            className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-control border-2 border-ink bg-signal px-5 text-sm font-semibold text-on-signal shadow-hard"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {copy.backToPath}
          </Link>
        </section>
      </Container>
    );
  }

  const handleQuizComplete = (correctFirstTry: number, total: number): void => {
    const outcome = completeLessonInStore({
      lessonId: letter.slug,
      unitId: letter.unit,
      practiceOutcome: practiceOutcome ?? "skipped",
      quizCorrect: correctFirstTry,
      quizTotal: total,
    });
    setCompletion(outcome);
    setStep("selesai");
  };

  return (
    <Container className="pt-28 pb-20 md:pt-32">
      {header}

      <Reveal variant="rise" delay={0.06}>
        <ol
          className="mt-6 grid grid-cols-3 gap-2"
          aria-label={formatCopy(copy.metaTitle, { letter: letter.letter })}
        >
          {STEP_ORDER.map((item, index) => {
            const stepCopy = copy.steps[item];
            const done = index < stepIndex;
            const current = index === stepIndex;
            return (
              <li
                key={item}
                aria-current={current ? "step" : undefined}
                aria-label={formatCopy(copy.stepAriaLabel, {
                  current: index + 1,
                  total: STEP_ORDER.length,
                  label: stepCopy.label,
                })}
                className={cn(
                  "flex min-h-14 items-center gap-2 rounded-card border-2 px-3 py-2 text-sm font-semibold",
                  done
                    ? "border-success/60 bg-success/15 text-fg"
                    : current
                      ? "border-signal bg-surface text-fg"
                      : "border-border bg-surface-2 text-fg-muted",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs",
                    done
                      ? "border-success/60 bg-success/15 text-success"
                      : current
                        ? "border-signal bg-signal text-on-signal"
                        : "border-border bg-surface text-fg-muted",
                  )}
                >
                  {done ? <Check className="size-4" strokeWidth={2.5} /> : index + 1}
                </span>
                <span>{stepCopy.label}</span>
              </li>
            );
          })}
        </ol>
      </Reveal>

      <div className="mt-8">
        {step === "kenali" ? (
          <KenaliStep letter={letter} onContinue={() => setStep("latih")} />
        ) : null}

        {step === "latih" ? (
          <LatihStep
            letter={letter}
            onSuccess={(outcome) => setPracticeOutcome(outcome)}
            onSkip={() => {
              setPracticeOutcome("skipped");
              setStep("kuis");
            }}
            onContinue={() => setStep("kuis")}
          />
        ) : null}

        {step === "kuis" ? (
          <KuisStep letter={letter} letters={letters} onComplete={handleQuizComplete} />
        ) : null}

        {step === "selesai" && completion ? (
          <LessonComplete
            unitId={letter.unit}
            outcome={completion}
            practiceOutcome={practiceOutcome ?? "skipped"}
            progress={progress}
          />
        ) : null}
      </div>
    </Container>
  );
}
