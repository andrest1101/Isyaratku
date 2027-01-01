"use client";

import { useScroll, useMotionValueEvent } from "motion/react";
import { useRef, useState } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { landingContent } from "@/content/id/landing";
import { mapProgressRange, resolveActiveStep } from "@/features/landing/domain/landing";
import { HowItWorksVisual } from "@/features/landing/ui/how-it-works-visual";
import { clampProgress } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

const content = landingContent.howItWorks;

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const [activeStep, setActiveStep] = useState(0);
  const [drawProgress, setDrawProgress] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const progress = clampProgress(value);
    const nextStep = resolveActiveStep(progress, content.steps.length);
    const nextDraw = Math.round(mapProgressRange(progress, 0.3, 0.62) * 50) / 50;

    setActiveStep((current) => (current === nextStep ? current : nextStep));
    setDrawProgress((current) => (current === nextDraw ? current : nextDraw));
  });

  return (
    <section
      ref={sectionRef}
      id="cara-kerja"
      aria-labelledby="cara-kerja-title"
      className="relative py-20 md:py-28 lg:h-[300vh] lg:py-0"
    >
      <div className="lg:sticky lg:top-0 lg:flex lg:min-h-dvh lg:items-center">
        <Container className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <Reveal variant="slide-right">
              <SectionHeading
                id="cara-kerja-title"
                eyebrow={content.eyebrow}
                title={content.title}
                description={content.description}
              />
            </Reveal>

            <Reveal variant="rise" delay={0.08}>
              <ol className="mt-9 space-y-3">
                {content.steps.map((step, index) => {
                  const active = index === activeStep;

                  return (
                    <li
                      key={step.number}
                      aria-current={active ? "step" : undefined}
                      className={cn(
                        "rounded-card border-2 p-4 transition-[border-color,background-color,box-shadow] duration-300 md:p-5",
                        active
                          ? "border-signal bg-surface shadow-card"
                          : "border-transparent lg:border-border lg:bg-surface/70",
                      )}
                    >
                      <div className="flex items-start gap-4">
                        <span
                          className={cn(
                            "mt-1 font-mono text-label font-semibold tracking-[0.14em]",
                            active ? "text-signal-text" : "text-fg-muted",
                          )}
                        >
                          {step.number}
                        </span>
                        <div>
                          <h3 className="font-display text-h3 text-fg">{step.title}</h3>
                          <p className="mt-1.5 max-w-[46ch] text-base text-fg-muted">{step.body}</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Reveal>
          </div>

          <Reveal variant="slide-left" delay={0.12} className="min-w-0">
            <HowItWorksVisual activeStep={activeStep} drawProgress={drawProgress} />
          </Reveal>
        </Container>
      </div>
    </section>
  );
}
