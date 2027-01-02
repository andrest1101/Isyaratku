"use client";

import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  Library,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Container } from "@/components/ui/container";
import { gameConfig } from "@/config/game.config";
import { gameContent } from "@/content/id/game";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import type { LetterEntry } from "@/content/id/letters.schema";
import {
  calculateScore,
  createGameQuestions,
  isCorrectAnswer,
  pickFeedback,
  resolveQuestionProgress,
  resolveResultTier,
  type GameLetter,
  type GameQuestion,
  type QuestionStatus,
} from "@/features/game/domain/quiz-game";
import { LetterReference } from "@/features/learn/ui/letter-reference";
import { fireConfetti, vibrate } from "@/lib/feedback/feedback";
import { formatCopy } from "@/lib/format";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

const COPY = gameContent;

type Phase = "idle" | "playing" | "result";

const QUESTION_STATUS_CLASS: Record<QuestionStatus, string> = {
  correct: "bg-success",
  incorrect: "bg-danger",
  current: "bg-signal",
  unanswered: "bg-border",
};

function questionStatusLabel(status: QuestionStatus): string {
  switch (status) {
    case "correct":
      return COPY.question.correctLabel;
    case "incorrect":
      return COPY.question.wrongLabel;
    case "current":
      return COPY.question.currentLabel;
    case "unanswered":
      return COPY.question.unansweredLabel;
  }
}

function createNextSeed(previous: number): number {
  const next = (previous + 1 + (Date.now() % 100_000)) % 2_147_483_647;
  return next === 0 ? 1 : next;
}

interface GuessGameProps {
  letters: readonly LetterEntry[];
}

function toGameLetters(letters: readonly LetterEntry[]): GameLetter[] {
  return letters.map((entry) => ({
    letter: entry.letter,
    slug: entry.slug,
    imageSrc: entry.imageSrc,
    imageAlt: entry.imageAlt,
    status: entry.status,
  }));
}

