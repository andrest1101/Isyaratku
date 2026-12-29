"use client";

import { AlertTriangle, Check, Info, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { translatorContent } from "@/content/id/translator";
import type { ModelClassifierState } from "@/features/translator/hooks/use-model-classifier";

export interface ModelStatusNoticeProps {
  model: ModelClassifierState;
  onRetry: () => void;
}

/**
 * Menampilkan status classifier produksi secara jujur. Tidak ada fallback ke
 * model pilot: bila artefak produksi belum ada, pengguna diberi tahu bahwa
 * huruf belum bisa dikenali.
 */
export function ModelStatusNotice({ model, onRetry }: ModelStatusNoticeProps) {
  const copy = translatorContent.model;

  if (model.status === "ready") {
    return (
      <p className="flex items-center gap-2 rounded-control border border-border bg-surface-2 px-4 py-3 text-sm text-fg-muted">
        <Check aria-hidden="true" className="size-4 shrink-0 text-success" />
        <span>
          {copy.readyLabel} <span className="font-mono text-xs">{model.meta.modelVersion}</span>
        </span>
      </p>
    );
  }

  if (model.status === "loading") {
    return (
      <div
        aria-live="polite"
        className="flex items-center gap-3 rounded-control border border-border bg-surface-2 px-4 py-3 text-sm text-fg-muted"
      >
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-border border-t-signal"
        />
        <span>{copy.loadingLabel}</span>
      </div>
    );
  }

  if (model.status === "unavailable") {
    return (
      <div className="rounded-panel border border-signal/60 bg-signal/10 p-4">
        <p className="flex items-center gap-2 font-semibold text-fg">
          <Info aria-hidden="true" className="size-5 shrink-0 text-signal-text" />
          {copy.unavailableTitle}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">{copy.unavailableText}</p>
      </div>
    );
  }

  return (
    <div className="rounded-panel border border-danger/50 bg-danger/10 p-4">
      <p className="flex items-center gap-2 font-semibold text-fg">
        <AlertTriangle aria-hidden="true" className="size-5 shrink-0 text-danger" />
        {copy.errorTitle}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-fg-muted">{copy.errorText}</p>
      <div className="mt-3">
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCw aria-hidden="true" className="size-4" />
          {copy.retry}
        </Button>
      </div>
    </div>
  );
}
