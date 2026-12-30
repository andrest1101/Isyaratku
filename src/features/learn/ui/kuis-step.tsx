"use client";

import { AlertTriangle, Check, Eye } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { LetterTile } from "@/components/ui/letter-tile";
import type { LetterEntry } from "@/content/id/letters.schema";
import { learnContent } from "@/content/id/learn";
import { createQuizQuestions, type QuizQuestion } from "@/features/learn/domain/quiz";
import { vibrate } from "@/lib/feedback/feedback";
import { formatCopy } from "@/lib/format";
import { cn } from "@/lib/utils";

import { LetterReference } from "./letter-reference";

export interface KuisStepProps {
  letter: LetterEntry;
  letters: readonly LetterEntry[];
  onComplete: (correctFirstTry: number, total: number) => void;
}

const COPY = learnContent.lesson.quiz;

function pickFeedback(list: readonly string[], index: number): string {
  if (list.length === 0) return "";
  return list[index % list.length] ?? "";
}

function AnswerReveal({ target }: { target: LetterEntry }) {
  return (
    <div className="mt-5 flex items-center gap-4 rounded-card border border-border bg-surface-2 p-4">
      <div className="w-20 shrink-0">
        <LetterReference
          letter={target.letter}
          imageSrc={target.imageSrc}
          imageAlt={target.imageAlt}
          imageLabel={COPY.referenceLabel}
          fallbackText={target.description}
          ready={target.status === "ready"}
          className="rounded-control"
        />
      </div>
      <div>
        <p className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
          {formatCopy(COPY.referenceLabel, { letter: target.letter })}
        </p>
        <div className="mt-1 w-12">
          <LetterTile letter={target.letter} size="sm" status="learned" interactive={false} />
        </div>
      </div>
    </div>
  );
}

