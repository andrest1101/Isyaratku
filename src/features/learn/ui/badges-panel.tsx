import {
  BookOpenCheck,
  CalendarCheck,
  Check,
  Flame,
  Footprints,
  Layers,
  Lock,
  PenLine,
  type LucideIcon,
} from "lucide-react";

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

const BADGE_ICONS: Record<BadgeId, LucideIcon> = {
  "langkah-pertama": Footprints,
  "tiga-hari": Flame,
  "seminggu-penuh": CalendarCheck,
  "unit-tuntas": Layers,
  "abjad-lengkap": BookOpenCheck,
  "pengeja-kata": PenLine,
};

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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="learn-badges-title" className="font-display text-2xl font-bold text-fg">
          {copy.badgesTitle}
        </h2>
        <span className="inline-flex items-center rounded-pill border border-border bg-surface-2 px-3 py-1 font-mono text-xs font-semibold text-fg-muted">
          {progress.badges.length} / {BADGE_IDS.length}
        </span>
      </div>

      {progress.badges.length === 0 ? (
        <p className="mt-3 text-sm leading-relaxed text-fg-muted">{copy.noBadges}</p>
      ) : null}

      <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {BADGE_IDS.map((badgeId) => {
          const badge = learnContent.badges[badgeId];
          const earned = progress.badges.includes(badgeId);
          const statusLabel = earned ? copy.badgeEarned : copy.badgeLocked;
          const BadgeIcon = BADGE_ICONS[badgeId];

          return (
            <li
              key={badgeId}
              data-earned={earned ? "true" : "false"}
              aria-label={formatCopy(copy.badgeAria, {
                name: badge.name,
                status: statusLabel,
              })}
              className={cn(
                "relative flex min-w-0 flex-col gap-4 overflow-hidden rounded-card border-2 p-4",
                earned
                  ? "border-success/55 bg-surface-2 shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--fg)_8%,transparent)]"
                  : "border-dashed border-border bg-surface-2/50",
              )}
            >
              {earned ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 size-24 rounded-pill bg-success/10 blur-2xl"
                />
              ) : null}

              <div className="relative flex items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative flex size-14 shrink-0 items-center justify-center rounded-pill border-2",
                    earned
                      ? "border-success/60 bg-success/15 text-success"
                      : "border-border bg-surface text-fg-muted",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-1 rounded-pill border",
                      earned ? "border-success/35" : "border-dashed border-border",
                    )}
                  />
                  <BadgeIcon className="relative size-6" strokeWidth={1.75} />
                  {earned ? (
                    <span
                      aria-hidden="true"
                      className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-pill border-2 border-success bg-surface-2 text-success"
                    >
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  ) : null}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                    <h3 className="font-display text-base leading-snug font-bold break-words text-fg">
                      {badge.name}
                    </h3>
                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1 rounded-pill border px-2.5 py-0.5 text-[0.6875rem] font-semibold",
                        earned
                          ? "border-success/50 bg-success/10 text-fg"
                          : "border-border bg-surface text-fg-muted",
                      )}
                    >
                      {earned ? (
                        <Check
                          aria-hidden="true"
                          className="size-3 shrink-0 text-success"
                          strokeWidth={2.5}
                        />
                      ) : (
                        <Lock
                          aria-hidden="true"
                          className="size-3 shrink-0 text-fg-muted"
                          strokeWidth={2}
                        />
                      )}
                      <span className="break-words">{statusLabel}</span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed break-words text-fg-muted">
                    {badge.description}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
