"use client";

import { ArrowRight, Check, Lock, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { LetterTile } from "@/components/ui/letter-tile";
import { learnConfig, type LearnUnitConfig } from "@/config/learn.config";
import { lettersContent } from "@/content/id/letters";
import { learnContent } from "@/content/id/learn";
import {
  getUnitProgress,
  isUnitUnlocked,
  type getNextAvailableLesson,
} from "@/features/learn/domain/progress";
import type { LearnProgress } from "@/features/learn/domain/types";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { formatCopy } from "@/lib/format";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

export interface ProgressPathProps {
  progress: LearnProgress;
  nextLesson: ReturnType<typeof getNextAvailableLesson>;
}

const unitsCopy = new Map(learnContent.units.map((unit) => [unit.id, unit]));
const lettersBySlug = new Map(lettersContent.map((letter) => [letter.slug, letter]));

function unitStatus(
  progress: LearnProgress,
  unit: LearnUnitConfig,
): "complete" | "progress" | "empty" {
  const unitProgress = getUnitProgress(progress, unit);
  if (unitProgress.complete) return "complete";
  if (unitProgress.completed > 0) return "progress";
  return "empty";
}

function UnitCard({
  unit,
  progress,
  nextLesson,
  index,
}: {
  unit: LearnUnitConfig;
  progress: LearnProgress;
  nextLesson: ProgressPathProps["nextLesson"];
  index: number;
}) {
  const appReduced = usePrefersReducedMotion();
  const reduced = appReduced;
  const copy = learnContent.path;
  const unitCopy = unitsCopy.get(unit.id);
  const unlocked = isUnitUnlocked(progress, unit.id);
  const unitProgress = getUnitProgress(progress, unit);
  const status = unitStatus(progress, unit);
  const isComingSoon = unit.status !== "available" || unit.lessonIds.length === 0;
  const firstIncomplete = unit.lessonIds.find(
    (lessonId) => !progress.completedLessonIds.includes(lessonId),
  );
  const targetLesson = firstIncomplete ?? unit.lessonIds[0];
  const actionLabel = isComingSoon
    ? copy.actionComingSoon
    : !unlocked
      ? copy.actionLocked
      : unitProgress.complete
        ? copy.actionReview
        : status === "progress"
          ? copy.actionContinue
          : copy.actionStart;
  const statusLabel =
    status === "complete"
      ? copy.completedLabel
      : status === "progress"
        ? copy.inProgressLabel
        : copy.notStartedLabel;

  const titleId = `unit-${unit.id}-title`;

  const isRight = index % 2 === 1;

  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 26 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.55,
        ease: motionTokens.ease,
        delay: (index % 3) * 0.06,
      }}
      className={cn(
        "relative rounded-panel border bg-surface p-5 shadow-card transition-[border-color,transform,box-shadow] duration-300 ease-expo hover:-translate-y-1 hover:shadow-lift md:p-6",
        status === "complete" ? "border-success/60" : "border-border hover:border-border-strong",
        "bg-surface",
        "md:col-span-1",
        isRight ? "md:col-start-2" : "md:col-start-1",
      )}
      aria-labelledby={titleId}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-control border-2 font-display text-lg font-extrabold",
              unlocked || status === "complete"
                ? "border-ink bg-signal text-on-signal"
                : "border-border bg-surface-2 text-fg-muted",
            )}
          >
            {String(unit.id).padStart(2, "0")}
          </span>
          <div>
            <p className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
              {formatCopy(copy.unitNumber, { number: unit.id })}
            </p>
            <h3 id={titleId} className="mt-0.5 font-display text-xl font-bold text-fg">
              {unitCopy?.title ?? ""}
            </h3>
          </div>
        </div>
        <Badge
          tone={status === "complete" ? "success" : unlocked ? "neutral" : "neutral"}
          icon={status === "complete" ? Check : unlocked ? undefined : Lock}
        >
          {isComingSoon && unlocked === false ? copy.actionComingSoon : statusLabel}
        </Badge>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-fg-muted">{unitCopy?.description ?? ""}</p>

      {!isComingSoon ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-fg-muted">
              {formatCopy(copy.progress, {
                completed: unitProgress.completed,
                total: unitProgress.total,
              })}
            </span>
            <span className="font-mono text-xs text-fg-muted">{unitProgress.percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-label={formatCopy(copy.progress, {
              completed: unitProgress.completed,
              total: unitProgress.total,
            })}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={unitProgress.percent}
            className="mt-2 h-2 w-full overflow-hidden rounded-pill border border-border bg-surface-2"
          >
            <div
              className="h-full rounded-pill bg-success"
              style={{ width: `${unitProgress.percent}%` }}
            />
          </div>

          <ul aria-label={copy.lessonsLabel} className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {unit.lessonIds.map((lessonId) => {
              const entry = lettersBySlug.get(lessonId);
              if (!entry) {
                return null;
              }
              const completed = progress.completedLessonIds.includes(lessonId);
              const isNext = nextLesson?.lessonId === lessonId;
              const tile = (
                <LetterTile
                  letter={entry.letter}
                  size="sm"
                  interactive={unlocked}
                  status={
                    completed ? "learned" : !unlocked ? "locked" : isNext ? "active" : "default"
                  }
                  ariaLabel={
                    unlocked
                      ? formatCopy(copy.lessonLinkAria, { letter: entry.letter })
                      : formatCopy(copy.lockedLessonAria, { letter: entry.letter })
                  }
                />
              );

              return (
                <li key={lessonId} className="flex flex-col gap-1">
                  {unlocked ? (
                    <Link
                      href={`/learn/${entry.slug}`}
                      prefetch={false}
                      className="block rounded-card focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
                    >
                      {tile}
                    </Link>
                  ) : (
                    tile
                  )}
                  {entry.dynamic ? (
                    <span className="text-center text-[11px] leading-tight font-medium text-fg-muted">
                      {copy.dynamicBadge}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {!unlocked ? (
            <p className="mt-4 flex items-start gap-2 rounded-control border border-border bg-surface-2 px-3 py-2 text-sm text-fg-muted">
              <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{formatCopy(copy.lockedHint, { percent: learnConfig.unlockPercent })}</span>
            </p>
          ) : targetLesson ? (
            <div className="mt-5">
              <Link
                href={`/learn/${targetLesson}`}
                prefetch={false}
                className="inline-flex min-h-12 items-center gap-2 rounded-control border-2 border-ink bg-signal px-5 text-sm font-semibold text-on-signal shadow-hard transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                {actionLabel}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          ) : null}
        </>
      ) : (
        <p className="mt-4 flex items-start gap-2 rounded-control border border-border bg-surface-2 px-3 py-2 text-sm text-fg-muted">
          <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-fg-muted" />
          <span>{copy.comingSoon}</span>
        </p>
      )}
    </motion.li>
  );
}

/**
 * Peta jalur belajar vertikal: unit terkunci, sedang berjalan, dan selesai
 * dibedakan lewat ikon, teks, dan warna. Unit menyusul tidak bisa dibuka.
 */
export function ProgressPath({ progress, nextLesson }: ProgressPathProps) {
  const copy = learnContent.path;

  return (
    <section aria-labelledby="learn-path-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="learn-path-title" className="font-display text-2xl font-bold text-fg md:text-3xl">
            {learnContent.page.eyebrow}
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            {nextLesson ? copy.continueStep : copy.firstStep}
          </p>
        </div>
      </div>

      <div className="relative mt-6">
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 60 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 left-0 h-full w-12 md:hidden"
        >
          <path
            d="M 4 0 C 4 43 44 82 44 125 C 44 168 4 207 4 250 C 4 293 44 332 44 375 C 44 418 4 457 4 500 C 4 543 44 582 44 625 C 44 668 4 707 4 750 C 4 793 44 832 44 875 C 44 918 4 957 4 1000"
            fill="none"
            strokeWidth={2.5}
            strokeLinecap="round"
            className="stroke-border-strong"
          />
        </svg>

        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
        >
          <path
            d="M 474 0 C 474 48 526 94 526 143 C 526 191 474 238 474 286 C 474 334 526 380 526 429 C 526 477 474 524 474 571 C 474 620 526 666 526 714 C 526 763 474 810 474 857 C 474 905 526 952 526 1000"
            fill="none"
            strokeWidth={2.5}
            strokeLinecap="round"
            className="stroke-border-strong"
          />
        </svg>

        <ol
          aria-label={copy.ariaLabel}
          className="relative grid gap-5 md:grid-cols-2 md:gap-x-14 md:gap-y-8"
        >
          {learnConfig.units.map((unit, index) => (
            <UnitCard
              key={unit.id}
              unit={unit}
              progress={progress}
              nextLesson={nextLesson}
              index={index}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
