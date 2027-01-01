"use client";

import {
  AlertCircle,
  Camera,
  Check,
  Lightbulb,
  LockKeyhole,
  Maximize2,
  Minimize2,
  RefreshCw,
  VideoOff,
} from "lucide-react";
import type { RefObject } from "react";

import { Button } from "@/components/ui/button";
import { cameraContent } from "@/content/id/camera";
import { translatorContent } from "@/content/id/translator";
import type { CameraState } from "@/features/camera/domain/camera-state";
import type { HandsSource } from "@/features/camera/hooks/use-hand-tracking";
import { CameraFrame } from "@/features/camera/ui/camera-frame";
import { LandmarkCanvas } from "@/features/camera/ui/landmark-canvas";
import { ModelLoader } from "@/features/camera/ui/model-loader";
import type { Prediction } from "@/features/translator/domain/commit-engine";

import { ConfidenceMeter } from "./confidence-meter";

function StatusMark({ state }: { state: CameraState }) {
  if (state === "siap" || state === "tidak-ada-tangan") {
    return <Check aria-hidden="true" className="size-5 text-success" />;
  }
  if (state === "tidak-aman") {
    return <LockKeyhole aria-hidden="true" className="size-5 text-danger" />;
  }
  if (state === "cahaya-kurang") {
    return <Lightbulb aria-hidden="true" className="size-5 text-signal-text" />;
  }
  if (state === "izin-belum" || state === "memuat-model") {
    return <Camera aria-hidden="true" className="size-5 text-signal-text" />;
  }
  return <AlertCircle aria-hidden="true" className="size-5 text-danger" />;
}

export interface TranslatorStageProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  mirror: boolean;
  state: CameraState;
  stateTitle: string;
  stateText: string;
  loadingModel: boolean;
  modelProgress: number | null;
  handSource: HandsSource;
  handCount: number;
  prediction: Prediction | null;
  fullscreen: boolean;
  onStartRequest: () => void;
  onStopCamera: () => void;
  onReload: () => void;
  onShowTips: () => void;
  onToggleFullscreen: () => void;
}

export function TranslatorStage({
  videoRef,
  stream,
  mirror,
  state,
  stateTitle,
  stateText,
  loadingModel,
  modelProgress,
  handSource,
  handCount,
  prediction,
  fullscreen,
  onStartRequest,
  onStopCamera,
  onReload,
  onShowTips,
  onToggleFullscreen,
}: TranslatorStageProps) {
  const cameraCopy = cameraContent;
  const actions = translatorContent.actions;

  return (
    <div
      className={
        fullscreen
          ? "min-w-0"
          : "min-w-0 rounded-panel border border-border bg-surface p-3 shadow-card md:p-4"
      }
    >
      <CameraFrame handDetected={handCount > 0}>
        <div
          className={
            fullscreen
              ? "relative h-[58svh] min-h-64 overflow-hidden bg-ink-deep"
              : "relative aspect-[4/3] overflow-hidden bg-ink-deep"
          }
        >
          <video
            ref={videoRef}
            aria-label={cameraCopy.canvasAriaLabel}
            autoPlay
            muted
            playsInline
            className={`absolute inset-0 size-full object-cover ${mirror ? "-scale-x-100" : ""}`}
          />
          <div className={`absolute inset-0 ${mirror ? "-scale-x-100" : ""}`}>
            <LandmarkCanvas source={handSource} ariaLabel={cameraCopy.canvasAriaLabel} />
          </div>
          {!stream ? (
            <div className="absolute inset-0 grid place-items-center bg-ink/65 px-8 text-center">
              <div className="max-w-sm">
                <span className="mx-auto mb-5 grid size-16 place-items-center rounded-full border border-signal/35 bg-signal/10 text-signal">
                  <Camera aria-hidden="true" className="size-7" />
                </span>
                <p className="font-display text-2xl font-bold text-on-ink">{stateTitle}</p>
                <p className="mt-2 text-sm text-on-ink/75">{stateText}</p>
                {loadingModel ? (
                  <div className="mt-5 flex justify-center">
                    <ModelLoader percent={modelProgress} />
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
        <div className="border-t border-on-ink/15 bg-ink px-4 py-3">
          <ConfidenceMeter prediction={prediction} />
        </div>
      </CameraFrame>

      <div
        className={
          fullscreen
            ? "mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            : "mt-3 flex flex-col gap-4 px-1 pb-1 sm:flex-row sm:items-center sm:justify-between"
        }
      >
        <div className="flex min-h-12 items-center gap-3" role="status">
          <StatusMark state={state} />
          <div>
            <p className="font-semibold text-fg">{stateTitle}</p>
            <p className="text-sm text-fg-muted">{stateText}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {stream ? (
            <>
              {state === "cahaya-kurang" ? (
                <Button variant="secondary" onClick={onShowTips}>
                  <Lightbulb aria-hidden="true" className="size-4" />
                  {cameraCopy.states["cahaya-kurang"].action}
                </Button>
              ) : null}
              <Button variant="secondary" onClick={onStopCamera}>
                <VideoOff aria-hidden="true" className="size-4" />
                {cameraCopy.actions.stopCamera}
              </Button>
              <Button variant="secondary" onClick={onToggleFullscreen}>
                {fullscreen ? (
                  <Minimize2 aria-hidden="true" className="size-4" />
                ) : (
                  <Maximize2 aria-hidden="true" className="size-4" />
                )}
                {fullscreen ? actions.exitFullscreen : actions.fullscreen}
              </Button>
            </>
          ) : state === "tidak-aman" || loadingModel || state === "memuat-model" ? null : state ===
            "error" ? (
            <Button variant="secondary" onClick={onReload}>
              <RefreshCw aria-hidden="true" className="size-4" />
              {cameraCopy.states.error.action ?? cameraCopy.page.retryLabel}
            </Button>
          ) : state === "izin-belum" ? (
            <Button onClick={onStartRequest}>
              <Camera aria-hidden="true" className="size-4" />
              {cameraCopy.actions.startCamera}
            </Button>
          ) : (
            <Button onClick={onStartRequest}>
              <RefreshCw aria-hidden="true" className="size-4" />
              {cameraCopy.page.retryLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
