"use client";

import { ArrowLeft, ArrowRight, BookOpenCheck, Check, Hand, Info, Sparkles } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { dictionaryContent } from "@/content/id/dictionary";
import type { LetterEntry } from "@/content/id/letters.schema";
import { useLearnStore } from "@/features/learn/data/learn-store";
import { useLearnHydrated } from "@/features/learn/hooks/use-learn-hydrated";
import { LetterReference } from "@/features/learn/ui/letter-reference";
import { formatCopy } from "@/lib/format";

const COPY = dictionaryContent;

export interface DictionaryDetailProps {
  letter: LetterEntry;
  similar: readonly LetterEntry[];
}

export function DictionaryDetail({ letter, similar }: DictionaryDetailProps) {
  const hydrated = useLearnHydrated();
  const learnedLetters = useLearnStore((state) => state.progress.learnedLetters);
  const setLetterLearned = useLearnStore((state) => state.setLetterLearned);
  const isLearned = learnedLetters.includes(letter.slug);
  const ready = letter.status === "ready";

  return (
    <Container className="pt-28 pb-20 md:pt-32">
      <Link
        href="/dictionary"
        prefetch={false}
        className="inline-flex min-h-12 items-center gap-2 rounded-control text-sm font-medium text-fg-muted underline-offset-4 hover:text-fg hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {COPY.detail.back}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-start">
        <Reveal variant="slide-right" delay={0.04} className="mx-auto w-full max-w-md">
          <LetterReference
            letter={letter.letter}
            imageSrc={letter.imageSrc}
            imageAlt={letter.imageAlt}
            imageLabel={COPY.detail.referenceLabel}
            fallbackText={COPY.detail.missingAsset}
            ready={ready}
            priority
          />
        </Reveal>

        <Reveal
          variant="slide-left"
          delay={0.1}
          className="rounded-panel border border-border bg-surface p-5 shadow-card transition-[border-color,box-shadow] duration-300 hover:border-border-strong hover:shadow-lift md:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
                {COPY.page.eyebrow}
              </p>
              <h1 className="mt-1 font-display text-6xl font-extrabold tracking-tight text-fg md:text-7xl">
                {letter.letter}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {letter.dynamic ? <Badge tone="signal">{COPY.card.dynamicBadge}</Badge> : null}
              {hydrated && isLearned ? (
                <Badge tone="success" icon={Check}>
                  {COPY.card.learnedBadge}
                </Badge>
              ) : (
                <Badge tone="neutral">{COPY.card.notLearnedBadge}</Badge>
              )}
            </div>
          </div>

          <dl className="mt-6 grid gap-4">
            <div>
              <dt className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
                {COPY.detail.shapeLabel}
              </dt>
              <dd className="mt-1 text-base leading-relaxed text-fg">{letter.description}</dd>
            </div>
            <div>
              <dt className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
                {COPY.detail.handCountLabel}
              </dt>
              <dd className="mt-1 flex items-center gap-2 text-base text-fg">
                <Hand aria-hidden="true" className="size-4 text-signal-text" />
                {formatCopy(COPY.detail.handCountValue, { count: letter.handCount })}
              </dd>
            </div>
          </dl>

          {letter.dynamic ? (
            <p className="mt-5 flex items-start gap-2 rounded-control border border-signal/60 bg-signal/10 px-4 py-3 text-sm leading-relaxed text-fg">
              <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-signal-text" />
              <span>{COPY.detail.dynamicNote}</span>
            </p>
          ) : null}

          {!ready ? (
            <p className="mt-5 flex items-start gap-2 rounded-control border border-border bg-surface-2 px-4 py-3 text-sm text-fg-muted">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{COPY.detail.missingAsset}</span>
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/learn/${letter.slug}`}
              prefetch={false}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control border-2 border-ink bg-signal px-5 text-sm font-semibold text-on-signal shadow-hard transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              {COPY.detail.practice}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Button
              variant="secondary"
              size="md"
              magnetic={false}
              disabled={!hydrated}
              onClick={() => setLetterLearned(letter.slug, !isLearned)}
            >
              <BookOpenCheck aria-hidden="true" className="size-4" />
              {isLearned ? COPY.detail.markUnlearned : COPY.detail.markLearned}
            </Button>
          </div>
        </Reveal>
      </div>

      <section className="mt-10" aria-labelledby="similar-heading">
        <Reveal variant="rise" delay={0.06}>
          <h2
            id="similar-heading"
            className="font-display text-2xl font-extrabold tracking-tight text-fg"
          >
            {COPY.detail.relatedTitle}
          </h2>
          {similar.length === 0 ? (
            <p className="mt-3 text-sm text-fg-muted">{COPY.detail.noSimilar}</p>
          ) : (
            <ul className="mt-4 flex flex-wrap gap-3">
              {similar.map((item, index) => (
                <Reveal as="li" key={item.slug} variant="scale" delay={Math.min(index, 6) * 0.05}>
                  <Link
                    href={`/dictionary/${item.slug}`}
                    prefetch={false}
                    className="inline-flex min-h-14 items-center gap-3 rounded-card border-2 border-border bg-surface px-4 text-fg shadow-card transition-[border-color,transform,box-shadow] duration-300 ease-expo hover:-translate-y-0.5 hover:border-signal hover:shadow-lift focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
                  >
                    <span className="font-display text-2xl font-extrabold">{item.letter}</span>
                    <span className="text-sm text-fg-muted">{item.description}</span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          )}
        </Reveal>
      </section>
    </Container>
  );
}