export function KuisStep({ letter, letters, onComplete }: KuisStepProps) {
  const [questions] = useState<QuizQuestion[]>(() => createQuizQuestions(letter.slug, letters));
  const [questionIndex, setQuestionIndex] = useState(0);
  const [wrongOptions, setWrongOptions] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [mistakeOnQuestion, setMistakeOnQuestion] = useState(false);
  const [correctFirstTry, setCorrectFirstTry] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);

  const total = questions.length;
  const question = questions[questionIndex];

  if (!question) {
    return (
      <div className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6">
        <p className="text-fg-muted">{learnContent.page.loading}</p>
        <Button className="mt-4" onClick={() => onComplete(0, Math.max(1, total))}>
          {COPY.finish}
        </Button>
      </div>
    );
  }

  const currentQuestion: QuizQuestion = question;
  const target = currentQuestion.target;
  const targetEntry = letters.find((item) => item.letter === target.letter) ?? letter;
  const isLast = questionIndex === total - 1;
  const feedbackList = solved ? COPY.correctFeedback : COPY.incorrectFeedback;
  const feedbackText = solved
    ? formatCopy(pickFeedback(feedbackList, questionIndex), { letter: target.letter })
    : pickFeedback(feedbackList, questionIndex + wrongCount);

  function handleSelectOption(optionLetter: string): void {
    if (solved) return;
    if (optionLetter === currentQuestion.answerLetter) {
      setSolved(true);
      if (!mistakeOnQuestion) {
        setCorrectFirstTry((current) => current + 1);
        vibrate(12);
      }
      return;
    }
    setWrongOptions((current) =>
      current.includes(optionLetter) ? current : [...current, optionLetter],
    );
    setMistakeOnQuestion(true);
    setWrongCount((current) => current + 1);
    vibrate([14, 40, 14]);
  }

  function handleNext(): void {
    if (!solved) return;
    if (isLast) {
      onComplete(correctFirstTry, total);
      return;
    }
    setQuestionIndex((current) => current + 1);
    setWrongOptions([]);
    setSolved(false);
    setMistakeOnQuestion(false);
  }

  const prompt =
    currentQuestion.kind === "image-to-letter"
      ? COPY.promptImageToLetter
      : formatCopy(COPY.promptLetterToImage, { letter: target.letter });

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] lg:items-start">
      <div className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-label tracking-[0.14em] text-signal-text uppercase">
            {formatCopy(COPY.questionCount, { current: questionIndex + 1, total })}
          </p>
          <p className="font-mono text-xs text-fg-muted">
            {formatCopy(COPY.scoreLabel, { correct: correctFirstTry, total })}
          </p>
        </div>

        <h2 className="mt-3 font-display text-2xl font-bold text-fg md:text-3xl">{prompt}</h2>

        {currentQuestion.kind === "image-to-letter" ? (
          <>
            <div className="mx-auto mt-5 w-full max-w-xs">
              <LetterReference
                letter={targetEntry.letter}
                imageSrc={targetEntry.imageSrc}
                imageAlt={COPY.imageQuestionAlt}
                imageLabel={COPY.imageQuestionAlt}
                fallbackText={targetEntry.description}
                ready={targetEntry.status === "ready"}
              />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3" role="group" aria-label={prompt}>
              {currentQuestion.options.map((option) => {
                const isWrong = wrongOptions.includes(option.letter);
                return (
                  <button
                    key={option.letter}
                    type="button"
                    disabled={solved || isWrong}
                    aria-label={formatCopy(COPY.optionLetterAria, { letter: option.letter })}
                    onClick={() => handleSelectOption(option.letter)}
                    className={cn(
                      "flex min-h-20 items-center justify-center rounded-card border-2 font-display text-4xl font-extrabold text-fg transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal",
                      isWrong
                        ? "border-danger/50 bg-danger/10 text-fg-muted line-through"
                        : "border-border bg-surface-2 hover:border-signal disabled:opacity-60",
                    )}
                  >
                    {option.letter}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="mt-5 flex items-center gap-4">
              <div className="w-20 shrink-0">
                <LetterTile letter={target.letter} size="md" status="active" interactive={false} />
              </div>
              <p className="font-display text-4xl font-extrabold text-fg">{target.letter}</p>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3" role="group" aria-label={prompt}>
              {currentQuestion.options.map((option) => {
                const isWrong = wrongOptions.includes(option.letter);
                const optionEntry = letters.find((item) => item.letter === option.letter) ?? letter;
                return (
                  <button
                    key={option.letter}
                    type="button"
                    disabled={solved || isWrong}
                    aria-label={formatCopy(COPY.optionImageAria, { letter: option.letter })}
                    onClick={() => handleSelectOption(option.letter)}
                    className={cn(
                      "relative rounded-card border-2 p-1 transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal",
                      isWrong
                        ? "border-danger/50 bg-danger/10 opacity-60"
                        : "border-border bg-surface-2 hover:border-signal disabled:opacity-60",
                    )}
                  >
                    <LetterReference
                      letter={optionEntry.letter}
                      imageSrc={optionEntry.imageSrc}
                      imageAlt={option.imageAlt}
                      imageLabel={COPY.optionImageAria}
                      fallbackText={optionEntry.description}
                      ready={optionEntry.status === "ready"}
                      className="rounded-control"
                    />
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="mt-5" aria-live="polite">
          {solved || mistakeOnQuestion ? (
            <p
              className={cn(
                "flex items-start gap-2 rounded-control border px-4 py-3 text-sm font-medium text-fg",
                solved ? "border-success/60 bg-success/15" : "border-danger/50 bg-danger/10",
              )}
            >
              {solved ? (
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
              ) : (
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
              )}
              <span>{feedbackText}</span>
            </p>
          ) : null}
        </div>

        {solved || mistakeOnQuestion ? <AnswerReveal target={targetEntry} /> : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={handleNext} disabled={!solved}>
            {isLast ? COPY.finish : COPY.next}
          </Button>
        </div>
      </div>

      <aside className="rounded-panel border border-border bg-surface p-5 shadow-card">
        <h3 className="flex items-center gap-2 font-display text-lg font-bold text-fg">
          <Eye aria-hidden="true" className="size-5 text-signal-text" />
          {learnContent.lesson.steps.kuis.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">{COPY.promptImageToLetter}</p>
        <p className="mt-3 text-sm leading-relaxed text-fg-muted">
          {learnContent.page.privacyNote}
        </p>
        <div className="mt-4 flex gap-1.5" aria-hidden="true">
          {questions.map((item, index) => (
            <span
              key={item.id}
              className={cn(
                "h-2 flex-1 rounded-pill",
                index < questionIndex
                  ? "bg-success"
                  : index === questionIndex
                    ? "bg-signal"
                    : "bg-border",
              )}
            />
          ))}
        </div>
      </aside>
    </div>
  );
}
