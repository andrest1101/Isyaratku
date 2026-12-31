"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const reducedMotion = usePrefersReducedMotion();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.6,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: reducedMotion ? scrollYProgress : smoothProgress }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 origin-left bg-signal"
    />
  );
}
