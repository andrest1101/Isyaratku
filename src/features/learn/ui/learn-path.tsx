"use client";

import { ArrowRight, BookOpen, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { learnContent } from "@/content/id/learn";
import { useLearnStore } from "@/features/learn/data/learn-store";
import { getNextAvailableLesson } from "@/features/learn/domain/progress";
import { useLearnHydrated } from "@/features/learn/hooks/use-learn-hydrated";

import { BadgesPanel } from "./badges-panel";
import { LearnHeader } from "./learn-header";
import { ProgressPath } from "./progress-path";

export function LearnPath() {
  const hydrated = useLearnHydrated();
  const progress = useLearnStore((state) => state.progress);
  const copy = learnContent.page;

  return (
    <Container className="pt-28 pb-20 md:pt-32">
      <Reveal as="header" variant="slide-right" className="max-w-3xl">
        <p className="font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
          {copy.eyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-fg md:text-6xl">
          {copy.title}
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-fg-muted">{copy.subtitle}</p>
      </Reveal>

      {!hydrated ? (
        <p className="mt-10 text-fg-muted" role="status" aria-live="polite">
          {copy.loading}
        </p>
      ) : (
        <div className="mt-8 grid gap-8">
          <Reveal variant="scale" delay={0.06}>
            <LearnHeader progress={progress} />
          </Reveal>

          {(() => {
            const nextLesson = getNextAvailableLesson(progress);
            return (
              <>
                <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
                  <Reveal variant="slide-right" delay={0.08} className="min-w-0">
                    <ProgressPath progress={progress} nextLesson={nextLesson} />
                  </Reveal>
                  <aside className="grid gap-5 lg:sticky lg:top-24">
                    <Reveal
                      as="section"
                      variant="slide-left"
                      delay={0.14}
                      className="rounded-panel border-2 border-ink bg-signal p-5 text-on-signal shadow-hard md:p-6"
                    >
                      <span
                        aria-hidden="true"
                        className="flex size-11 items-center justify-center rounded-control border-2 border-ink bg-surface text-fg"
                      >
                        <BookOpen className="size-5" strokeWidth={1.75} />
                      </span>
                      <h2 className="mt-4 font-display text-2xl font-extrabold">
                        {nextLesson ? learnContent.path.continueStep : learnContent.path.firstStep}
                      </h2>
                      {nextLesson ? (
                        <Link
                          href={`/learn/${nextLesson.lessonId}`}
                          prefetch={false}
                          className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-control border-2 border-ink bg-surface px-5 text-sm font-semibold text-fg shadow-hard transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none"
                        >
                          {learnContent.path.actionContinue}
                          <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                      ) : (
                        <p className="mt-3 text-sm leading-relaxed text-on-signal/85">
                          {learnContent.units[6]?.description}
                        </p>
                      )}
                    </Reveal>

                    <Reveal
                      variant="fade"
                      delay={0.2}
                      className="flex items-start gap-2 rounded-card border border-border bg-surface-2 px-4 py-3 text-sm text-fg-muted"
                    >
                      <ShieldCheck
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-success"
                      />
                      <span>{copy.privacyNote}</span>
                    </Reveal>
                  </aside>
                </div>

                <Reveal variant="rise" delay={0.1}>
                  <BadgesPanel progress={progress} />
                </Reveal>
              </>
            );
          })()}
        </div>
      )}
    </Container>
  );
}
