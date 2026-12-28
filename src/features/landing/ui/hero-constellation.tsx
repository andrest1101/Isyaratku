"use client";

import { motion, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useState, type PointerEvent as ReactPointerEvent } from "react";

import {
  HAND_CONNECTIONS,
  HAND_LANDMARK_COUNT,
  HAND_POSES,
  type HandPoseName,
  type HandPoint,
} from "@/components/ui/hand-constellation";
import { landingContent } from "@/content/id/landing";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

const content = landingContent.hero;
const POSE_INTERVAL_MS = 3200;
const FINGERTIP_INDICES = new Set([4, 8, 12, 16, 20]);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function HeroConstellation() {
  const reducedMotion = usePrefersReducedMotion();
  const motionReduced = useReducedMotion();
  const [poseIndex, setPoseIndex] = useState(0);
  const x = useSpring(0, motionTokens.spring.smooth);
  const y = useSpring(0, motionTokens.spring.smooth);
  const rotate = useSpring(0, motionTokens.spring.smooth);
  const pose = content.constellationPoses[poseIndex] ?? content.constellationPoses[0];
  const poseName: HandPoseName = pose?.id ?? "open";
  const points: readonly HandPoint[] = HAND_POSES[poseName];
  const pointTransition = motionReduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 72, damping: 16, mass: 0.9 };

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const id = window.setInterval(() => {
      setPoseIndex((current) => (current + 1) % content.constellationPoses.length);
    }, POSE_INTERVAL_MS);

    return () => window.clearInterval(id);
  }, [reducedMotion]);

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType === "touch") {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const relativeX = clamp((event.clientX - (rect.left + rect.width / 2)) / rect.width, -0.5, 0.5);
    const relativeY = clamp(
      (event.clientY - (rect.top + rect.height / 2)) / rect.height,
      -0.5,
      0.5,
    );

    x.set(relativeX * 34);
    y.set(relativeY * 30);
    rotate.set(relativeX * 9);
  }

  function handlePointerLeave() {
    x.set(0);
    y.set(0);
    rotate.set(0);
  }

  return (
    <div
      data-decorative="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto w-full max-w-[34rem]"
    >
      <motion.div
        style={{ x, y, rotate }}
        className="relative overflow-hidden rounded-panel border-2 border-ink bg-ink p-5 text-on-ink shadow-lift sm:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in srgb, var(--on-ink) 18%, transparent) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-noise" />

        <span
          aria-hidden="true"
          className="absolute top-4 left-4 size-7 border-t-2 border-l-2 border-signal"
        />
        <span
          aria-hidden="true"
          className="absolute top-4 right-4 size-7 border-t-2 border-r-2 border-signal"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-4 left-4 size-7 border-b-2 border-l-2 border-signal"
        />
        <span
          aria-hidden="true"
          className="absolute right-4 bottom-4 size-7 border-r-2 border-b-2 border-signal"
        />

        <div className="relative flex items-center justify-between gap-3">
          <p className="font-mono text-label font-medium tracking-[0.16em] text-signal uppercase">
            {content.constellationKicker}
          </p>
          <span aria-hidden="true" className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-pill bg-signal" />
            <span className="size-1.5 rounded-pill bg-signal/60" />
            <span className="size-1.5 rounded-pill bg-signal/30" />
          </span>
        </div>

        <div className="relative flex min-h-[18rem] items-center justify-center py-6 sm:min-h-[22rem]">
          <svg
            viewBox="0 0 200 240"
            role="img"
            aria-label={content.constellationLabel}
            focusable="false"
            className="h-auto w-[74%] max-w-[19rem] overflow-visible"
          >
            <g fill="none" strokeWidth={2.4} strokeLinecap="round">
              {HAND_CONNECTIONS.map(([from, to]) => {
                const start = points[from] ?? [0, 0];
                const end = points[to] ?? [0, 0];

                return (
                  <motion.line
                    key={`${from}-${to}`}
                    initial={false}
                    animate={{ x1: start[0], y1: start[1], x2: end[0], y2: end[1] }}
                    transition={pointTransition}
                    className="stroke-signal"
                    strokeOpacity={0.78}
                  />
                );
              })}
            </g>
            <g>
              {points.slice(0, HAND_LANDMARK_COUNT).map(([cx, cy], index) => {
                const isTip = FINGERTIP_INDICES.has(index);

                return (
                  <motion.circle
                    key={index}
                    initial={false}
                    animate={{ cx, cy }}
                    transition={pointTransition}
                    r={isTip ? 5.6 : 4.3}
                    strokeWidth={1.8}
                    strokeDasharray={isTip ? "1.6 1.9" : undefined}
                    className="fill-signal stroke-ink"
                  />
                );
              })}
            </g>
          </svg>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-ink-soft pt-4">
          <p className="font-mono text-xs tracking-[0.12em] text-on-ink/70 uppercase">
            {content.constellationMeta}
          </p>
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label={content.constellationKicker}
          >
            {content.constellationPoses.map((item, index) => {
              const active = index === poseIndex;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPoseIndex(index)}
                  aria-label={item.label}
                  aria-pressed={active}
                  className="inline-flex size-12 cursor-pointer items-center justify-center rounded-pill"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "block rounded-pill transition-all duration-200 ease-expo",
                      active ? "h-2.5 w-7 bg-signal" : "size-2.5 bg-on-ink/35 hover:bg-on-ink/70",
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
