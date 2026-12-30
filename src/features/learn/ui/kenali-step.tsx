"use client";

import { ArrowRight, Hand, Info, Sparkles } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { LetterEntry } from "@/content/id/letters.schema";
import { learnContent } from "@/content/id/learn";
import { formatCopy } from "@/lib/format";

import { LetterReference } from "./letter-reference";

export interface KenaliStepProps {
  letter: LetterEntry;
  onContinue: () => void;
}

export function KenaliStep({ letter, onContinue }: KenaliStepProps) {
  const copy = learnContent.lesson.kenali;
  const stepTitle = formatCopy(learnContent.lesson.steps.kenali.title, {
    letter: letter.letter,
  });
  const related = letter.similarTo ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <div className="mx-auto w-full max-w-md">
        <LetterReference
          letter={letter.letter}
          imageSrc={letter.imageSrc}
          imageAlt={letter.imageAlt}
          imageLabel={copy.referenceLabel}
          fallbackText={learnContent.lesson.kenali.descriptionLabel}
          ready={letter.status === "ready"}
          priority
        />
      </div>

      <div className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6">
        <h2 className="font-display text-2xl font-bold text-fg md:text-3xl">{stepTitle}</h2>

        <dl className="mt-5 grid gap-4">
          <div>
            <dt className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
              {copy.descriptionLabel}
            </dt>
            <dd className="mt-1 text-base leading-relaxed text-fg">{letter.description}</dd>
          </div>
          <div>
            <dt className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
              {copy.handCountLabel}
            </dt>
            <dd className="mt-1 flex items-center gap-2 text-base text-fg">
              <Hand aria-hidden="true" className="size-4 text-signal-text" />
              {formatCopy(copy.handCountValue, { count: letter.handCount })}
            </dd>
          </div>
          {related.length > 0 ? (
            <div>
              <dt className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
                {copy.similarLabel}
              </dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {related.map((similar) => (
                  <Link
                    key={similar}
                    href={`/dictionary/${similar.toLowerCase()}`}
                    prefetch={false}
                    className="inline-flex min-h-10 items-center rounded-pill border border-border bg-surface-2 px-3 font-display text-base font-bold text-fg underline-offset-4 hover:border-signal hover:underline"
                  >
                    {similar}
                  </Link>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>

        {letter.dynamic ? (
          <p className="mt-5 flex items-start gap-2 rounded-control border border-signal/60 bg-signal/10 px-4 py-3 text-sm leading-relaxed text-fg">
            <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-signal-text" />
            <span>{copy.dynamicNote}</span>
          </p>
        ) : null}

        <p className="mt-5 flex items-start gap-2 text-sm leading-relaxed text-fg-muted">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{learnContent.page.privacyNote}</span>
        </p>

        {letter.dynamic ? (
          <Badge tone="signal" className="mt-5">
            {learnContent.path.dynamicBadge}
          </Badge>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={onContinue}>
            {copy.startPractice}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
