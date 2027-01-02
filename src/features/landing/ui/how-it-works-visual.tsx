"use client";

import { Hand, Type, Video } from "lucide-react";
import { motion } from "motion/react";

import { HandConstellation } from "@/components/ui/hand-constellation";
import { landingContent } from "@/content/id/landing";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

interface HowItWorksVisualProps {
  activeStep: number;
}

const content = landingContent.howItWorks;
const visual = content.visual;
const totalSteps = String(content.steps.length).padStart(2, "0");

function cornerClass(position: "top-left" | "top-right" | "bottom-left" | "bottom-right"): string {
  switch (position) {
    case "top-left":
      return "top-3 left-3 border-t-2 border-l-2";
    case "top-right":
      return "top-3 right-3 border-t-2 border-r-2";
    case "bottom-left":
      return "bottom-3 left-3 border-b-2 border-l-2";
    default:
      return "right-3 bottom-3 border-r-2 border-b-2";
  }
}

export function HowItWorksVisual({ activeStep }: HowItWorksVisualProps) {
  const reducedMotion = usePrefersReducedMotion();
  const scanning = activeStep === 0 && !reducedMotion;
  const currentStep = content.steps[activeStep] ?? content.steps[0];
  const layerTransition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.35, ease: motionTokens.ease };

  return (
    <div
      role="img"
      aria-label={visual.ariaLabel}
      className="relative h-[22rem] overflow-hidden rounded-panel border-2 border-ink bg-ink p-5 text-on-ink shadow-lift md:h-[26rem] md:p-7 lg:h-[28rem]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-noise" />
      {(["top-left", "top-right", "bottom-left", "bottom-right"] as const).map((position) => (
        <span
          key={position}
          aria-hidden="true"
          className={cn("pointer-events-none absolute size-7 border-signal", cornerClass(position))}
        />
      ))}

      <div className="relative z-10 flex items-center justify-between gap-3">
        <p className="font-mono text-label font-medium tracking-[0.16em] text-signal uppercase">
          {visual.stepLabel} {currentStep?.number ?? "01"} / {totalSteps}
        </p>
        <div aria-hidden="true" className="flex items-center gap-1.5">
          {content.steps.map((step, index) => (
            <span
              key={step.number}
              className={cn(
                "h-1.5 w-7 rounded-pill transition-colors duration-300",
                index <= activeStep ? "bg-signal" : "bg-ink-soft",
              )}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 mt-4 h-[calc(100%-3rem)]">
        <motion.div
          initial={false}
          animate={{
            opacity: activeStep === 0 ? 1 : 0,
            scale: activeStep === 0 ? 1 : 0.96,
            y: activeStep === 0 ? 0 : 12,
          }}
          transition={layerTransition}
          className="absolute inset-0 flex flex-col items-center justify-center gap-5"
        >
          <span className="inline-flex items-center gap-2 rounded-pill border border-ink-soft bg-ink/80 px-3 py-1.5 font-mono text-label tracking-[0.12em] text-on-ink uppercase">
            <Video aria-hidden="true" size={14} className="text-signal" />
            {visual.cameraLabel}
          </span>
          <div className="relative flex h-44 w-44 items-center justify-center md:h-52 md:w-52">
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 size-8 border-t-2 border-l-2 border-signal"
            />
            <span
              aria-hidden="true"
              className="absolute top-0 right-0 size-8 border-t-2 border-r-2 border-signal"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 size-8 border-b-2 border-l-2 border-signal"
            />
            <span
              aria-hidden="true"
              className="absolute right-0 bottom-0 size-8 border-r-2 border-b-2 border-signal"
            />
            <HandConstellation pose="open" draw={0.4} className="w-28 opacity-30 md:w-32" />
            <motion.span
              data-decorative="true"
              aria-hidden="true"
              animate={
                scanning ? { y: [-64, 64, -64], opacity: [0.55, 1, 0.55] } : { y: 0, opacity: 1 }
              }
              transition={
                scanning
                  ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.2 }
              }
              className="absolute inset-x-3 top-1/2 h-0.5 bg-signal"
            />
          </div>
        </motion.div>

        <motion.div
          initial={false}
          animate={{
            opacity: activeStep === 1 ? 1 : 0,
            scale: activeStep === 1 ? 1 : 0.96,
            y: activeStep === 1 ? 0 : 12,
          }}
          transition={layerTransition}
          className="absolute inset-0 flex flex-col items-center justify-center gap-3"
        >
          <span className="inline-flex items-center gap-2 rounded-pill border border-ink-soft bg-ink/80 px-3 py-1.5 font-mono text-label tracking-[0.12em] text-on-ink uppercase">
            <Hand aria-hidden="true" size={14} className="text-signal" />
            {visual.constellationLabel}
          </span>
          <HandConstellation pose="open" draw={activeStep >= 1 ? 1 : 0} className="w-36 md:w-44" />
        </motion.div>

        <motion.div
          initial={false}
          animate={{
            opacity: activeStep === 2 ? 1 : 0,
            scale: activeStep === 2 ? 1 : 0.96,
            y: activeStep === 2 ? 0 : 12,
          }}
          transition={layerTransition}
          className="absolute inset-0 flex flex-col items-center justify-center gap-4"
        >
          <span className="inline-flex items-center gap-2 rounded-pill border border-ink-soft bg-ink/80 px-3 py-1.5 font-mono text-label tracking-[0.12em] text-on-ink uppercase">
            <Type aria-hidden="true" size={14} className="text-signal" />
            {visual.resultLabel}
          </span>
          <motion.div
            initial={false}
            animate={
              activeStep === 2
                ? { y: 0, opacity: 1, rotate: 0 }
                : { y: -44, opacity: 0, rotate: -8 }
            }
            transition={
              reducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 170, damping: 15, mass: 0.9 }
            }
            className="flex size-28 items-center justify-center rounded-card border-2 border-signal bg-surface font-display text-7xl font-extrabold text-fg shadow-[5px_5px_0_0_var(--signal)] md:size-32 md:text-8xl"
          >
            {visual.resultLetter}
          </motion.div>
          <div className="flex items-center gap-1.5 font-display text-lg font-bold tracking-[0.16em]">
            {Array.from(visual.resultWord).map((letter, index) => (
              <span
                key={`${letter}-${index}`}
                className={cn(
                  "flex size-8 items-center justify-center rounded-md border transition-colors",
                  index === visual.resultActiveIndex
                    ? "border-signal bg-signal text-on-signal"
                    : "border-ink-soft text-on-ink/65",
                )}
              >
                {letter}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
