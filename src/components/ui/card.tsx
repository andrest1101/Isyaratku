"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from "motion/react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";

import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

type CardMode = "static" | "tilt" | "spotlight";

interface CardProps {
  mode?: CardMode;
  className?: string;
  children: ReactNode;
}

const SPOTLIGHT_RADIUS = 176;

function useCardSpring(value: number): MotionValue<number> {
  return useSpring(value, motionTokens.spring.smooth);
}

export function Card({ mode = "static", className, children }: CardProps) {
  const reducedMotion = useReducedMotion();
  const rotateX = useCardSpring(0);
  const rotateY = useCardSpring(0);
  const spotlightX = useMotionValue(0);
  const spotlightY = useMotionValue(0);
  const spotlightOpacity = useMotionValue(0);
  const canTilt = mode === "tilt" && !reducedMotion;

  function handlePointerEnter(event: ReactPointerEvent<HTMLDivElement>) {
    if (mode === "spotlight") {
      const rect = event.currentTarget.getBoundingClientRect();
      spotlightX.set(event.clientX - rect.left - SPOTLIGHT_RADIUS);
      spotlightY.set(event.clientY - rect.top - SPOTLIGHT_RADIUS);
      spotlightOpacity.set(1);
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();

    if (mode === "spotlight") {
      spotlightX.set(event.clientX - rect.left - SPOTLIGHT_RADIUS);
      spotlightY.set(event.clientY - rect.top - SPOTLIGHT_RADIUS);
    }

    if (!canTilt || event.pointerType !== "mouse") {
      return;
    }

    if (typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
    const relativeY = (event.clientY - rect.top) / rect.height - 0.5;

    rotateY.set(relativeX * 12);
    rotateX.set(relativeY * -12);
  }

  function handlePointerLeave() {
    rotateX.set(0);
    rotateY.set(0);
    spotlightOpacity.set(0);
  }

  return (
    <motion.div
      data-mode={mode}
      style={
        mode === "tilt"
          ? { rotateX, rotateY, transformPerspective: 1000, transformStyle: "preserve-3d" }
          : undefined
      }
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative overflow-hidden rounded-card border border-border bg-surface p-6 hover:border-signal hover:shadow-card md:p-8",
        className,
      )}
    >
      {mode === "spotlight" ? (
        <motion.div
          aria-hidden="true"
          style={{ x: spotlightX, y: spotlightY, opacity: spotlightOpacity }}
          className="pointer-events-none absolute top-0 left-0 size-88 rounded-pill spotlight-glow"
        />
      ) : null}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

export type { CardMode, CardProps };
