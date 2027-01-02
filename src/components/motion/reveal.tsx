"use client";

import { motion } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";

import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

type RevealVariant = "rise" | "fade" | "slide-left" | "slide-right" | "mask" | "scale" | "draw";

type RevealElement = "div" | "li" | "section" | "article" | "header";

interface RevealProps {
  variant?: RevealVariant;
  as?: RevealElement;
  delay?: number;
  duration?: number;
  once?: boolean;
  className?: string;
  children: ReactNode;
  "aria-label"?: HTMLAttributes<HTMLElement>["aria-label"];
  "aria-labelledby"?: HTMLAttributes<HTMLElement>["aria-labelledby"];
}

/**
 * Scroll reveal berbasis transform/opacity. Setiap varian memadukan fade
 * dengan gerak halus (naik, geser kiri/kanan, atau skala) dan menonaktifkan
 * gerak total saat prefers-reduced-motion atau preferensi "Kurangi animasi"
 * aktif.
 */
export function Reveal({
  variant = "rise",
  as = "div",
  delay = 0,
  duration,
  once = true,
  className,
  children,
  ...ariaProps
}: RevealProps) {
  const reduced = usePrefersReducedMotion();
  // Elemen baru mulai bergerak setelah cukup masuk ke viewport, bukan saat
  // masih menempel di tepi bawah layar, agar gerakannya sempat terlihat.
  const viewport = { once, amount: 0.2, margin: "0px 0px -10% 0px" } as const;
  const StaticTag = as;
  const MotionTag = motion[as] as typeof motion.div;

  if (reduced) {
    return (
      <StaticTag
        data-reveal={variant}
        className={cn(variant === "mask" && "overflow-hidden", className)}
        {...ariaProps}
      >
        {children}
      </StaticTag>
    );
  }

  if (variant === "mask") {
    return (
      <MotionTag
        data-reveal="mask"
        className={cn("overflow-hidden", className)}
        {...ariaProps}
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
      </MotionTag>
    );
  }

  if (variant === "draw") {
    return (
      <MotionTag
        data-reveal="draw"
        className={className}
        style={{ transformOrigin: "left center" }}
        {...ariaProps}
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
      </MotionTag>
    );
  }

  const hidden = {
    rise: { opacity: 0, y: 44 },
    fade: { opacity: 0 },
    "slide-left": { opacity: 0, x: 56 },
    "slide-right": { opacity: 0, x: -56 },
    scale: { opacity: 0, scale: 0.9, y: 22 },
  }[variant];
  const visible = {
    rise: { opacity: 1, y: 0 },
    fade: { opacity: 1 },
    "slide-left": { opacity: 1, x: 0 },
    "slide-right": { opacity: 1, x: 0 },
    scale: { opacity: 1, scale: 1, y: 0 },
  }[variant];

  return (
    <MotionTag
      data-reveal={variant}
      className={className}
      {...ariaProps}
      initial={hidden}
      whileInView={visible}
      viewport={viewport}
      transition={{
        duration: duration ?? motionTokens.duration.normal,
        ease: motionTokens.ease,
        delay,
      }}
    >
      {children}
    </MotionTag>
  );
}

export type { RevealElement, RevealProps, RevealVariant };
