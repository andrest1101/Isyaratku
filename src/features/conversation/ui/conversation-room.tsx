"use client";

import {
  AlertTriangle,
  Hand,
  MessageCircle,
  Send,
  ShieldCheck,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { conversationConfig } from "@/config/conversation.config";
import { conversationContent } from "@/content/id/conversation";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import {
  addMessage,
  clearConversation,
  type ChatMessage,
} from "@/features/conversation/domain/chat";
import { useSpeech } from "@/features/translator/hooks/use-speech";
import { formatCopy } from "@/lib/format";
import { motionTokens } from "@/lib/motion/tokens";

const COPY = conversationContent;
const DRAFT_ID = "conversation-draft";
const HINT_ID = "conversation-hint";
const COUNT_ID = "conversation-count";

export function ConversationRoom() {
  const reducedMotion = usePrefersReducedMotion();
  const { availability, speak, stop } = useSpeech();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<number | null>(null);

  const speechReady = availability === "available";
  const count = draft.length;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const result = addMessage(messages, "hearing", draft);
    if (!result.validation.ok) {
      setError(
        result.validation.reason === "empty"
          ? COPY.status.emptyError
          : formatCopy(COPY.status.tooLongError, { max: conversationConfig.maxMessageLength }),
      );
      setStatus(null);
      return;
    }
    setMessages(result.messages);
    setDraft("");
    setError(null);
    setStatus(COPY.status.sent);
  }

  function handleClear(): void {
    stop();
    setMessages(clearConversation());
    setSpeakingId(null);
    setError(null);
    setStatus(COPY.status.cleared);
  }

  function handleRead(message: ChatMessage): void {
    const ok = speak(message.text);
    if (ok) {
      setSpeakingId(message.id);
      setStatus(COPY.status.speaking);
    }
  }

  function handleStopReading(): void {
    stop();
    setSpeakingId(null);
  }

  const panelMotion = reducedMotion ? { initial: { opacity: 0 }, animate: { opacity: 1 } } : null;

  return (
    <Container className="pt-28 pb-20 md:pt-32">
      <Reveal as="header" variant="slide-right" className="max-w-3xl">
        <p className="font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
          {COPY.page.eyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-fg md:text-6xl">
          {COPY.page.title}
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-fg-muted">{COPY.page.subtitle}</p>
      </Reveal>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <p className="flex items-center gap-2 rounded-pill border border-border bg-surface-2 px-4 py-2 text-sm text-fg-muted">
          <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
          {COPY.note}
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClear}
          disabled={messages.length === 0}
          magnetic={false}
        >
          <Trash2 aria-hidden="true" className="size-4" />
          {COPY.actions.clear}
        </Button>
      </div>

      <p role="status" aria-live="polite" className="mt-4 min-h-6 text-sm font-medium text-fg">
        {status}
      </p>

      <div className="mt-2 grid gap-6 lg:grid-cols-2 lg:items-start">
        <motion.section
          aria-labelledby="conversation-deaf-heading"
          initial={panelMotion?.initial ?? { opacity: 0, x: -28 }}
          animate={panelMotion?.animate ?? { opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: motionTokens.ease }}
          className="relative overflow-hidden rounded-panel border-2 border-ink bg-ink p-5 text-on-ink shadow-hard md:p-6 dark:border-ink-soft"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -left-12 size-48 rounded-pill bg-signal/20 blur-3xl"
          />
          <div className="relative flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-11 items-center justify-center rounded-control border-2 border-ink bg-signal text-on-signal"
            >
              <Hand className="size-5" strokeWidth={2} />
            </span>
            <h2 id="conversation-deaf-heading" className="font-display text-2xl font-extrabold">
              {COPY.deaf.title}
            </h2>
          </div>

          <div className="relative mt-5 rounded-card border border-ink-soft bg-ink-deep/70 p-4">
            <p className="font-mono text-label tracking-[0.14em] text-signal uppercase">
              {COPY.deaf.fingerspellLabel}
            </p>
            <p className="mt-2 text-base text-on-ink/75">{COPY.deaf.empty}</p>
            <div className="mt-4 flex items-start gap-3 rounded-control border border-signal/40 bg-signal/10 px-4 py-3">
              <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-signal" />
              <div>
                <p className="text-sm font-semibold text-on-ink">{COPY.deaf.modelTitle}</p>
                <p className="mt-1 text-sm leading-relaxed text-on-ink/75">{COPY.deaf.modelText}</p>
              </div>
            </div>
          </div>

          <div className="relative mt-5">
            <h3 className="font-mono text-label tracking-[0.14em] text-on-ink/70 uppercase">
              {COPY.deaf.transcriptTitle}
            </h3>
            {messages.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-on-ink/70">
                {COPY.deaf.transcriptEmpty}
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-3">
                <AnimatePresence initial={false}>
                  {messages.map((message) => (
                    <motion.li
                      key={message.id}
                      layout={!reducedMotion}
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.28, ease: motionTokens.ease }}
                      className="rounded-card border border-ink-soft bg-ink-soft px-4 py-3"
                    >
                      <p className="font-display text-xl leading-snug font-bold break-words text-on-ink">
                        {message.text}
                      </p>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </motion.section>

        <motion.section
          aria-labelledby="conversation-hearing-heading"
          initial={panelMotion?.initial ?? { opacity: 0, x: 28 }}
          animate={panelMotion?.animate ?? { opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: motionTokens.ease, delay: 0.05 }}
          className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-11 items-center justify-center rounded-control border-2 border-border bg-surface-2 text-fg"
            >
              <MessageCircle className="size-5" strokeWidth={1.9} />
            </span>
            <h2
              id="conversation-hearing-heading"
              className="font-display text-2xl font-extrabold text-fg"
            >
              {COPY.hearing.title}
            </h2>
          </div>

          <div className="mt-5">
            <h3 className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
              {COPY.hearing.transcriptTitle}
            </h3>
            {messages.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                {COPY.hearing.transcriptEmpty}
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-3">
                <AnimatePresence initial={false}>
                  {messages.map((message) => {
                    const speaking = speakingId === message.id;
                    return (
                      <motion.li
                        key={message.id}
                        layout={!reducedMotion}
                        initial={
                          reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.28, ease: motionTokens.ease }}
                        className="flex flex-wrap items-start justify-between gap-3 rounded-card border border-border bg-surface-2 px-4 py-3"
                      >
                        <p className="min-w-0 flex-1 text-base leading-relaxed break-words text-fg">
                          {message.text}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleRead(message)}
                          disabled={!speechReady}
                          aria-label={formatCopy(COPY.actions.readAria, { text: message.text })}
                          aria-pressed={speaking}
                          className="inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-2 rounded-control border-2 border-border-strong bg-surface px-4 text-sm font-semibold text-fg transition-colors hover:border-signal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal disabled:pointer-events-none disabled:opacity-50"
                        >
                          <Volume2 aria-hidden="true" className="size-4" />
                          {COPY.actions.read}
                        </button>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-6" noValidate>
            <label
              htmlFor={DRAFT_ID}
              className="block font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase"
            >
              {COPY.hearing.inputLabel}
            </label>
            <textarea
              id={DRAFT_ID}
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                if (error) setError(null);
              }}
              placeholder={COPY.hearing.placeholder}
              rows={3}
              aria-describedby={`${HINT_ID} ${COUNT_ID}`}
              aria-invalid={error ? "true" : undefined}
              className="mt-2 min-h-28 w-full resize-y rounded-card border-2 border-border-strong bg-surface-2 px-4 py-3 text-base leading-relaxed text-fg transition-[border-color,box-shadow] duration-200 placeholder:text-fg-muted hover:border-fg-muted focus-visible:border-signal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p id={HINT_ID} className="text-sm text-fg-muted">
                {COPY.hearing.hint}
              </p>
              <p id={COUNT_ID} className="font-mono text-xs text-fg-muted">
                {formatCopy(COPY.status.countLabel, {
                  count,
                  max: conversationConfig.maxMessageLength,
                })}
              </p>
            </div>

            {error ? (
              <p
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-control border border-danger/50 bg-danger/10 px-4 py-3 text-sm font-medium text-fg"
              >
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
                <span>{error}</span>
              </p>
            ) : null}

            {availability === "unavailable" ? (
              <p className="mt-3 flex items-start gap-2 rounded-control border border-border bg-surface-2 px-4 py-3 text-sm text-fg-muted">
                <VolumeX aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-fg-muted" />
                <span>{COPY.ttsUnsupported}</span>
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button type="submit" magnetic={false}>
                <Send aria-hidden="true" className="size-4" />
                {COPY.actions.send}
              </Button>
              {speakingId !== null ? (
                <Button variant="secondary" onClick={handleStopReading} magnetic={false}>
                  <VolumeX aria-hidden="true" className="size-4" />
                  {COPY.actions.stopRead}
                </Button>
              ) : null}
            </div>
          </form>
        </motion.section>
      </div>
    </Container>
  );
}
