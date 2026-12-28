"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import type { HandLandmarkerResult, NormalizedLandmark } from "@mediapipe/tasks-vision";

import { translatorConfig } from "@/config/translator.config";
import { captureVideoFrame } from "@/lib/ml/video-frame";
import type { LandmarkerLike } from "@/lib/ml/landmarker";
import { averageLuminance, isLowLight } from "@/features/camera/domain/light-detection";

export interface UseHandTrackingOptions {
  video: RefObject<HTMLVideoElement | null>;
  landmarker: LandmarkerLike | null;
  maxFps?: number;
  onFrame?: (result: HandLandmarkerResult) => void;
  onLowLight?: (isLowLight: boolean) => void;
  onError?: (error: unknown) => void;
}

export interface HandTracking {
  hands: NormalizedLandmark[][];
  lowLight: boolean;
}

export function useHandTracking({
  video,
  landmarker,
  maxFps,
  onFrame,
  onLowLight,
  onError,
}: UseHandTrackingOptions): HandTracking {
  const [hands, setHands] = useState<NormalizedLandmark[][]>([]);
  const [lowLight, setLowLight] = useState<boolean>(false);
  const maxFpsValue = maxFps ?? translatorConfig.maxInferenceFps;

  const onFrameRef = useRef(onFrame);
  const onLowLightRef = useRef(onLowLight);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onFrameRef.current = onFrame;
    onLowLightRef.current = onLowLight;
    onErrorRef.current = onError;
  });

  useEffect(() => {
    const videoElement = video.current;

    if (!videoElement || !landmarker) {
      return;
    }

    let disposed = false;
    let frameHandle = 0;
    let rafHandle = 0;
    let lastRunAt = 0;
    let lastLightCheckAt = 0;
    const maxIntervalMs = 1000 / maxFpsValue;

    const runFrame = (now: number): void => {
      if (disposed || now - lastRunAt < maxIntervalMs) {
        return;
      }

      lastRunAt = now;

      // Deteksi cahaya satu kali per detik agar tidak mengganggu inferensi.
      if (now - lastLightCheckAt >= 1000) {
        lastLightCheckAt = now;
        captureVideoFrame(videoElement)
          .then((source) => {
            if (disposed) {
              return;
            }

            const nextLowLight = isLowLight(averageLuminance(source));
            setLowLight(nextLowLight);
            onLowLightRef.current?.(nextLowLight);
          })
          .catch(() => {});
      }

      try {
        const result = landmarker.detectForVideo(videoElement, now);
        setHands(result.landmarks);
        onFrameRef.current?.(result);
      } catch (error) {
        onErrorRef.current?.(error);
      }
    };

    const scheduleFrame = (): void => {
      if (disposed) {
        return;
      }

      if (typeof videoElement.requestVideoFrameCallback === "function") {
        frameHandle = videoElement.requestVideoFrameCallback(() => {
          runFrame(performance.now());
          scheduleFrame();
        });
      } else {
        rafHandle = requestAnimationFrame(() => {
          runFrame(performance.now());
          scheduleFrame();
        });
      }
    };

    scheduleFrame();

    return () => {
      disposed = true;
      setHands([]);
      setLowLight(false);

      if (typeof videoElement.requestVideoFrameCallback === "function") {
        videoElement.cancelVideoFrameCallback(frameHandle);
      }

      if (rafHandle !== 0) {
        cancelAnimationFrame(rafHandle);
      }
    };
  }, [video, landmarker, maxFpsValue]);

  return { hands, lowLight };
}
