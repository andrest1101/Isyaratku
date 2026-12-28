"use client";

import { ArrowDown } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";

interface ScrollHintProps {
  label: string;
}

export function ScrollHint({ label }: ScrollHintProps) {
  const reducedMotion = usePrefersReducedMotion();
  const motionReduced = useReducedMotion();
  const shouldAnimate = !reducedMotion && !motionReduced;

  return (
    <div className="flex items-center gap-3 font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
      <motion.span
        data-decorative="true"
        aria-hidden="true"
        animate={shouldAnimate ? { y: [0, 6, 0] } : undefined}
        transition={
          shouldAnimate ? { duration: 1.7, repeat: Infinity, ease: "easeInOut" } : undefined
        }
        className="flex size-10 shrink-0 items-center justify-center rounded-pill border border-border bg-surface text-fg"
      >
        <ArrowDown size={18} strokeWidth={2} />
      </motion.span>
      <span>{label}</span>
    </div>
  );
}
