"use client";

import { motion } from "motion/react";

import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";

const PATH_STEPS = 10;
const DESKTOP_CENTER = 500;
const DESKTOP_AMPLITUDE = 60;
const MOBILE_CENTER = 20;
const MOBILE_AMPLITUDE = 12;

interface WaveGeometry {
  path: string;
  dots: { x: number; y: number }[];
  crossings: { x: number; y: number }[];
}

function buildWave(center: number, amplitude: number, steps: number): WaveGeometry {
  const stepHeight = 1000 / steps;
  const dots: { x: number; y: number }[] = [];
  const crossings: { x: number; y: number }[] = [];
  let path = `M ${center} 0`;

  for (let index = 0; index < steps; index += 1) {
    const direction = index % 2 === 0 ? -1 : 1;
    const targetX = center + direction * amplitude;
    const startY = index * stepHeight;
    const midY = startY + stepHeight / 2;
    const endY = startY + stepHeight;

    path += ` C ${center} ${startY + stepHeight * 0.22} ${targetX} ${midY - stepHeight * 0.22} ${targetX} ${midY}`;
    path += ` C ${targetX} ${midY + stepHeight * 0.22} ${center} ${endY - stepHeight * 0.22} ${center} ${endY}`;
    dots.push({ x: targetX, y: midY });
    if (index > 0) {
      crossings.push({ x: center, y: startY });
    }
  }

  return { path, dots, crossings };
}

const DESKTOP_WAVE = buildWave(DESKTOP_CENTER, DESKTOP_AMPLITUDE, PATH_STEPS);
const MOBILE_WAVE = buildWave(MOBILE_CENTER, MOBILE_AMPLITUDE, PATH_STEPS);

function WavePath({ geometry, dotRadius }: { geometry: WaveGeometry; dotRadius: number }) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <g>
      <path
        d={geometry.path}
        fill="none"
        strokeWidth={14}
        strokeLinecap="round"
        className="stroke-signal/15"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={geometry.path}
        fill="none"
        strokeWidth={2}
        strokeDasharray="3 11"
        strokeLinecap="round"
        className="stroke-border-strong/80"
        transform="translate(18 0)"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={geometry.path}
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        className="stroke-border-strong"
        vectorEffect="non-scaling-stroke"
      />
      <motion.path
        d={geometry.path}
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        pathLength={1}
        className="stroke-signal"
        vectorEffect="non-scaling-stroke"
        initial={reducedMotion ? false : { pathLength: 0 }}
        whileInView={reducedMotion ? undefined : { pathLength: 1 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 1.6, ease: motionTokens.ease }}
      />
      {geometry.dots.map((dot) => (
        <g key={`${dot.x}-${dot.y}`}>
          <circle
            cx={dot.x}
            cy={dot.y}
            r={dotRadius + 2.5}
            className="fill-signal/20"
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx={dot.x}
            cy={dot.y}
            r={dotRadius}
            strokeWidth={2}
            className="fill-surface stroke-signal"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      ))}
      {geometry.crossings.map((crossing) => (
        <circle
          key={`${crossing.x}-${crossing.y}`}
          cx={crossing.x}
          cy={crossing.y}
          r={Math.max(1.2, dotRadius - 2.2)}
          className="fill-signal"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
  );
}

/**
 * Ornamen jalur belajar: dua jalur gelombang (desktop lebar dan rel seluler)
 * plus ornamen di koridor tengah. Murni dekoratif dan menghormati reduced motion.
 */
export function ProgressPathArt() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-0 w-12 md:hidden"
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 40 1000"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
        >
          <WavePath geometry={MOBILE_WAVE} dotRadius={2.2} />
        </svg>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
        >
          <WavePath geometry={DESKTOP_WAVE} dotRadius={5} />
        </svg>

        <span className="absolute top-1 left-1/2 flex size-8 -translate-x-1/2 items-center justify-center rounded-pill border-2 border-ink bg-signal text-on-signal shadow-[3px_3px_0_0_var(--ink)]">
          <svg viewBox="0 0 12 12" className="size-3.5 fill-current" focusable="false">
            <path d="M6 0.8 7.5 4.5 11.2 6 7.5 7.5 6 11.2 4.5 7.5 0.8 6 4.5 4.5Z" />
          </svg>
        </span>
        <span className="absolute bottom-1 left-1/2 size-4 -translate-x-1/2 rotate-45 border-2 border-ink bg-signal shadow-[2px_2px_0_0_var(--ink)]" />
        <span className="absolute top-1/2 left-1/2 h-24 w-px -translate-x-1/2 -translate-y-1/2 bg-gradient-to-b from-transparent via-signal/50 to-transparent" />
      </div>
    </>
  );
}
