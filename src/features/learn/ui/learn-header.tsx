"use client";

import { Award, Flame, Star } from "lucide-react";

import { learnContent } from "@/content/id/learn";
import { getLevelProgress, levelForXp } from "@/features/learn/domain/progress";
import type { LearnProgress } from "@/features/learn/domain/types";
import { formatCopy } from "@/lib/format";

export interface LearnHeaderProps {
  progress: LearnProgress;
}

/**
 * Header progres Learn: poin, rangkaian hari, level, dan kemajuan menuju
 * level berikutnya. Status tidak disampaikan lewat warna saja.
 */
export function LearnHeader({ progress }: LearnHeaderProps) {
  const copy = learnContent.page;
  const level = levelForXp(progress.xp);
  const levelProgress = getLevelProgress(progress.xp);
  const levelLabel = learnContent.levels[level];
  const nextLevelLabel = levelProgress.next ? learnContent.levels[levelProgress.next] : null;

  const stats = [
    {
      id: "xp",
      icon: Star,
      label: copy.labels.xp,
      value: String(progress.xp),
      suffix: null,
    },
    {
      id: "streak",
      icon: Flame,
      label: copy.labels.streak,
      value: String(progress.streak.current),
      suffix: copy.streakUnit,
    },
    {
      id: "level",
      icon: Award,
      label: copy.labels.level,
      value: levelLabel,
      suffix: null,
    },
  ] as const;

  return (
    <section
      aria-label={copy.labels.level}
      className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
    >
      <dl className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.id}
            className="flex items-center gap-3 rounded-card border border-border bg-surface-2 px-4 py-3"
          >
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-signal-text"
            >
              <stat.icon className="size-5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <dt className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
                {stat.label}
              </dt>
              <dd className="flex flex-wrap items-baseline gap-1.5 font-display text-2xl font-extrabold text-fg">
                <span>{stat.value}</span>
                {stat.suffix ? (
                  <span className="font-sans text-sm font-medium text-fg-muted">{stat.suffix}</span>
                ) : null}
              </dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="mt-5 border-t border-border pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-medium text-fg">
            {nextLevelLabel
              ? formatCopy(copy.levelProgress, { level: nextLevelLabel })
              : copy.levelMax}
          </span>
          {!levelProgress.isMax ? (
            <span className="font-mono text-xs text-fg-muted">
              {levelProgress.xpIntoLevel} / {levelProgress.xpIntoLevel + levelProgress.xpForNext}
            </span>
          ) : null}
        </div>
        <div
          role="progressbar"
          aria-label={copy.levelProgressLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={levelProgress.percent}
          className="mt-2 h-2.5 w-full overflow-hidden rounded-pill border border-border bg-surface-2"
        >
          <div
            className="h-full rounded-pill bg-signal transition-[width] duration-500 ease-expo motion-reduce:transition-none"
            style={{ width: `${levelProgress.percent}%` }}
          />
        </div>
      </div>
    </section>
  );
}
