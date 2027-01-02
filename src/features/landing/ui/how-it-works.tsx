"use client";

import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { landingContent } from "@/content/id/landing";
import { useStepAutoplay } from "@/features/landing/hooks/use-step-autoplay";
import { HowItWorksVisual } from "@/features/landing/ui/how-it-works-visual";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const content = landingContent.howItWorks;
const STEP_INTERVAL_MS = 5000;

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(sectionRef, { amount: 0.2 });
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const handleVisibilityChange = (): void => {
      setPageVisible(document.visibilityState === "visible");
    };

    handleVisibilityChange();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  const playing = !reducedMotion && inView && pageVisible;
  const { activeStep, selectStep } = useStepAutoplay({
    stepCount: content.steps.length,
    intervalMs: STEP_INTERVAL_MS,
    playing,
  });

  return (
    <section
      ref={sectionRef}
      id="cara-kerja"
      aria-labelledby="cara-kerja-title"
      className="relative py-20 md:py-28"
    >
      <Container className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <SectionHeading
            id="cara-kerja-title"
            eyebrow={content.eyebrow}
            title={content.title}
            description={content.description}
            reveal
          />

          <ol className="mt-9 space-y-3">
            {content.steps.map((step, index) => {
              const active = index === activeStep;

              return (
                <li key={step.number}>
                  <Reveal variant="rise" delay={0.06 + index * 0.06}>
                    <button
                      type="button"
                      aria-current={active ? "step" : undefined}
                      onClick={() => selectStep(index)}
                      className={cn(
                        "relative flex w-full cursor-pointer items-start gap-4 overflow-hidden rounded-card border-2 p-4 text-left transition-[border-color,background-color,box-shadow] duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal md:p-5",
                        active
                          ? "border-signal bg-surface shadow-card"
                          : "border-transparent hover:border-border-strong/60 lg:border-border lg:bg-surface/70 lg:hover:border-border-strong",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-1 font-mono text-label font-semibold tracking-[0.14em]",
                          active ? "text-signal-text" : "text-fg-muted",
                        )}
                      >
                        {step.number}
                      </span>
                      <span className="block">
                        <span className="block font-display text-h3 text-fg">{step.title}</span>
                        <span className="mt-1.5 block max-w-[46ch] text-base text-fg-muted">
                          {step.body}
                        </span>
                      </span>
                      {active && playing ? (
                        <motion.span
                          key={activeStep}
                          aria-hidden="true"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: STEP_INTERVAL_MS / 1000, ease: "linear" }}
                          className="absolute inset-x-0 bottom-0 h-1 origin-left bg-signal"
                        />
                      ) : null}
                    </button>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>

        <Reveal variant="slide-left" delay={0.12} className="min-w-0">
          <HowItWorksVisual activeStep={activeStep} />
        </Reveal>
      </Container>
    </section>
  );
}
