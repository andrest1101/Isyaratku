"use client";

import { AlertTriangle, Keyboard, Pause, Play, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import {
  textToSignConfig,
  textToSignSpeedIds,
  type TextToSignSpeedId,
} from "@/config/text-to-sign.config";
import { lettersContent } from "@/content/id/letters";
import { textToSignContent } from "@/content/id/text-to-sign";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import {
  advanceLetterIndex,
  isSequenceComplete,
  parseSignSequence,
  resolveIntervalMs,
  sanitizeTextToSignInput,
} from "@/features/text-to-sign/domain/sequence";
import { LetterReference } from "@/features/learn/ui/letter-reference";
import { formatCopy } from "@/lib/format";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

const COPY = textToSignContent;
const INPUT_ID = "text-to-sign-input";
const HINT_ID = "text-to-sign-hint";
const COUNT_ID = "text-to-sign-count";
const LETTERS_BY_CHAR = new Map(lettersContent.map((entry) => [entry.letter, entry]));

interface SequenceWord {
  word: string;
  offset: number;
}

function groupSequenceWords(words: readonly string[]): SequenceWord[] {
  let offset = 0;
  return words.map((word) => {
    const group = { word, offset };
    offset += word.length;
    return group;
  });
}

export function TextToSignStudio() {
  const reducedMotion = usePrefersReducedMotion();
  const [input, setInput] = useState("");
  const [speed, setSpeed] = useState<TextToSignSpeedId>(textToSignConfig.defaultSpeed);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [playToken, setPlayToken] = useState(0);

  const sequence = useMemo(() => parseSignSequence(input), [input]);
  const total = sequence.letters.length;
  const currentLetter = sequence.letters[index] ?? null;
  const currentEntry = currentLetter ? LETTERS_BY_CHAR.get(currentLetter) : undefined;
  const groupedWords = useMemo(() => groupSequenceWords(sequence.words), [sequence.words]);
  const complete = isSequenceComplete(index, total);

  useEffect(() => {
    if (!playing || total === 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (index >= total - 1) {
        setPlaying(false);
        setFinished(true);
        return;
      }
      setIndex((current) => advanceLetterIndex(current, total));
    }, resolveIntervalMs(speed));

    return () => window.clearTimeout(timer);
  }, [playing, index, total, speed, playToken]);

  function resetPlayback(): void {
    setIndex(0);
    setPlaying(false);
    setFinished(false);
  }

  function handleInputChange(value: string): void {
    setInput(sanitizeTextToSignInput(value));
    resetPlayback();
  }

  function handleSelectLetter(letterIndex: number): void {
    setIndex(letterIndex);
    setPlaying(false);
    setFinished(false);
  }

  function handlePlay(): void {
    if (total === 0) {
      return;
    }
    if (finished || complete) {
      setIndex(0);
      setFinished(false);
    }
    setPlaying(true);
    setPlayToken((token) => token + 1);
  }

  function handlePause(): void {
    setPlaying(false);
  }

  function handleReplay(): void {
    if (total === 0) {
      return;
    }
    setIndex(0);
    setFinished(false);
    setPlaying(true);
    setPlayToken((token) => token + 1);
  }

  function handleClear(): void {
    setInput("");
    resetPlayback();
  }

  const progress = total > 0 ? ((index + 1) / total) * 100 : 0;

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

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start">
        <Reveal variant="rise" delay={0.04} className="min-w-0">
          <section
            aria-labelledby="text-to-sign-input-heading"
            className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
          >
            <h2
              id="text-to-sign-input-heading"
              className="flex items-center gap-2 font-display text-xl font-bold text-fg"
            >
              <Keyboard aria-hidden="true" className="size-5 text-signal-text" />
              {COPY.input.label}
            </h2>

            <label htmlFor={INPUT_ID} className="sr-only">
              {COPY.input.label}
            </label>
            <input
              id={INPUT_ID}
              type="text"
              value={input}
              onChange={(event) => handleInputChange(event.target.value)}
              placeholder={COPY.input.placeholder}
              autoComplete="off"
              spellCheck={false}
              aria-describedby={`${HINT_ID} ${COUNT_ID}`}
              className="mt-4 min-h-14 w-full rounded-control border-2 border-border-strong bg-surface-2 px-4 font-display text-xl font-bold tracking-wide text-fg uppercase transition-[border-color,box-shadow] duration-200 placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:text-fg-muted placeholder:normal-case hover:border-fg-muted focus-visible:border-signal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
            />
            <p id={HINT_ID} className="mt-2 text-sm text-fg-muted">
              {COPY.input.hint}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p id={COUNT_ID} className="font-mono text-xs text-fg-muted" aria-live="polite">
                {formatCopy(COPY.input.countLabel, {
                  count: sequence.letters.length,
                  max: textToSignConfig.maxLetters,
                })}
              </p>
            </div>

            {sequence.truncated ? (
              <p
                role="status"
                className="mt-3 flex items-start gap-2 rounded-control border border-signal/60 bg-signal/15 px-4 py-3 text-sm font-medium text-fg"
              >
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-signal-text"
                />
                <span>
                  {formatCopy(COPY.input.truncated, { max: textToSignConfig.maxLetters })}
                </span>
              </p>
            ) : null}

            <fieldset className="mt-6">
              <legend className="font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
                {COPY.speed.label}
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {textToSignSpeedIds.map((speedId) => (
                  <Chip
                    key={speedId}
                    selected={speed === speedId}
                    onClick={() => setSpeed(speedId)}
                  >
                    {COPY.speed.options[speedId]}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 flex flex-wrap gap-3">
              {playing ? (
                <Button onClick={handlePause} magnetic={false}>
                  <Pause aria-hidden="true" className="size-4" />
                  {COPY.actions.pause}
                </Button>
              ) : (
                <Button onClick={handlePlay} disabled={total === 0} magnetic={false}>
                  <Play aria-hidden="true" className="size-4" />
                  {COPY.actions.play}
                </Button>
              )}
              <Button
                variant="secondary"
                onClick={handleReplay}
                disabled={total === 0}
                magnetic={false}
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                {COPY.actions.replay}
              </Button>
              <Button
                variant="ghost"
                onClick={handleClear}
                disabled={input.length === 0}
                magnetic={false}
              >
                <Trash2 aria-hidden="true" className="size-4" />
                {COPY.actions.clear}
              </Button>
            </div>
          </section>
        </Reveal>

        <Reveal variant="slide-left" delay={0.08} className="min-w-0">
          <section
            aria-labelledby="text-to-sign-stage-heading"
            className="relative overflow-hidden rounded-panel border-2 border-ink bg-ink p-5 text-on-ink shadow-hard md:p-7 dark:border-ink-soft"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-pill bg-signal/20 blur-3xl"
            />
            <div className="relative flex flex-wrap items-center justify-between gap-3">
              <h2
                id="text-to-sign-stage-heading"
                className="font-mono text-label tracking-[0.14em] text-signal uppercase"
              >
                {total > 0
                  ? formatCopy(COPY.stage.currentLabel, { current: index + 1, total })
                  : COPY.stage.frameLabel}
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-pill border border-ink-soft bg-ink-soft px-3 py-1 font-mono text-label text-on-ink/80">
                <Sparkles aria-hidden="true" className="size-3.5 text-signal" />
                {COPY.page.eyebrow}
              </span>
            </div>

            {total === 0 || !currentLetter || !currentEntry ? (
              <div className="relative mt-5 flex min-h-80 flex-col items-center justify-center rounded-card border-2 border-dashed border-ink-soft bg-ink-deep/60 p-8 text-center">
                <span
                  aria-hidden="true"
                  className="flex size-16 items-center justify-center rounded-panel border-2 border-ink-soft bg-ink-soft text-signal"
                >
                  <Keyboard className="size-7" strokeWidth={1.75} />
                </span>
                <p className="mt-5 font-display text-2xl font-extrabold text-on-ink">
                  {COPY.stage.emptyTitle}
                </p>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-on-ink/70">
                  {COPY.stage.emptyText}
                </p>
              </div>
            ) : (
              <div className="relative mt-5">
                <div className="relative mx-auto max-w-sm p-3">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 size-8 rounded-tl-control border-t-4 border-l-4 border-signal"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-0 size-8 rounded-tr-control border-t-4 border-r-4 border-signal"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 size-8 rounded-bl-control border-b-4 border-l-4 border-signal"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 bottom-0 size-8 rounded-br-control border-r-4 border-b-4 border-signal"
                  />
                  <motion.div
                    key={`${currentLetter}-${index}`}
                    initial={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 14, scale: 0.96, rotate: -1.5 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.34,
                      ease: motionTokens.ease,
                    }}
                  >
                    <LetterReference
                      letter={currentEntry.letter}
                      imageSrc={currentEntry.imageSrc}
                      imageAlt={formatCopy(COPY.stage.imageLabel, { letter: currentEntry.letter })}
                      imageLabel={COPY.stage.imageLabel}
                      fallbackText={formatCopy(COPY.stage.missingAsset, {
                        letter: currentEntry.letter,
                      })}
                      ready={currentEntry.status === "ready"}
                      priority
                      className="border-ink-soft bg-ink-deep"
                    />
                  </motion.div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-4">
                  <p className="font-display text-5xl leading-none font-extrabold text-signal md:text-6xl">
                    {currentLetter}
                  </p>
                  <p className="max-w-[18ch] text-right text-sm text-on-ink/70">
                    {formatCopy(COPY.stage.activeLabel, { letter: currentLetter })}
                  </p>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-pill bg-ink-soft">
                  <motion.div
                    className="h-full origin-left rounded-pill bg-signal"
                    initial={false}
                    animate={{ scaleX: progress / 100 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.25,
                      ease: motionTokens.ease,
                    }}
                  />
                </div>

                <p className="sr-only" aria-live="polite">
                  {formatCopy(COPY.stage.announced, {
                    letter: currentLetter,
                    current: index + 1,
                    total,
                  })}
                  {finished ? ` ${COPY.stage.done}` : ""}
                </p>
              </div>
            )}
          </section>
        </Reveal>
      </div>

      {total > 0 ? (
        <Reveal variant="rise" delay={0.1} className="mt-6">
          <section
            aria-label={COPY.sequence.label}
            className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
                {COPY.sequence.label}
              </h2>
              {finished ? (
                <p role="status" className="text-sm font-medium text-success">
                  {COPY.stage.done}
                </p>
              ) : null}
            </div>
            <div className="mt-4 flex flex-wrap items-start gap-x-5 gap-y-3">
              {groupedWords.map((group) => (
                <div key={`${group.word}-${group.offset}`} className="flex flex-wrap gap-2">
                  {Array.from(group.word).map((letter, letterIndex) => {
                    const globalIndex = group.offset + letterIndex;
                    const active = globalIndex === index;
                    const passed = globalIndex < index;
                    return (
                      <button
                        key={`${letter}-${globalIndex}`}
                        type="button"
                        onClick={() => handleSelectLetter(globalIndex)}
                        aria-label={formatCopy(COPY.sequence.letterAria, { letter })}
                        aria-current={active ? "true" : undefined}
                        className={cn(
                          "flex size-12 cursor-pointer items-center justify-center rounded-control border-2 font-display text-xl font-extrabold transition-all duration-200 ease-expo focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal",
                          active
                            ? "-translate-y-0.5 border-ink bg-signal text-on-signal shadow-hard"
                            : passed
                              ? "border-success/60 bg-success/15 text-fg"
                              : "border-border bg-surface-2 text-fg hover:border-signal",
                        )}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>
        </Reveal>
      ) : null}
    </Container>
  );
}
