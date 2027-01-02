"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";

import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/motion/reveal";
import { HandConstellation } from "@/components/ui/hand-constellation";
import { landingContent } from "@/content/id/landing";
import { MagneticLink } from "@/features/landing/ui/magnetic-link";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";

const content = landingContent.finalCta;

export function FinalCta() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const parallaxA = useTransform(scrollYProgress, [0, 1], [64, -64]);
  const parallaxB = useTransform(scrollYProgress, [0, 1], [-48, 48]);
  const ctaScale = useSpring(
    useTransform(scrollYProgress, [0.12, 0.55], [0.95, 1.05]),
    motionTokens.spring.smooth,
  );

  return (
    <section
      ref={sectionRef}
      id="mulai"
      aria-labelledby="mulai-title"
      className="relative py-10 md:py-16"
    >
      <Container>
        <div className="relative overflow-hidden rounded-panel border-2 border-ink bg-ink px-5 py-20 text-center text-on-ink shadow-lift md:px-12 md:py-28 dark:border-ink-soft">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-noise" />

          <motion.div
            data-decorative="true"
            aria-hidden="true"
            style={{ y: reduced ? undefined : parallaxA }}
            className="pointer-events-none absolute -top-16 -left-14 w-72 opacity-[0.16] md:-left-10 md:w-96"
          >
            <div className="rotate-[-14deg]">
              <div className="animate-gentle-float">
                <HandConstellation pose="open" tone="signal" />
              </div>
            </div>
          </motion.div>

          <motion.div
            data-decorative="true"
            aria-hidden="true"
            style={{ y: reduced ? undefined : parallaxB }}
            className="pointer-events-none absolute -right-14 -bottom-16 w-72 opacity-[0.14] md:-right-8 md:w-96"
          >
            <div className="rotate-[16deg]">
              <div className="animate-gentle-float" style={{ animationDelay: "-2.8s" }}>
                <HandConstellation pose="point" tone="signal" />
              </div>
            </div>
          </motion.div>

          <Reveal className="relative">
            <p className="sr-only">{content.constellationLabel}</p>
            <span
              aria-hidden="true"
              className="mx-auto mb-8 block h-1.5 w-16 rounded-pill bg-signal"
            />
            <h2
              id="mulai-title"
              className="mx-auto max-w-5xl font-display text-[clamp(2.5rem,7vw,6rem)] leading-[0.95] font-extrabold tracking-[-0.03em] text-balance text-on-ink"
            >
              <span className="block">{content.titleLead}</span>
              <span className="block pb-2 text-signal italic">{content.titleEmphasis}</span>
            </h2>

            <motion.div
              style={{ scale: reduced ? undefined : ctaScale }}
              className="mt-10 inline-block"
            >
              <MagneticLink
                href={content.cta.href}
                size="lg"
                withArrow
                aria-label={content.ctaAriaLabel}
                className="shadow-[4px_4px_0_0_var(--on-ink)] active:shadow-none"
              >
                {content.cta.label}
              </MagneticLink>
            </motion.div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
