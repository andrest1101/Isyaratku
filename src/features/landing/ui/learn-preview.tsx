"use client";

import { BookOpen, ClipboardCheck, Clock, Hand, Sparkles, type LucideIcon } from "lucide-react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

import { Counter } from "@/components/motion/counter";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { LetterTile } from "@/components/ui/letter-tile";
import { SectionHeading } from "@/components/ui/section-heading";
import { landingContent } from "@/content/id/landing";
import { MagneticLink } from "@/features/landing/ui/magnetic-link";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

const content = landingContent.learnPreview;
const PATH = "M 40 150 C 120 150 120 100 190 100 S 280 52 350 52";
const NODE_POSITIONS = [
  { left: "10%", top: "75%" },
  { left: "47.5%", top: "50%" },
  { left: "87.5%", top: "26%" },
] as const;
const NODE_ICONS: LucideIcon[] = [BookOpen, Hand, ClipboardCheck];

function StackedLetter({
  letter,
  index,
  offset,
  reduced,
}: {
  letter: string;
  index: number;
  offset: MotionValue<number>;
  reduced: boolean;
}) {
  return (
    <motion.div
      style={{ y: reduced ? undefined : offset }}
      className={cn(
        "w-20 shrink-0 md:w-24",
        index === 0 && "-ml-0 -rotate-6",
        index === 1 && "-ml-5 -translate-y-2 rotate-1",
        index === 2 && "-ml-5 rotate-6",
      )}
    >
      <LetterTile
        letter={letter}
        status={index === 0 ? "learned" : index === 1 ? "active" : "default"}
        size="md"
      />
    </motion.div>
  );
}

export function LearnPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const parallaxA = useSpring(
    useTransform(scrollYProgress, [0, 1], [22, -22]),
    motionTokens.spring.smooth,
  );
  const parallaxB = useSpring(
    useTransform(scrollYProgress, [0, 1], [8, -8]),
    motionTokens.spring.smooth,
  );
  const parallaxC = useSpring(
    useTransform(scrollYProgress, [0, 1], [-18, 18]),
    motionTokens.spring.smooth,
  );
  const offsets = [parallaxA, parallaxB, parallaxC];
  const letters = content.referenceLetters.slice(0, 3);

  return (
    <section
      ref={sectionRef}
      id="belajar"
      aria-labelledby="belajar-title"
      className="relative py-20 md:py-28"
    >
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading
            id="belajar-title"
            eyebrow={content.eyebrow}
            title={content.title}
            description={content.body}
          />

          <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-6">
            <MagneticLink href={content.cta.href} size="lg" withArrow>
              {content.cta.label}
            </MagneticLink>

            <div className="inline-flex items-center gap-3 rounded-card border-2 border-ink bg-signal px-5 py-4 text-on-signal shadow-hard">
              <Sparkles aria-hidden="true" size={22} strokeWidth={2} />
              <div>
                <p className="font-display text-3xl leading-none font-extrabold">
                  +<Counter to={content.xpValue} />
                </p>
                <p className="mt-1 text-sm font-medium">{content.xpLabel}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="relative overflow-hidden rounded-panel border-2 border-border bg-surface p-5 shadow-card md:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "radial-gradient(color-mix(in srgb, var(--fg) 12%, transparent) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />

            <div className="relative">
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
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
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
                        initial={{ opacity: 0, scale: 0.6 }}
                        whileInView={{ opacity: 1, scale: 1 }}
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

              <div className="mt-6 flex flex-wrap items-end justify-between gap-5 border-t border-border pt-4">
                <Badge tone="neutral" icon={Clock}>
                  {content.assetNote}
                </Badge>

                <div className="flex items-end">
                  {letters.map((letter, index) => (
                    <StackedLetter
                      key={letter}
                      letter={letter}
                      index={index}
                      offset={offsets[index] ?? parallaxA}
                      reduced={reduced}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
