"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";

import { createCommitEngine, sensitivityConfig } from "@/features/translator/domain/commit-engine";
import { extractFeatures } from "@/features/translator/domain/extract-features";
import {
  createStabilityGate,
  pilotStabilityConfig,
} from "@/features/collector/domain/stability-gate";
import { useHandTracking } from "@/features/camera/hooks/use-hand-tracking";
import type { LandmarkerLike } from "@/lib/ml/landmarker";
import {
  selectPrediction,
  matchesExpectedLabel,
} from "@/features/translator-test/domain/prediction";
import {
  predictFeatures,
  type LoadedExperimentModel,
} from "@/features/translator-test/data/experiment-model";
import { toHandObservations } from "@/features/translator-test/data/hand-observations";

const SPOT_CHECK_TARGET = 10;

export function useLivePrediction(
  video: RefObject<HTMLVideoElement | null>,
  landmarker: LandmarkerLike | null,
  model: LoadedExperimentModel | null,
  expectedLabel: string,
) {
  const [prediction, setPrediction] = useState<ReturnType<typeof selectPrediction>>(null);
  const [predictionFailed, setPredictionFailed] = useState(false);
  const [text, setText] = useState("");
  const [spotActive, setSpotActive] = useState(false);
  const [spotCount, setSpotCount] = useState(0);
  const [spotCorrect, setSpotCorrect] = useState(0);
  const [lastSpotMatched, setLastSpotMatched] = useState<boolean | null>(null);
  const [lastSpotLabel, setLastSpotLabel] = useState<string | null>(null);
  const engine = useMemo(() => createCommitEngine(sensitivityConfig("sedang")), []);
  const stabilityGate = useMemo(() => createStabilityGate(pilotStabilityConfig), []);
  const inFlightRef = useRef(false);
  const versionRef = useRef(0);
  const spotActiveRef = useRef(false);
  const expectedLabelRef = useRef(expectedLabel);
  const spotCountRef = useRef(0);
  const spotCorrectRef = useRef(0);
  const spotPredictionRef = useRef<{ label: string; since: number } | null>(null);

  useEffect(() => {
    expectedLabelRef.current = expectedLabel;
  }, [expectedLabel]);

  const clearText = useCallback(() => {
    versionRef.current += 1;
    engine.reset();
    setText("");
  }, [engine]);

  const stopSpotCheck = useCallback(() => {
    spotActiveRef.current = false;
    spotPredictionRef.current = null;
    setSpotActive(false);
    stabilityGate.reset();
    spotPredictionRef.current = null;
  }, [stabilityGate]);

  const startSpotCheck = useCallback(() => {
    spotCountRef.current = 0;
    spotCorrectRef.current = 0;
    setSpotCount(0);
    setSpotCorrect(0);
    setLastSpotMatched(null);
    setLastSpotLabel(null);
    stabilityGate.reset();
    spotActiveRef.current = true;
    setSpotActive(true);
  }, [stabilityGate]);

  const resetSession = useCallback(() => {
    clearText();
    setPrediction(null);
    stopSpotCheck();
    spotCountRef.current = 0;
    spotCorrectRef.current = 0;
    setSpotCount(0);
    setSpotCorrect(0);
    setLastSpotMatched(null);
    setLastSpotLabel(null);
  }, [clearText, stopSpotCheck]);

  const processFrame = useCallback(
    async (result: HandLandmarkerResult, at: number): Promise<void> => {
      const observations = toHandObservations(result);
      if (!observations || observations.length === 0) {
        versionRef.current += 1;
        spotPredictionRef.current = null;
        setPrediction(null);
        setPredictionFailed(false);
        stabilityGate.observe(null, at);
        const events = engine.push(null, at);
        if (events.length > 0)
          setText((current) => current + events.map((event) => event.value).join(""));
        return;
      }

      const videoElement = video.current;
      if (!videoElement) return;
      const features = extractFeatures({
        width: videoElement.videoWidth,
        height: videoElement.videoHeight,
        hands: observations,
      });
      if (!features) {
        versionRef.current += 1;
        spotPredictionRef.current = null;
        setPrediction(null);
        stabilityGate.observe(null, at);
        engine.push(null, at);
        return;
      }
      if (!model || inFlightRef.current) return;

      inFlightRef.current = true;
      const frameVersion = ++versionRef.current;
      try {
        const probabilities = await predictFeatures(model, features);
        if (frameVersion !== versionRef.current) return;
        const nextPrediction = selectPrediction(probabilities, model.meta.outputLabels);
        if (!nextPrediction) throw new Error("Model output failed validation");
        setPredictionFailed(false);
        setPrediction(nextPrediction);
        const events = engine.push(nextPrediction, performance.now());
        if (events.length > 0)
          setText((current) => current + events.map((event) => event.value).join(""));

        if (spotActiveRef.current && nextPrediction) {
          const now = performance.now();
          const gateState = stabilityGate.observe(features, now);
          if (spotPredictionRef.current?.label !== nextPrediction.label) {
            spotPredictionRef.current = { label: nextPrediction.label, since: now };
          }
          if (
            gateState === "stable" &&
            now - (spotPredictionRef.current?.since ?? now) >= pilotStabilityConfig.stableMs
          ) {
            const matched = matchesExpectedLabel(expectedLabelRef.current, nextPrediction);
            const nextCount = spotCountRef.current + 1;
            const nextCorrect = spotCorrectRef.current + (matched ? 1 : 0);
            spotCountRef.current = nextCount;
            spotCorrectRef.current = nextCorrect;
            setSpotCount(nextCount);
            setSpotCorrect(nextCorrect);
            setLastSpotMatched(matched);
            setLastSpotLabel(nextPrediction.label);
            stabilityGate.markCaptured(features);
            spotPredictionRef.current = null;
            if (nextCount >= SPOT_CHECK_TARGET) stopSpotCheck();
          }
        } else if (spotActiveRef.current) {
          spotPredictionRef.current = null;
          stabilityGate.observe(null, performance.now());
        }
      } catch {
        if (frameVersion === versionRef.current) {
          setPrediction(null);
          setPredictionFailed(true);
        }
      } finally {
        inFlightRef.current = false;
      }
    },
    [engine, model, stabilityGate, stopSpotCheck, video],
  );

  const onFrame = useCallback(
    (result: HandLandmarkerResult) => {
      void processFrame(result, performance.now());
    },
    [processFrame],
  );

  const tracking = useHandTracking({ video, landmarker, onFrame });

  return {
    tracking,
    prediction,
    predictionFailed,
    text,
    clearText,
    resetSession,
    spotActive,
    spotCount,
    spotCorrect,
    lastSpotMatched,
    lastSpotLabel,
    startSpotCheck,
    stopSpotCheck,
    spotCheckTarget: SPOT_CHECK_TARGET,
  };
}
