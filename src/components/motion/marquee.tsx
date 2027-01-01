"use client";

import {
  useEffect,
  useRef,
  type DragEvent as ReactDragEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  children: ReactNode;
  durationSeconds?: number;
  direction?: "left" | "right";
  ariaLabel?: string;
  className?: string;
}

interface DragState {
  pointerId: number;
  lastX: number;
  lastTime: number;
  velocity: number;
}

const MAX_VELOCITY = 2.2;
const VELOCITY_DECAY_PER_FRAME = 0.92;
const MIN_VELOCITY = 0.02;

/**
 * Marquee berbasis transform dengan dua salinan grup yang digeser mulus tanpa
 * henti. Gerak otomatis berjalan ke kanan/kiri sesuai `direction`, dapat
 * diseret manual dengan mouse/sentuh beserta inersia ringan, dan berhenti
 * otomatis saat prefers-reduced-motion, data-reduce-motion, kamera aktif,
 * tab tersembunyi, atau berada di luar viewport.
 */
export function Marquee({
  children,
  durationSeconds = 42,
  direction = "left",
  ariaLabel,
  className,
}: MarqueeProps) {
  const reducedMotion = usePrefersReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const draggingRef = useRef<DragState | null>(null);
  const reducedRef = useRef(reducedMotion);
  const visibleRef = useRef(true);
  const directionRef = useRef(direction);
  const durationRef = useRef(durationSeconds);

  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    directionRef.current = direction;
    durationRef.current = durationSeconds;
  }, [direction, durationSeconds]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const group = groupRef.current;

    if (!viewport || !track || !group) {
      return;
    }

    let width = group.getBoundingClientRect().width;
    let frame = 0;
    let last = performance.now();

    const measure = () => {
      const nextWidth = group.getBoundingClientRect().width;
      if (nextWidth > 0) {
        width = nextWidth;
      }
    };

    const resizeObserver =
      typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    resizeObserver?.observe(group);

    const intersectionObserver =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            (entries) => {
              visibleRef.current = entries.some((entry) => entry.isIntersecting);
            },
            { rootMargin: "120px 0px" },
          )
        : null;
    intersectionObserver?.observe(viewport);

    const tick = (now: number) => {
      const delta = Math.min(50, Math.max(0, now - last));
      last = now;

      if (width > 0) {
        const dragging = draggingRef.current !== null;
        const root = document.documentElement;
        const autoAllowed =
          !dragging &&
          !reducedRef.current &&
          visibleRef.current &&
          !document.hidden &&
          root.dataset.cameraActive !== "true";
        const sign = directionRef.current === "left" ? -1 : 1;

        if (autoAllowed) {
          offsetRef.current += (width / (Math.max(1, durationRef.current) * 1000)) * delta;
        }

        if (!dragging && Math.abs(velocityRef.current) > MIN_VELOCITY && !reducedRef.current) {
          offsetRef.current += sign * velocityRef.current * delta;
          velocityRef.current *= Math.pow(VELOCITY_DECAY_PER_FRAME, delta / 16.67);
        } else if (!dragging) {
          velocityRef.current = 0;
        }

        const wrapped = ((offsetRef.current % width) + width) % width;
        const x = directionRef.current === "left" ? -wrapped : -width + wrapped;
        track.style.transform = `translate3d(${x}px, 0, 0)`;
      }

      frame = window.requestAnimationFrame(tick);
    };

    measure();
    track.style.transform =
      directionRef.current === "left" ? "translate3d(0px, 0, 0)" : `translate3d(${-width}px, 0, 0)`;
    frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
    };
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    draggingRef.current = {
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
    };
    velocityRef.current = 0;

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture dapat gagal pada browser lama; seret tetap berjalan.
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = draggingRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const now = performance.now();
    const deltaX = event.clientX - drag.lastX;
    const deltaTime = Math.max(1, now - drag.lastTime);
    drag.lastX = event.clientX;
    drag.lastTime = now;
    drag.velocity = Math.max(
      -MAX_VELOCITY,
      Math.min(MAX_VELOCITY, drag.velocity * 0.7 + (deltaX / deltaTime) * 0.3),
    );

    const sign = direction === "left" ? -1 : 1;
    offsetRef.current += sign * deltaX;
    velocityRef.current = drag.velocity;
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = draggingRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    draggingRef.current = null;
    velocityRef.current = reducedMotion ? 0 : drag.velocity;

    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Abaikan bila capture sudah dilepas browser.
    }
  };

  const handleDragStart = (event: ReactDragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  return (
    <div
      ref={viewportRef}
      aria-label={ariaLabel}
      className={cn(
        "relative cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing",
        className,
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onDragStart={handleDragStart}
    >
      {ariaLabel ? <span className="sr-only">{ariaLabel}</span> : null}
      <div
        ref={trackRef}
        data-decorative="true"
        data-marquee-direction={direction}
        className="marquee-track flex w-max will-change-transform"
      >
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
      </div>
    </div>
  );
}

export type { MarqueeProps };
