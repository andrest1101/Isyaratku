import { Award, Check, Lock } from "lucide-react";

import { learnContent } from "@/content/id/learn";
import type { BadgeId, LearnProgress } from "@/features/learn/domain/types";
import { formatCopy } from "@/lib/format";
import { cn } from "@/lib/utils";

const BADGE_IDS: readonly BadgeId[] = [
  "langkah-pertama",
  "tiga-hari",
  "seminggu-penuh",
  "unit-tuntas",
  "abjad-lengkap",
  "pengeja-kata",
];

export interface BadgesPanelProps {
  progress: LearnProgress;
}

export function BadgesPanel({ progress }: BadgesPanelProps) {
  const copy = learnContent.page;

  return (
    <section
      aria-labelledby="learn-badges-title"
      className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="learn-badges-title" className="font-display text-2xl font-bold text-fg">
          {copy.badgesTitle}
        </h2>
        <span className="font-mono text-xs text-fg-muted">
          {progress.badges.length} / {BADGE_IDS.length}
        </span>
      </div>

      {progress.badges.length === 0 ? (
        <p className="mt-3 text-sm leading-relaxed text-fg-muted">{copy.noBadges}</p>
      ) : null}

      <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {BADGE_IDS.map((badgeId) => {
          const badge = learnContent.badges[badgeId];
          const earned = progress.badges.includes(badgeId);
          const statusLabel = earned ? copy.badgeEarned : copy.badgeLocked;

          return (
            <li
              key={badgeId}
              tabIndex={0}
              aria-label={formatCopy(copy.badgeAria, {
                name: badge.name,
                status: statusLabel,
              })}
              className={cn(
                "flex min-w-0 flex-col gap-3 rounded-card border-2 p-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal",
                earned ? "border-success/60 bg-surface-2" : "border-border bg-surface-2",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-control border-2",
                  earned
                    ? "border-success/50 bg-success/15 text-success"
                    : "border-border bg-surface text-fg-muted",
                )}
              >
                {earned ? (
                  <Award className="size-5" strokeWidth={1.75} />
                ) : (
                  <Lock className="size-4" strokeWidth={1.75} />
                )}
              </span>

              <div className="min-w-0">
                <h3 className="font-display text-base leading-snug font-bold break-words text-fg">
                  {badge.name}
                </h3>
                <p className="mt-1 text-sm leading-snug break-words text-fg-muted">
                  {badge.description}
                </p>
              </div>

              <p
                className={cn(
                  "mt-auto inline-flex w-fit max-w-full items-center gap-1.5 rounded-pill border px-2.5 py-1 text-xs font-semibold",
                  earned
                    ? "border-success/60 bg-success/15 text-fg"
                    : "border-border bg-surface text-fg",
                )}
              >
                {earned ? (
                  <Check
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-success"
                    strokeWidth={2.25}
                  />
                ) : (
                  <Lock
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-fg-muted"
                    strokeWidth={2}
                  />
                )}
                <span className="break-words">{statusLabel}</span>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
