"use client";

import { useEffect, useRef } from "react";

import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

import type { HandsSource } from "@/features/camera/hooks/use-hand-tracking";

import {
  drawHandLandmarks,
  resolveLandmarkColors,
  type LandmarkDrawColors,
} from "./landmark-drawing";

export interface LandmarkCanvasProps {
  source: HandsSource;
  ariaLabel: string;
}

/**
 * Overlay landmark yang digambar imperatif lewat `requestAnimationFrame`
 * dari subscription `useHandTracking`, bukan dari state React per frame.
 */
export function LandmarkCanvas({ source, ariaLabel }: LandmarkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    let rafHandle = 0;
    let disposed = false;
    let colors: LandmarkDrawColors = resolveLandmarkColors();
    let pendingHands: NormalizedLandmark[][] | null = null;

    const draw = (): void => {
      rafHandle = 0;
      if (disposed) {
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (width <= 0 || height <= 0) {
        return;
      }

      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      const hands = pendingHands ?? source.getHands();
      pendingHands = null;
      drawHandLandmarks(context, { hands, layout: { width, height }, colors });
    };

    const scheduleDraw = (): void => {
      if (disposed || rafHandle !== 0) {
        return;
      }
      rafHandle = requestAnimationFrame(draw);
    };

    const handleHands = (hands: NormalizedLandmark[][]): void => {
      pendingHands = hands;
      scheduleDraw();
    };

    const unsubscribe = source.subscribe(handleHands);
    const resizeObserver = new ResizeObserver(scheduleDraw);
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      colors = resolveLandmarkColors();
      scheduleDraw();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });

    scheduleDraw();

    return () => {
      disposed = true;
      unsubscribe();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      if (rafHandle !== 0) {
        cancelAnimationFrame(rafHandle);
      }
    };
  }, [source]);

  return <canvas ref={canvasRef} className="h-full w-full" role="img" aria-label={ariaLabel} />;
}
