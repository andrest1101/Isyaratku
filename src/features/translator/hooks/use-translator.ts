"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";

import { useHandTracking } from "@/features/camera/hooks/use-hand-tracking";
import type { LandmarkerLike } from "@/lib/ml/landmarker";
import type { TranslatorClassifier } from "@/features/translator/domain/classifier";
import {
  createCommitEngine,
  sensitivityConfig,
  type CommitEvent,
  type Prediction,
  type Sensitivity,
} from "@/features/translator/domain/commit-engine";
import { extractFeatures } from "@/features/translator/domain/extract-features";
import {
  appendCommitEvents,
  appendManualSpace,
  removeLastCharacter as removeLastTextCharacter,
} from "@/features/translator/domain/result-text";
import { toHandObservations } from "@/features/translator/data/hand-observations";

export interface TranslatorAnnouncement {
  id: number;
  type: CommitEvent["type"];
  value: string;
}

export interface UseTranslatorOptions {
  video: RefObject<HTMLVideoElement | null>;
  landmarker: LandmarkerLike | null;
  classifier: TranslatorClassifier | null;
  sensitivity: Sensitivity;
  autoSpace?: boolean;
  onCommit?: (event: CommitEvent) => void;
  onTrackingError?: (error: unknown) => void;
}

export interface TranslatorController {
  handCount: number;
  lowLight: boolean;
  subscribe: ReturnType<typeof useHandTracking>["subscribe"];
  getHands: ReturnType<typeof useHandTracking>["getHands"];
  text: string;
  prediction: Prediction | null;
  predictionFailed: boolean;
  announcement: TranslatorAnnouncement | null;
  appendSpace: () => void;
  removeLastCharacter: () => void;
  clearText: () => void;
  resetSession: () => void;
}

interface FrameContext {
  landmarker: LandmarkerLike | null;
  classifier: TranslatorClassifier | null;
  engine: ReturnType<typeof createCommitEngine>;
}

/**
 * Merangkai landmark -> ekstraksi fitur -> classifier -> commit engine.
 * Inferensi dibatasi satu permintaan berjalan agar frame tidak menumpuk;
 * hasil frame lama dibuang bila sudah ada frame/aksi yang lebih baru.
 */
export function useTranslator({
  video,
  landmarker,
  classifier,
  sensitivity,
  autoSpace = true,
  onCommit,
  onTrackingError,
}: UseTranslatorOptions): TranslatorController {
  const [text, setText] = useState("");
  const [predictionState, setPredictionState] = useState<Prediction | null>(null);
  const [predictionFailedState, setPredictionFailedState] = useState(false);
  const [announcement, setAnnouncement] = useState<TranslatorAnnouncement | null>(null);

  const engine = useMemo(
    () => createCommitEngine(sensitivityConfig(sensitivity, autoSpace)),
    [autoSpace, sensitivity],
  );
  const inFlightRef = useRef(false);
  const versionRef = useRef(0);
  const announcementIdRef = useRef(0);
  const contextRef = useRef<FrameContext>({ landmarker, classifier, engine });
  const onCommitRef = useRef(onCommit);

  useEffect(() => {
    onCommitRef.current = onCommit;
  }, [onCommit]);

  const applyEvents = useCallback((events: CommitEvent[]): void => {
    if (events.length === 0) {
      return;
    }
    setText((current) => appendCommitEvents(current, events));
    const last = events[events.length - 1];
    if (last) {
      announcementIdRef.current += 1;
      setAnnouncement({
        id: announcementIdRef.current,
        type: last.type,
        value: last.value,
      });
      onCommitRef.current?.(last);
    }
  }, []);

  const processFrame = useCallback(
    async (result: HandLandmarkerResult, at: number): Promise<void> => {
      const previousContext = contextRef.current;
      if (
        previousContext.landmarker !== landmarker ||
        previousContext.classifier !== classifier ||
        previousContext.engine !== engine
      ) {
        contextRef.current = { landmarker, classifier, engine };
        versionRef.current += 1;
        engine.reset();
        setPredictionState(null);
        setPredictionFailedState(false);
      }

      if (!classifier) {
        return;
      }

      const observations = toHandObservations(result);
      const videoElement = video.current;

      if (!observations || !videoElement || observations.length === 0) {
        versionRef.current += 1;
        setPredictionState(null);
        setPredictionFailedState(false);
        applyEvents(engine.push(null, at));
        return;
      }

      const features = extractFeatures({
        width: videoElement.videoWidth,
        height: videoElement.videoHeight,
        hands: observations,
      });

      if (!features) {
        versionRef.current += 1;
        setPredictionState(null);
        applyEvents(engine.push(null, at));
        return;
      }

      if (inFlightRef.current) {
        return;
      }

      inFlightRef.current = true;
      const frameVersion = ++versionRef.current;
      try {
        const nextPrediction = await classifier.predict(features);
        if (frameVersion !== versionRef.current) {
          return;
        }
        if (!nextPrediction) {
          throw new Error("Output prediksi tidak valid.");
        }
        setPredictionFailedState(false);
        setPredictionState(nextPrediction);
        applyEvents(engine.push(nextPrediction, performance.now()));
      } catch {
        if (frameVersion === versionRef.current) {
          setPredictionState(null);
          setPredictionFailedState(true);
        }
      } finally {
        inFlightRef.current = false;
      }
    },
    [applyEvents, classifier, engine, landmarker, video],
  );

  const onFrame = useCallback(
    (result: HandLandmarkerResult) => {
      void processFrame(result, performance.now());
    },
    [processFrame],
  );

  const tracking = useHandTracking({ video, landmarker, onFrame, onError: onTrackingError });

  const appendSpace = useCallback(() => {
    setText((current) => appendManualSpace(current));
  }, []);

  const removeLastCharacter = useCallback(() => {
    setText((current) => removeLastTextCharacter(current));
  }, []);

  const clearText = useCallback(() => {
    versionRef.current += 1;
    engine.reset();
    setText("");
  }, [engine]);

  const resetSession = useCallback(() => {
    versionRef.current += 1;
    engine.reset();
    setPredictionState(null);
    setPredictionFailedState(false);
    setText("");
  }, [engine]);

  return {
    handCount: tracking.handCount,
    lowLight: tracking.lowLight,
    subscribe: tracking.subscribe,
    getHands: tracking.getHands,
    text,
    prediction: landmarker ? predictionState : null,
    predictionFailed: landmarker ? predictionFailedState : false,
    announcement,
    appendSpace,
    removeLastCharacter,
    clearText,
    resetSession,
  };
}
