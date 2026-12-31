"use client";

import { animate, useInView, useMotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { motionTokens } from "@/lib/motion/tokens";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";

interface CounterProps {
  from?: number;
  to: number;
  duration?: number;
  format?: (value: number) => string;
  className?: string;
}

function defaultFormat(value: number): string {
  return new Intl.NumberFormat("id-ID").format(Math.round(value));
}

export function Counter({
  from = 0,
  to,
  duration = 1.2,
  format = defaultFormat,
  className,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reducedMotion = usePrefersReducedMotion();
  const count = useMotionValue(from);
  const [display, setDisplay] = useState(() => format(from));
  const formatRef = useRef(format);

  useEffect(() => {
    formatRef.current = format;
  }, [format]);

  useEffect(() => {
    if (!inView) {
      return;
    }

    if (reducedMotion) {
      count.set(to);
      setDisplay(formatRef.current(to));
      return;
    }

    const unsubscribe = count.on("change", (latest) => {
      setDisplay(formatRef.current(latest));
    });
    const controls = animate(count, to, {
      duration,
      ease: motionTokens.ease,
    });

    return () => {
      controls.stop();
      unsubscribe();
    };
  }, [count, duration, inView, reducedMotion, to]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

export type { CounterProps };
