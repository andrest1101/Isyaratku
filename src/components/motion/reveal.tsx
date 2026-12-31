"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

type RevealVariant = "rise" | "mask" | "scale" | "draw";

interface RevealProps {
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  once?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Scroll reveal berbasis transform/opacity. Menonaktifkan gerak total saat
 * prefers-reduced-motion atau preferensi "Kurangi animasi" aktif.
 */
export function Reveal({
  variant = "rise",
  delay = 0,
  duration,
  once = true,
  className,
  children,
}: RevealProps) {
  const appReduced = usePrefersReducedMotion();
  const reduced = appReduced;
  const viewport = { once, amount: 0.2 } as const;

  if (reduced) {
    return (
      <div data-reveal={variant} className={cn(variant === "mask" && "overflow-hidden", className)}>
        {children}
      </div>
    );
  }

  if (variant === "mask") {
    return (
      <motion.div
        data-reveal="mask"
        className={cn("overflow-hidden", className)}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: motionTokens.duration.fast } },
        }}
      >
        <motion.div
          variants={{
            hidden: { y: "110%" },
            visible: {
              y: 0,
              transition: {
                duration: duration ?? motionTokens.duration.normal,
                ease: motionTokens.ease,
                delay,
              },
            },
          }}
        >
          {children}
        </motion.div>
      </motion.div>
    );
  }

  if (variant === "draw") {
    return (
      <motion.div
        data-reveal="draw"
        className={className}
        style={{ transformOrigin: "left center" }}
        initial={{ opacity: 0, scaleX: 0 }}
        whileInView={{ opacity: 1, scaleX: 1 }}
        viewport={viewport}
        transition={{
          duration: duration ?? motionTokens.duration.slow,
          ease: motionTokens.ease,
          delay,
        }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      data-reveal={variant}
      className={className}
      initial={variant === "scale" ? { opacity: 0, scale: 0.94 } : { opacity: 0, y: 28 }}
      whileInView={variant === "scale" ? { opacity: 1, scale: 1 } : { opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{
        duration: duration ?? motionTokens.duration.normal,
        ease: motionTokens.ease,
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}

export type { RevealProps, RevealVariant };
