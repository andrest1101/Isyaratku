import { Button } from "@/components/ui/button";
import { translatorTestContent } from "@/content/id/translator-test";
import type { LabeledPrediction } from "@/features/translator-test/domain/prediction";

export function LiveResultPanel({
  prediction,
  predictionFailed,
  text,
  onClear,
  onReset,
}: {
  prediction: LabeledPrediction | null;
  predictionFailed: boolean;
  text: string;
  onClear: () => void;
  onReset: () => void;
}) {
  const copy = translatorTestContent.page;
  return (
    <section className="grid gap-5 rounded-panel border border-border bg-surface p-5 md:p-6">
      <div aria-live="polite" aria-atomic="true">
        <h2 className="font-display text-xl font-bold text-fg">{copy.predictionTitle}</h2>
        {prediction ? (
          <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-display text-5xl font-extrabold text-fg">{prediction.label}</span>
            <span className="font-mono text-sm text-fg-muted">
              {copy.scoreLabel}: {(prediction.confidence * 100).toFixed(1)}%
            </span>
          </div>
        ) : (
          <p className="mt-3 text-sm text-fg-muted">{copy.noPrediction}</p>
        )}
        {predictionFailed ? (
          <p className="mt-2 text-sm font-semibold text-danger" role="alert">
            {copy.inferenceError}
          </p>
        ) : null}
        <p className="mt-2 text-xs text-fg-muted">{copy.scoreHelp}</p>
      </div>

      <div aria-live="polite" aria-atomic="true">
        <h2 className="font-display text-xl font-bold text-fg">{copy.outputTitle}</h2>
        <p className="mt-3 min-h-16 rounded-control border border-border bg-surface-2 p-4 font-mono text-2xl font-semibold tracking-wide break-all text-fg">
          {text || copy.outputEmpty}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={onClear}>
          {copy.clearText}
        </Button>
        <Button variant="secondary" onClick={onReset}>
          {copy.reset}
        </Button>
      </div>
    </section>
  );
}
