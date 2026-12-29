import type { ExperimentModelMeta } from "@/features/translator-test/data/experiment-model";
import { translatorTestContent } from "@/content/id/translator-test";

export function ModelInfoPanel({ meta }: { meta: ExperimentModelMeta }) {
  const copy = translatorTestContent.page;
  const rows = [
    { label: copy.modelVersion, value: meta.modelVersion },
    { label: copy.signerCount, value: String(meta.signerCount) },
    { label: copy.condition, value: meta.condition },
    { label: copy.labelsStatus, value: copy.unreviewed },
    { label: copy.productionStatus, value: copy.notProduction },
  ];

  return (
    <section
      className="rounded-panel border border-border bg-surface p-5 md:p-6"
      aria-labelledby="model-info-title"
    >
      <h2 id="model-info-title" className="font-display text-xl font-bold text-fg">
        {copy.infoTitle}
      </h2>
      <dl className="mt-4 grid gap-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-border pb-3"
          >
            <dt className="text-sm text-fg-muted">{row.label}</dt>
            <dd className="text-right text-sm font-semibold text-fg">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-fg-muted">{copy.overrideStatus}</p>
    </section>
  );
}
