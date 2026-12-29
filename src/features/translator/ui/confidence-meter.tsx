import { AlertCircle, CircleHelp, ShieldCheck } from "lucide-react";

import { translatorContent } from "@/content/id/translator";
import { confidenceLevel, type ConfidenceLevel } from "@/features/translator/domain/classifier";
import type { Prediction } from "@/features/translator/domain/commit-engine";
import { cn } from "@/lib/utils";

const LEVEL_ICON = {
  tinggi: ShieldCheck,
  sedang: CircleHelp,
  rendah: AlertCircle,
} as const satisfies Record<ConfidenceLevel, typeof ShieldCheck>;

const LEVEL_FILL: Record<ConfidenceLevel, string> = {
  tinggi: "bg-success",
  sedang: "bg-signal",
  rendah: "bg-danger",
};

export interface ConfidenceMeterProps {
  prediction: Prediction | null;
}

/**
 * Meter keyakinan di bawah video. Status tidak hanya disampaikan lewat warna:
 * selalu ada ikon dan label teks (Yakin / Ragu / Tidak yakin).
 */
export function ConfidenceMeter({ prediction }: ConfidenceMeterProps) {
  const copy = translatorContent.confidence;
  const level = prediction ? confidenceLevel(prediction.confidence) : null;
  const percent = prediction ? Math.round(prediction.confidence * 100) : 0;
  const ratio = prediction ? Math.min(1, Math.max(0, prediction.confidence)) : 0;
  const displayLabel = prediction
    ? prediction.label === "netral"
      ? copy.neutral
      : prediction.label
    : null;
  const levelLabel = level ? copy.labels[level] : null;
  const LevelIcon = level ? LEVEL_ICON[level] : null;

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="font-mono text-label font-medium tracking-[0.14em] text-on-ink/70 uppercase">
          {copy.title}
        </span>
        {prediction && displayLabel !== null && levelLabel !== null && LevelIcon ? (
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-on-ink">
            <span className="font-display text-2xl leading-none font-extrabold">
              {displayLabel}
            </span>
            <span className="font-mono text-sm">{percent}%</span>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
              <LevelIcon aria-hidden="true" className="size-4" />
              {levelLabel}
            </span>
          </span>
        ) : (
          <span className="text-sm text-on-ink/70">{copy.idle}</span>
        )}
      </div>
      <div
        role="progressbar"
        aria-label={copy.title}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={prediction ? percent : 0}
        aria-valuetext={prediction && levelLabel ? `${percent}% ${levelLabel}` : copy.idle}
        className="h-1.5 w-full overflow-hidden rounded-pill bg-on-ink/15"
      >
        <div
          className={cn(
            "h-full w-full origin-left rounded-pill transition-transform duration-150 ease-out",
            level ? LEVEL_FILL[level] : "bg-on-ink/20",
          )}
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
      <p className="text-xs leading-relaxed text-on-ink/60">{copy.help}</p>
    </div>
  );
}
