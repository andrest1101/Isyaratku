"use client";

import { BookOpen, ClipboardCheck, Clock, Hand, Sparkles, type LucideIcon } from "lucide-react";
import { motion, useInView } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Counter } from "@/components/motion/counter";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { LetterTile } from "@/components/ui/letter-tile";
import { SectionHeading } from "@/components/ui/section-heading";
import { landingContent } from "@/content/id/landing";
import { MagneticLink } from "@/features/landing/ui/magnetic-link";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { formatCopy } from "@/lib/format";
import { motionTokens } from "@/lib/motion/tokens";

const content = landingContent.learnPreview;
const PATH = "M 40 150 C 120 150 120 100 190 100 S 280 52 350 52";
const NODE_POSITIONS = [
  { left: "10%", top: "75%" },
  { left: "47.5%", top: "50%" },
  { left: "87.5%", top: "26%" },
] as const;
const NODE_ICONS: LucideIcon[] = [BookOpen, Hand, ClipboardCheck];
const FAN_ROTATIONS = [-7, 0, 7] as const;
const FAN_OFFSETS = [6, 0, 6] as const;
const LETTER_CYCLE_MS = 2100;

function StackedLetter({
  letter,
  index,
  activeIndex,
  reduced,
}: {
  letter: string;
  index: number;
  activeIndex: number;
  reduced: boolean;
}) {
  const isActive = index === activeIndex;
  const isLearned = index < activeIndex;
  const baseRotation = FAN_ROTATIONS[index] ?? 0;
  const baseOffset = FAN_OFFSETS[index] ?? 0;
  const status = isActive ? "active" : isLearned ? "learned" : "default";

  return (
    <motion.div
      initial={reduced ? false : { y: baseOffset + 18, rotate: baseRotation * 0.4 }}
      animate={{
        y: isActive ? baseOffset - 10 : baseOffset,
        rotate: isActive ? baseRotation - 1.5 : baseRotation,
        scale: isActive ? 1.04 : 1,
      }}
      transition={
        reduced ? { duration: 0 } : { type: "spring", stiffness: 190, damping: 20, mass: 0.75 }
      }
      className="relative w-20 shrink-0 md:w-24"
    >
      <Link
        href={`/dictionary/${letter.toLowerCase()}`}
        prefetch={false}
        aria-label={formatCopy(content.letterLinkAria, { letter })}
        className="block rounded-card transition-transform duration-300 ease-expo group-hover/letters:-translate-y-2 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-signal"
      >
        <LetterTile letter={letter} status={status} size="md" />
      </Link>
    </motion.div>
  );
}

export function LearnPreview() {
  const reduced = usePrefersReducedMotion();
  const stackRef = useRef<HTMLDivElement>(null);
  const stackInView = useInView(stackRef, { amount: 0.3 });
  const [activeIndex, setActiveIndex] = useState(1);
  const letters = content.referenceLetters.slice(0, 3);

  useEffect(() => {
    if (reduced || !stackInView) {
      return;
    }

    const id = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % letters.length);
    }, LETTER_CYCLE_MS);

    return () => window.clearInterval(id);
  }, [letters.length, reduced, stackInView]);

  return (
    <section id="belajar" aria-labelledby="belajar-title" className="relative py-20 md:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading
            id="belajar-title"
            eyebrow={content.eyebrow}
            title={content.title}
            description={content.body}
            reveal
          />

          <Reveal
            variant="rise"
            delay={0.18}
            className="mt-8 flex flex-wrap items-center gap-4 sm:gap-5"
          >
            <MagneticLink href={content.cta.href} size="lg" withArrow>
              {content.cta.label}
            </MagneticLink>

            <div className="inline-flex min-h-14 items-center gap-2.5 rounded-control border-2 border-border-strong bg-surface-2 px-4 py-2 text-fg">
              <Sparkles aria-hidden="true" size={18} strokeWidth={2} className="text-signal" />
              <div>
                <p className="font-display text-lg leading-none font-extrabold">
                  +<Counter from={0} to={content.xpValue} />
                </p>
                <p className="mt-0.5 text-xs leading-tight font-medium">{content.xpLabel}</p>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal variant="scale" delay={0.08} className="relative">
          <Card
            mode="spotlight"
            className="rounded-panel border-2 border-border p-5 shadow-card md:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "radial-gradient(color-mix(in srgb, var(--fg) 12%, transparent) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />

            <div>
              <div
                role="img"
                aria-label={content.pathLabel}
                className="relative mb-8 aspect-[2/1] w-full"
              >
                <svg
                  viewBox="0 0 400 200"
                  aria-hidden="true"
                  focusable="false"
                  className="absolute inset-0 h-full w-full overflow-visible"
                >
                  <path
                    d={PATH}
                    fill="none"
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeDasharray="2 10"
                    className="stroke-border"
                  />
                  <motion.path
                    d={PATH}
                    fill="none"
                    strokeWidth={4}
                    strokeLinecap="round"
                    pathLength={1}
                    className="stroke-signal"
                    initial={reduced ? false : { pathLength: 0 }}
                    whileInView={reduced ? undefined : { pathLength: 1 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 1.3, ease: motionTokens.ease }}
                  />
                </svg>

                {content.steps.map((step, index) => {
                  const Icon = NODE_ICONS[index] ?? BookOpen;
                  const position = NODE_POSITIONS[index] ?? NODE_POSITIONS[0];

                  return (
                    <div
                      key={step}
                      style={{ left: position.left, top: position.top }}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                    >
                      <motion.div
                        initial={reduced ? false : { scale: 0.72, opacity: 0 }}
                        whileInView={reduced ? undefined : { scale: 1, opacity: 1 }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{
                          duration: 0.45,
                          ease: motionTokens.ease,
                          delay: 0.2 + index * 0.3,
                        }}
                        className="relative flex flex-col items-center"
                      >
                        <span className="flex size-12 items-center justify-center rounded-pill border-2 border-ink bg-signal text-on-signal shadow-[3px_3px_0_0_var(--ink)] md:size-14">
                          <Icon aria-hidden="true" size={20} strokeWidth={2} />
                        </span>
                        <span className="absolute top-full left-1/2 mt-2 -translate-x-1/2 rounded-pill border border-border bg-surface px-2.5 py-1 font-mono text-[0.65rem] font-medium tracking-[0.1em] whitespace-nowrap text-fg uppercase">
                          {step}
                        </span>
                      </motion.div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-end justify-between gap-x-5 gap-y-6 border-t border-border pt-5">
                <Badge tone="neutral" icon={Clock} className="mb-1">
                  {content.assetNote}
                </Badge>

                <div
                  ref={stackRef}
                  className="group/letters -mr-1 ml-auto flex items-end -space-x-4 pr-3 pb-1 pl-5"
                >
                  {letters.map((letter, index) => (
                    <StackedLetter
                      key={letter}
                      letter={letter}
                      index={index}
                      activeIndex={reduced ? 1 : activeIndex}
                      reduced={reduced}
                    />
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </Reveal>
      </Container>
    </section>
  );
}
