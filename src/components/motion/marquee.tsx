"use client";

import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

interface MarqueeProps {
  children: ReactNode;
  durationSeconds?: number;
  direction?: "left" | "right";
  ariaLabel?: string;
  className?: string;
}

/**
 * Marquee berbasis CSS transform murni: dua salinan grup digeser -50% tanpa
 * henti, tidak bergantung pada state React atau visibilitas viewport. Gerak
 * dihentikan otomatis oleh aturan reduced-motion dan data-camera-active.
 */
export function Marquee({
  children,
  durationSeconds = 42,
  direction = "left",
  ariaLabel,
  className,
}: MarqueeProps) {
  const style = { "--marquee-duration": `${durationSeconds}s` } as CSSProperties;

  return (
    <div aria-label={ariaLabel} className={cn("relative overflow-hidden", className)}>
      {ariaLabel ? <span className="sr-only">{ariaLabel}</span> : null}
      <div
        data-decorative="true"
        data-marquee-direction={direction}
        style={style}
        className="marquee-track flex w-max"
      >
        <div aria-hidden={ariaLabel ? "true" : undefined} className="flex shrink-0 items-center">
          {children}
        </div>
        <div aria-hidden="true" className="flex shrink-0 items-center">
          {children}
        </div>
      </div>
    </div>
  );
}

export type { MarqueeProps };
