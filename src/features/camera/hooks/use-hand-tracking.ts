"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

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

/**
 * Sumber landmark imperatif untuk overlay kanvas. Listener dipanggil tiap
 * frame tanpa memicu re-render React.
 */
export interface HandsSource {
  subscribe(listener: (hands: NormalizedLandmark[][]) => void): () => void;
  getHands(): NormalizedLandmark[][];
}

export interface HandTracking extends HandsSource {
  handCount: number;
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
  const [handCount, setHandCount] = useState(0);
  const [lowLight, setLowLight] = useState(false);
  const maxFpsValue = maxFps ?? translatorConfig.maxInferenceFps;

  const onFrameRef = useRef(onFrame);
  const onLowLightRef = useRef(onLowLight);
  const onErrorRef = useRef(onError);
  const handsRef = useRef<NormalizedLandmark[][]>([]);
  const listenersRef = useRef(new Set<(hands: NormalizedLandmark[][]) => void>());
  const lastLowLightRef = useRef(false);

  useEffect(() => {
    onFrameRef.current = onFrame;
    onLowLightRef.current = onLowLight;
    onErrorRef.current = onError;
  });

  const subscribe = useCallback(
    (listener: (hands: NormalizedLandmark[][]) => void): (() => void) => {
      listenersRef.current.add(listener);
      return () => {
        listenersRef.current.delete(listener);
      };
    },
    [],
  );

  const getHands = useCallback((): NormalizedLandmark[][] => handsRef.current, []);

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

    const publishHands = (nextHands: NormalizedLandmark[][]): void => {
      handsRef.current = nextHands;
      for (const listener of listenersRef.current) {
        try {
          listener(nextHands);
        } catch {
          // Gambar ulang overlay tidak boleh menghentikan loop inferensi.
        }
      }
      setHandCount((current) => (current === nextHands.length ? current : nextHands.length));
    };

    const runFrame = (now: number): void => {
      if (disposed || now - lastRunAt < maxIntervalMs) {
        return;
      }

      lastRunAt = now;

      // Deteksi cahaya satu kali per detik dengan sampel kecil; frame tidak disimpan.
      if (now - lastLightCheckAt >= 1000) {
        lastLightCheckAt = now;
        captureVideoFrame(videoElement)
          .then((source) => {
            if (disposed) {
              return;
            }

            const nextLowLight = isLowLight(averageLuminance(source));
            if (nextLowLight !== lastLowLightRef.current) {
              lastLowLightRef.current = nextLowLight;
              setLowLight(nextLowLight);
              onLowLightRef.current?.(nextLowLight);
            }
          })
          .catch(() => {});
      }

      try {
        const result = landmarker.detectForVideo(videoElement, now);
        publishHands(result.landmarks);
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
      publishHands([]);
      lastLowLightRef.current = false;
      setLowLight(false);

      if (typeof videoElement.requestVideoFrameCallback === "function") {
        videoElement.cancelVideoFrameCallback(frameHandle);
      }

      if (rafHandle !== 0) {
        cancelAnimationFrame(rafHandle);
      }
    };
  }, [video, landmarker, maxFpsValue]);

  return { handCount, lowLight, subscribe, getHands };
}
