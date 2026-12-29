import { Button } from "@/components/ui/button";
import { translatorTestContent } from "@/content/id/translator-test";
import { CANDIDATE_LABELS, type CandidateLabel } from "@/features/collector/domain/collection";

export function SpotCheckPanel({
  expectedLabel,
  onExpectedLabelChange,
  active,
  count,
  correct,
  target,
  lastMatched,
  lastPrediction,
  onStart,
  onStop,
}: {
  expectedLabel: CandidateLabel;
  onExpectedLabelChange: (label: CandidateLabel) => void;
  active: boolean;
  count: number;
  correct: number;
  target: number;
  lastMatched: boolean | null;
  lastPrediction: string | null;
  onStart: () => void;
  onStop: () => void;
}) {
  const copy = translatorTestContent.page;
  return (
    <section
      className="rounded-panel border border-border bg-surface p-5 md:p-6"
      aria-labelledby="spot-title"
    >
      <h2 id="spot-title" className="font-display text-xl font-bold text-fg">
        {copy.spotTitle}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-fg-muted">{copy.spotHelp}</p>
      <label className="mt-4 grid max-w-sm gap-2 text-sm font-medium text-fg">
        {copy.targetLabel}
        <select
          value={expectedLabel}
          disabled={active}
          onChange={(event) => onExpectedLabelChange(event.currentTarget.value as CandidateLabel)}
          className="min-h-12 rounded-control border border-border bg-surface-2 px-3 text-fg outline-none focus-visible:ring-2 focus-visible:ring-signal"
        >
          {CANDIDATE_LABELS.map((label) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-4 flex flex-wrap gap-3">
        {active ? (
          <Button variant="secondary" onClick={onStop}>
            {copy.stopSpotCheck}
          </Button>
        ) : (
          <Button onClick={onStart} disabled={count >= target}>
            {copy.startSpotCheck}
          </Button>
        )}
      </div>
      <div
        className="mt-4 rounded-control border border-border bg-surface-2 p-4"
        aria-live="polite"
      >
        <p className="text-sm font-semibold text-fg">{copy.spotProgress}</p>
        <p className="mt-2 text-sm text-fg-muted">
          {copy.spotCorrect}: {correct} · {copy.spotIncorrect}: {count - correct} · {copy.spotTotal}
          : {count}/{target}
        </p>
        {active ? (
          <p className="mt-2 text-sm text-fg">
            {lastMatched === null ? copy.spotWaiting : copy.spotAwaitingChange}
          </p>
        ) : null}
        {lastMatched !== null ? (
          <div className="mt-2 text-sm text-fg" role="status">
            <p className="font-semibold">{lastMatched ? copy.spotCorrect : copy.spotIncorrect}</p>
            {lastPrediction ? (
              <p className="mt-1 text-fg-muted">
                {copy.spotTargetValue}: {expectedLabel} · {copy.spotPredictionValue}:{" "}
                {lastPrediction}
              </p>
            ) : null}
          </div>
        ) : null}
        {count >= target ? (
          <p className="mt-2 text-sm font-semibold text-fg">{copy.spotComplete}</p>
        ) : null}
      </div>
    </section>
  );
}
