"use client";

import { motion, useMotionValue, useSpring, type MotionValue } from "motion/react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";

import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

type CardMode = "static" | "tilt" | "spotlight";

interface CardProps {
  mode?: CardMode;
  className?: string;
  children: ReactNode;
}

const SPOTLIGHT_SIZE = 480;
const SPOTLIGHT_HALF = SPOTLIGHT_SIZE / 2;
const MAX_TILT_DEG = 7;

function useCardSpring(value: number): MotionValue<number> {
  return useSpring(value, motionTokens.spring.smooth);
}

function isFinePointer(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
}

export function Card({ mode = "static", className, children }: CardProps) {
  const appReduced = usePrefersReducedMotion();
  const reducedMotion = appReduced;
  const rotateX = useCardSpring(0);
  const rotateY = useCardSpring(0);
  const spotlightX = useMotionValue(0);
  const spotlightY = useMotionValue(0);
  const spotlightOpacity = useMotionValue(0);
  const spotlightEnabled = mode !== "static" && !reducedMotion;
  const canTilt = mode === "tilt" && !reducedMotion;

  function moveSpotlight(event: ReactPointerEvent<HTMLDivElement>): void {
    const rect = event.currentTarget.getBoundingClientRect();
    spotlightX.set(event.clientX - rect.left - SPOTLIGHT_HALF);
    spotlightY.set(event.clientY - rect.top - SPOTLIGHT_HALF);
    spotlightOpacity.set(1);
  }

  function handlePointerEnter(event: ReactPointerEvent<HTMLDivElement>) {
    if (spotlightEnabled && event.pointerType !== "touch") {
      moveSpotlight(event);
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (spotlightEnabled && event.pointerType !== "touch") {
      moveSpotlight(event);
    }

    if (!canTilt || event.pointerType !== "mouse" || !isFinePointer()) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
    const relativeY = (event.clientY - rect.top) / rect.height - 0.5;

    rotateY.set(relativeX * MAX_TILT_DEG * 2);
    rotateX.set(relativeY * -MAX_TILT_DEG * 2);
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
      onPointerCancel={handlePointerLeave}
      className={cn(
        "relative overflow-hidden rounded-card border border-border bg-surface p-6 transition-[border-color,box-shadow,transform] duration-300 ease-expo hover:border-border-strong hover:shadow-card md:p-8",
        className,
      )}
    >
      {spotlightEnabled ? (
        <motion.div
          aria-hidden="true"
          style={{ x: spotlightX, y: spotlightY, opacity: spotlightOpacity }}
          className="pointer-events-none absolute top-0 left-0 size-[30rem] rounded-pill spotlight-glow"
        />
      ) : null}
      <div className="relative z-10 flex h-full min-h-0 flex-col">{children}</div>
    </motion.div>
  );
}

export type { CardMode, CardProps };
