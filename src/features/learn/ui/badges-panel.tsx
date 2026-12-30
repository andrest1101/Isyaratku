import { Award, Lock } from "lucide-react";

import { learnContent } from "@/content/id/learn";
import type { BadgeId, LearnProgress } from "@/features/learn/domain/types";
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

      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BADGE_IDS.map((badgeId) => {
          const badge = learnContent.badges[badgeId];
          const earned = progress.badges.includes(badgeId);

          return (
            <li
              key={badgeId}
              className={cn(
                "flex items-start gap-3 rounded-card border px-4 py-3",
                earned
                  ? "border-success/60 bg-surface-2"
                  : "border-border bg-surface-2/60 opacity-80",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-control border",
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
                <p className="font-semibold text-fg">{badge.name}</p>
                <p className="text-sm leading-snug text-fg-muted">{badge.description}</p>
                <p className="mt-1 text-xs font-medium text-fg-muted">
                  {earned ? copy.badgeEarned : copy.badgeLocked}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
