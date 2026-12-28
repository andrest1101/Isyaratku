"use client";

import { useEffect, useRef, useState } from "react";

import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

import { drawHandLandmarks } from "./landmark-drawing";

export interface LandmarkCanvasProps {
  hands: NormalizedLandmark[][];
  ariaLabel: string;
}

export function LandmarkCanvas({ hands, ariaLabel }: LandmarkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [frameTick, setFrameTick] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const observer = new ResizeObserver(() => {
      setFrameTick((tick) => tick + 1);
    });

    observer.observe(canvas);
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (width <= 0 || height <= 0) {
      return;
    }

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);

    drawHandLandmarks(context, { hands, layout: { width, height } });
  }, [hands, frameTick]);

  return <canvas ref={canvasRef} className="h-full w-full" role="img" aria-label={ariaLabel} />;
}
