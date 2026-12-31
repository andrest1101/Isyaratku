"use client";

import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useVelocity,
} from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";

interface MarqueeProps {
  children: ReactNode;
  speed?: number;
  direction?: "left" | "right";
  ariaLabel?: string;
  className?: string;
}

export function Marquee({
  children,
  speed = 48,
  direction = "left",
  ariaLabel,
  className,
}: MarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const groupWidthRef = useRef(0);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const inView = useInView(containerRef, { margin: "120px 0px" });
  const reducedMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 120,
    damping: 24,
    mass: 0.6,
  });

  useEffect(() => {
    const group = groupRef.current;
    const container = containerRef.current;

    if (!group || !container) {
      return;
    }

    const measure = () => {
      groupWidthRef.current = group.getBoundingClientRect().width;
    };

    measure();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(group);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    return smoothVelocity.on("change", (latest) => {
      velocityRef.current = latest;
    });
  }, [smoothVelocity]);

  useAnimationFrame((_, delta) => {
    if (!inView || reducedMotion || paused) {
      return;
    }

    if (
      typeof document !== "undefined" &&
      document.documentElement.dataset.cameraActive === "true"
    ) {
      return;
    }

    const groupWidth = groupWidthRef.current;
    if (groupWidth <= 0) {
      return;
    }

    const boost = Math.max(-420, Math.min(420, velocityRef.current * 0.18));
    const pixelsPerSecond = Math.max(12, speed + boost);
    const deltaSeconds = Math.min(delta, 64) / 1000;
    const directionMultiplier = direction === "left" ? -1 : 1;

    offsetRef.current += directionMultiplier * pixelsPerSecond * deltaSeconds;
    let wrapped = offsetRef.current % groupWidth;
    if (wrapped > 0) {
      wrapped -= groupWidth;
    }
    offsetRef.current = wrapped;
    x.set(wrapped);
  });

  return (
    <div
      ref={containerRef}
      aria-label={ariaLabel}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn("relative overflow-hidden", className)}
    >
      {ariaLabel ? <span className="sr-only">{ariaLabel}</span> : null}
      <motion.div data-decorative="true" style={{ x }} className="flex w-max will-change-transform">
        <div
          ref={groupRef}
          aria-hidden={ariaLabel ? "true" : undefined}
          className="flex shrink-0 items-center"
        >
          {children}
        </div>
        <div aria-hidden="true" className="flex shrink-0 items-center">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

export type { MarqueeProps };
