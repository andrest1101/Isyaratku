"use client";

import { Maximize2, RotateCw, Siren } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { landingContent } from "@/content/id/landing";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { MagneticLink } from "@/features/landing/ui/magnetic-link";
import { motionTokens } from "@/lib/motion/tokens";

const content = landingContent.emergency;

export function EmergencyTeaser() {
  const reducedMotion = usePrefersReducedMotion();
  const [flipped, setFlipped] = useState(false);

  return (
    <section id="darurat" aria-labelledby="darurat-title" className="relative py-20 md:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading
            id="darurat-title"
            eyebrow={content.eyebrow}
            title={content.title}
            description={content.body}
            reveal
          />

          <Reveal variant="rise" delay={0.18}>
            <p className="mt-6 inline-flex items-center gap-2.5 text-base font-medium text-fg">
              <span className="flex size-10 items-center justify-center rounded-pill border border-border bg-surface text-fg-muted">
                <RotateCw aria-hidden="true" size={18} strokeWidth={2} />
              </span>
              {content.hint}
            </p>

            <div className="mt-8">
              <MagneticLink href={content.cta.href} size="lg" withArrow>
                {content.cta.label}
              </MagneticLink>
            </div>
          </Reveal>
        </div>

        <Reveal variant="slide-left" delay={0.12} className="mx-auto w-full max-w-md">
          <div className="group relative [perspective:1400px]">
            <motion.div
              initial={false}
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={
                reducedMotion ? { duration: 0 } : { duration: 0.68, ease: motionTokens.ease }
              }
              className="relative h-[21rem] w-full [transform-style:preserve-3d] md:h-[23rem]"
            >
              <div
                aria-hidden={flipped ? "true" : undefined}
                className="absolute inset-0 flex flex-col justify-between rounded-panel border-2 border-ink bg-surface p-6 shadow-lift [backface-visibility:hidden] md:p-8"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-4 left-4 size-6 border-t-2 border-l-2 border-signal"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-4 right-4 size-6 border-t-2 border-r-2 border-signal"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-4 left-4 size-6 border-b-2 border-l-2 border-signal"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-4 bottom-4 size-6 border-r-2 border-b-2 border-signal"
                />

                <div className="flex items-center gap-3">
                  <Badge tone="danger" icon={Siren}>
                    {content.cardLabel}
                  </Badge>
                </div>

                <p className="max-w-[14ch] font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-fg md:text-5xl">
                  {content.phrase}
                </p>

                <p className="inline-flex items-center gap-2 font-mono text-label tracking-[0.12em] text-fg-muted uppercase">
                  <RotateCw aria-hidden="true" size={14} strokeWidth={2} />
                  {content.hint}
                </p>
              </div>

              <div
                aria-hidden={flipped ? undefined : "true"}
                style={{ transform: "rotateY(180deg)" }}
                className="absolute inset-0 flex flex-col justify-between rounded-panel border-2 border-ink bg-ink p-6 text-on-ink shadow-lift [backface-visibility:hidden] md:p-8"
              >
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-noise" />
                <span
                  aria-hidden="true"
                  className="absolute top-4 left-4 size-6 border-t-2 border-l-2 border-signal"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-4 right-4 size-6 border-t-2 border-r-2 border-signal"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-4 left-4 size-6 border-b-2 border-l-2 border-signal"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-4 bottom-4 size-6 border-r-2 border-b-2 border-signal"
                />

                <div className="relative flex items-center gap-3">
                  <Badge tone="signal" icon={Maximize2}>
                    {content.backBadge}
                  </Badge>
                </div>

                <p className="relative text-center font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-on-ink md:text-5xl">
                  {content.phrase}
                </p>

                <p className="relative text-center font-mono text-label tracking-[0.14em] text-signal uppercase">
                  {content.cardLabel}
                </p>
              </div>
            </motion.div>

            <button
              type="button"
              onClick={() => setFlipped((current) => !current)}
              aria-label={flipped ? content.flipToFrontLabel : content.flipToBackLabel}
              aria-pressed={flipped}
              className="absolute inset-0 z-20 cursor-pointer rounded-panel"
            />
          </div>

          <p className="sr-only" aria-live="polite">
            {flipped ? content.statusBack : content.statusFront}
          </p>
        </Reveal>
      </Container>
    </section>
  );
}