export function GuessGame({ letters }: GuessGameProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [seed, setSeed] = useState(1);
  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[]>([]);
  const [unavailable, setUnavailable] = useState(false);

  const pool = toGameLetters(letters);
  const readyCount = pool.filter((letter) => letter.status === "ready").length;
  const question = questions[questionIndex];
  const selected = answers[questionIndex] ?? null;
  const answered = selected !== null;
  const isLast = questionIndex === questions.length - 1;
  const score = calculateScore(questions, answers);
  const questionProgress = resolveQuestionProgress(questions, answers, questionIndex);
  const resultTier = resolveResultTier(score.correctCount, score.total);
  const resultMessage =
    resultTier === "high"
      ? COPY.result.messageHigh
      : resultTier === "mid"
        ? COPY.result.messageMid
        : COPY.result.messageLow;

  function startGame(): void {
    const nextSeed = createNextSeed(seed);
    const nextQuestions = createGameQuestions(pool, { seed: nextSeed });
    if (nextQuestions.length === 0) {
      setUnavailable(true);
      return;
    }
    setSeed(nextSeed);
    setQuestions(nextQuestions);
    setAnswers(Array.from({ length: nextQuestions.length }, () => null));
    setQuestionIndex(0);
    setUnavailable(false);
    setPhase("playing");
  }

  function handleSelect(letter: string): void {
    if (!question || answered) {
      return;
    }
    const nextAnswers = [...answers];
    nextAnswers[questionIndex] = letter;
    setAnswers(nextAnswers);
    if (isCorrectAnswer(question, letter)) {
      vibrate(12);
    } else {
      vibrate([14, 40, 14]);
    }
  }

  function handleNext(): void {
    if (!question || !answered) {
      return;
    }
    if (isLast) {
      setPhase("result");
      if (resolveResultTier(score.correctCount, score.total) === "high") {
        void fireConfetti();
      }
      return;
    }
    setQuestionIndex((current) => current + 1);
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

      {phase === "idle" ? (
        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
          <div className="grid gap-4 sm:grid-cols-2">
            <motion.article
              initial={panelMotion?.initial ?? { opacity: 0, y: 18 }}
              animate={panelMotion?.animate ?? { opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: motionTokens.ease }}
              className="rounded-panel border-2 border-ink bg-signal p-5 text-on-signal shadow-hard md:p-6"
            >
              <span
                aria-hidden="true"
                className="flex size-12 items-center justify-center rounded-control border-2 border-ink bg-surface text-fg"
              >
                <Sparkles className="size-5" strokeWidth={1.9} />
              </span>
              <h2 className="mt-5 font-display text-2xl font-extrabold">
                {COPY.modes.activeTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-on-signal/85">
                {COPY.modes.activeText}
              </p>
            </motion.article>

            <motion.article
              initial={panelMotion?.initial ?? { opacity: 0, y: 18 }}
              animate={panelMotion?.animate ?? { opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: motionTokens.ease, delay: 0.06 }}
              className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-control border-2 border-border bg-surface-2 text-fg-muted"
                >
                  <Lock className="size-5" strokeWidth={1.9} />
                </span>
                <Badge tone="neutral">{COPY.modes.pendingBadge}</Badge>
              </div>
              <h2 className="mt-5 font-display text-2xl font-extrabold text-fg">
                {COPY.modes.pendingTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{COPY.modes.pendingText}</p>
            </motion.article>
          </div>

          <motion.section
            aria-labelledby="game-start-heading"
            initial={panelMotion?.initial ?? { opacity: 0, x: 24 }}
            animate={panelMotion?.animate ?? { opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: motionTokens.ease, delay: 0.08 }}
            className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
          >
            <h2 id="game-start-heading" className="font-display text-2xl font-extrabold text-fg">
              {COPY.start.title}
            </h2>
            <p className="mt-2 text-base leading-relaxed text-fg-muted">
              {formatCopy(COPY.start.body, {
                count: gameConfig.questionCount,
                total: readyCount,
              })}
            </p>

            <h3 className="mt-5 font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
              {COPY.start.rulesLabel}
            </h3>
            <ol className="mt-2 flex flex-col gap-2">
              {COPY.start.rules.map((rule, index) => (
                <li key={rule} className="flex items-start gap-3 text-sm text-fg">
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center rounded-pill border border-border bg-surface-2 font-mono text-xs font-semibold text-fg"
                  >
                    {index + 1}
                  </span>
                  <span className="pt-0.5">{rule}</span>
                </li>
              ))}
            </ol>

            {unavailable ? (
              <p
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-control border border-danger/50 bg-danger/10 px-4 py-3 text-sm font-medium text-fg"
              >
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
                <span>{COPY.start.unavailable}</span>
              </p>
            ) : null}

            <Button className="mt-6" onClick={startGame} magnetic={false}>
              <Play aria-hidden="true" className="size-4" />
              {COPY.start.action}
            </Button>
          </motion.section>
        </div>
      ) : null}

      {phase === "playing" && question ? (
        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:items-start">
          <motion.section
            key={question.id}
            aria-labelledby="game-question-heading"
            initial={panelMotion?.initial ?? { opacity: 0, y: 18, rotateX: 4 }}
            animate={panelMotion?.animate ?? { opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.36, ease: motionTokens.ease }}
            className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-label tracking-[0.14em] text-signal-text uppercase">
                {formatCopy(COPY.question.count, {
                  current: questionIndex + 1,
                  total: questions.length,
                })}
              </p>
              <p className="font-mono text-xs text-fg-muted">
                {COPY.question.scoreLabel}:{" "}
                <span className="font-semibold text-fg">{score.score}</span>
              </p>
            </div>

            <h2
              id="game-question-heading"
              className="mt-3 font-display text-2xl font-extrabold text-fg md:text-3xl"
            >
              {COPY.question.prompt}
            </h2>

            <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,240px)_minmax(0,1fr)] md:items-start">
              <div className="relative mx-auto w-full max-w-[240px] p-2">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 size-6 rounded-tl-control border-t-4 border-l-4 border-signal"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 size-6 rounded-tr-control border-t-4 border-r-4 border-signal"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 size-6 rounded-bl-control border-b-4 border-l-4 border-signal"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 size-6 rounded-br-control border-r-4 border-b-4 border-signal"
                />
                <LetterReference
                  letter={question.target.letter}
                  imageSrc={question.target.imageSrc}
                  imageAlt={COPY.question.imageAlt}
                  imageLabel={COPY.question.imageAlt}
                  fallbackText={COPY.start.unavailable}
                  ready={question.target.status === "ready"}
                  priority
                />
              </div>

              <div
                role="group"
                aria-labelledby="game-question-heading"
                className="grid grid-cols-2 gap-3"
              >
                {question.options.map((option, optionIndex) => {
                  const isAnswer = option.letter === question.answerLetter;
                  const isSelected = selected === option.letter;
                  const showCorrect = answered && isAnswer;
                  const showWrong = answered && isSelected && !isAnswer;
                  return (
                    <motion.button
                      key={option.letter}
                      type="button"
                      disabled={answered}
                      aria-label={formatCopy(COPY.question.optionAria, {
                        letter: option.letter,
                      })}
                      onClick={() => handleSelect(option.letter)}
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.26,
                        ease: motionTokens.ease,
                        delay: reducedMotion ? 0 : optionIndex * 0.05,
                      }}
                      className={cn(
                        "flex min-h-20 cursor-pointer items-center justify-center gap-2 rounded-card border-2 font-display text-4xl font-extrabold text-fg transition-[border-color,background-color,transform,box-shadow] duration-200 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal disabled:cursor-default",
                        showCorrect
                          ? "border-success bg-success/15"
                          : showWrong
                            ? "border-danger/60 bg-danger/10 text-fg-muted line-through"
                            : answered
                              ? "border-border bg-surface-2 opacity-55"
                              : "border-border bg-surface-2 hover:-translate-y-0.5 hover:border-signal hover:bg-surface hover:shadow-card",
                      )}
                    >
                      {option.letter}
                      {showCorrect ? (
                        <Check aria-hidden="true" className="size-5 text-success" />
                      ) : null}
                      {showWrong ? (
                        <AlertTriangle aria-hidden="true" className="size-5 text-danger" />
                      ) : null}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5" aria-live="polite">
              {answered ? (
                <p
                  className={cn(
                    "flex items-start gap-2 rounded-control border px-4 py-3 text-sm font-medium text-fg",
                    selected === question.answerLetter
                      ? "border-success/60 bg-success/15"
                      : "border-danger/50 bg-danger/10",
                  )}
                >
                  {selected === question.answerLetter ? (
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
                  ) : (
                    <AlertTriangle
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-danger"
                    />
                  )}
                  <span>
                    {selected === question.answerLetter
                      ? pickFeedback(COPY.feedback.correct, questionIndex)
                      : `${pickFeedback(COPY.feedback.incorrect, questionIndex)} ${formatCopy(
                          COPY.feedback.correctAnswer,
                          { letter: question.answerLetter },
                        )}`}
                  </span>
                </p>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={handleNext} disabled={!answered} magnetic={false}>
                {isLast ? COPY.feedback.finish : COPY.feedback.next}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </motion.section>

          <aside className="rounded-panel border border-border bg-surface p-5 shadow-card">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-fg">
              <Sparkles aria-hidden="true" className="size-5 text-signal-text" />
              {COPY.modes.activeTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{COPY.modes.activeText}</p>
            <ol aria-label={COPY.question.progressLabel} className="mt-4 flex gap-1.5">
              {questionProgress.map((item, index) => (
                <li
                  key={item.questionId}
                  aria-label={formatCopy(COPY.question.progressItem, {
                    current: index + 1,
                    status: questionStatusLabel(item.status),
                  })}
                  data-status={item.status}
                  className="flex flex-1"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2 w-full rounded-pill transition-colors duration-300",
                      QUESTION_STATUS_CLASS[item.status],
                    )}
                  />
                </li>
              ))}
            </ol>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-muted">
              <span className="inline-flex items-center gap-1.5">
                <Check aria-hidden="true" className="size-3.5 text-success" strokeWidth={2.5} />
                {COPY.question.correctLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <AlertTriangle
                  aria-hidden="true"
                  className="size-3.5 text-danger"
                  strokeWidth={2.25}
                />
                {COPY.question.wrongLabel}
              </span>
            </div>
          </aside>
        </div>
      ) : null}

      {phase === "result" ? (
        <motion.section
          aria-labelledby="game-result-heading"
          initial={panelMotion?.initial ?? { opacity: 0, y: 24, scale: 0.97 }}
          animate={panelMotion?.animate ?? { opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: motionTokens.ease }}
          className="relative mx-auto mt-10 max-w-2xl overflow-hidden rounded-panel border-2 border-ink bg-ink p-6 text-center text-on-ink shadow-hard md:p-10 dark:border-ink-soft"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-pill bg-signal/20 blur-3xl"
          />
          <div className="relative">
            <span
              aria-hidden="true"
              className="mx-auto flex size-16 items-center justify-center rounded-panel border-2 border-ink bg-signal text-on-signal"
            >
              <Trophy className="size-7" strokeWidth={2} />
            </span>
            <h2
              id="game-result-heading"
              className="mt-5 font-display text-4xl font-extrabold text-on-ink md:text-5xl"
            >
              {COPY.result.title}
            </h2>
            <p className="mt-4 font-mono text-label tracking-[0.14em] text-signal uppercase">
              {COPY.result.scoreLabel}
            </p>
            <p className="mt-1 font-display text-5xl font-extrabold text-signal md:text-6xl">
              {formatCopy(COPY.result.scoreValue, {
                score: score.score,
                max: score.maxScore,
              })}
            </p>
            <p className="mt-3 text-base text-on-ink/80">
              {formatCopy(COPY.result.correctLabel, {
                correct: score.correctCount,
                total: score.total,
              })}
            </p>
            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-on-ink/75">
              {resultMessage}
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button onClick={startGame} magnetic={false}>
                <RotateCcw aria-hidden="true" className="size-4" />
                {COPY.result.replay}
              </Button>
              <Link
                href="/learn"
                prefetch={false}
                className={cn(buttonVariants({ variant: "secondary" }), "text-on-ink")}
              >
                <BookOpen aria-hidden="true" className="size-4" />
                {COPY.result.learn}
              </Link>
              <Link
                href="/dictionary"
                prefetch={false}
                className={cn(buttonVariants({ variant: "ghost" }), "text-on-ink")}
              >
                <Library aria-hidden="true" className="size-4" />
                {COPY.result.dictionary}
              </Link>
            </div>
          </div>
        </motion.section>
      ) : null}
    </Container>
  );
}
