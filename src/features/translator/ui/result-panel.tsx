"use client";

import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Eraser,
  Info,
  Trash2,
  Volume2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { translatorContent } from "@/content/id/translator";
import { describeCommitEvent } from "@/features/translator/domain/result-text";
import type { SpeechAvailability } from "@/features/translator/hooks/use-speech";
import type { TranslatorAnnouncement } from "@/features/translator/hooks/use-translator";

export interface ResultPanelProps {
  text: string;
  announcement: TranslatorAnnouncement | null;
  copied: boolean;
  copyFailed: boolean;
  predictionFailed: boolean;
  speechAvailability: SpeechAvailability;
  onSpace: () => void;
  onBackspace: () => void;
  onClear: () => void;
  onCopy: () => void;
  onRead: () => void;
}

export function ResultPanel({
  text,
  announcement,
  copied,
  copyFailed,
  predictionFailed,
  speechAvailability,
  onSpace,
  onBackspace,
  onClear,
  onCopy,
  onRead,
}: ResultPanelProps) {
  const copy = translatorContent;
  const actions = copy.actions;
  const textEmpty = text.length === 0;
  const speechUnavailable = speechAvailability === "unavailable";

  return (
    <section
      aria-labelledby="translator-result-title"
      className="flex h-full min-w-0 flex-1 flex-col rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="translator-result-title"
          className="font-mono text-label font-medium tracking-[0.14em] text-signal-text uppercase"
        >
          {copy.result.title}
        </h2>
        <span className="inline-flex min-w-9 items-center justify-center rounded-pill border border-border bg-surface-2 px-2.5 py-0.5 font-mono text-xs text-fg-muted">
          {text.length}
        </span>
      </div>

      <div className="mt-4 flex min-h-40 flex-1 flex-col justify-center rounded-card border border-border bg-surface-2/60 p-4 md:min-h-52 md:p-5">
        <p
          className={
            textEmpty
              ? "font-display text-2xl leading-snug text-fg-muted"
              : "translator-result-text font-display font-bold break-words whitespace-pre-wrap text-fg"
          }
        >
          {textEmpty ? copy.result.empty : text}
        </p>
      </div>

      <div
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        data-testid="translator-announcement"
      >
        {announcement ? (
          <span key={announcement.id}>{describeCommitEvent(announcement, copy.result)}</span>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            onClick={onSpace}
            disabled={textEmpty || text.endsWith(" ")}
          >
            <ArrowRight aria-hidden="true" className="size-4" />
            {actions.space}
          </Button>
          <Button variant="secondary" size="sm" onClick={onBackspace} disabled={textEmpty}>
            <Eraser aria-hidden="true" className="size-4" />
            {actions.backspace}
          </Button>
          <Button variant="secondary" size="sm" onClick={onClear} disabled={textEmpty}>
            <Trash2 aria-hidden="true" className="size-4" />
            {actions.clear}
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:ml-auto sm:flex sm:flex-wrap">
          <Button variant="secondary" size="sm" onClick={onCopy} disabled={textEmpty}>
            {copied ? (
              <Check aria-hidden="true" className="size-4 text-success" />
            ) : (
              <Copy aria-hidden="true" className="size-4" />
            )}
            {copied ? actions.copyDone : actions.copy}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onRead}
            disabled={textEmpty || speechUnavailable}
          >
            <Volume2 aria-hidden="true" className="size-4" />
            {actions.read}
          </Button>
        </div>
      </div>

      <div className="mt-4 grid gap-2 text-sm">
        {copyFailed ? (
          <p className="flex items-start gap-2 text-danger">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{copy.copy.failed}</span>
          </p>
        ) : null}
        {predictionFailed ? (
          <p className="flex items-start gap-2 text-fg-muted" aria-live="polite">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
            <span>{copy.prediction.error}</span>
          </p>
        ) : null}
        {speechUnavailable ? (
          <p className="flex items-start gap-2 text-fg-muted">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{copy.tts.unsupported}</span>
          </p>
        ) : null}
        <p className="border-l-2 border-signal pl-3 text-fg-muted">{copy.page.note}</p>
      </div>
    </section>
  );
}
