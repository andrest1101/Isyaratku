"use client";

import { AlertTriangle, Camera, Check, Info, RefreshCw, SkipForward, VideoOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CommitEvent } from "@/features/translator/domain/commit-engine";

import { Button } from "@/components/ui/button";
import { learnConfig } from "@/config/learn.config";
import type { LetterEntry } from "@/content/id/letters.schema";
import { learnContent } from "@/content/id/learn";
import { CameraPermissionDialog } from "@/features/camera/ui/camera-permission-dialog";
import { useModelClassifier } from "@/features/translator/hooks/use-model-classifier";
import { useTranslator } from "@/features/translator/hooks/use-translator";
import { useTranslatorCamera } from "@/features/translator/hooks/use-translator-camera";
import { useSettingsStore } from "@/features/settings/data/settings-store";
import { triggerSuccessFeedback } from "@/lib/feedback/feedback";
import { formatCopy } from "@/lib/format";

import { LatihCameraView } from "./latih-camera-view";
import { LetterReference } from "./letter-reference";

export interface LatihStepProps {
  letter: LetterEntry;
  onSuccess: (outcome: "first-try" | "retry") => void;
  onSkip: () => void;
  onContinue: () => void;
}

export function LatihStep({ letter, onSuccess, onSkip, onContinue }: LatihStepProps) {
  const copy = learnContent.lesson.latih;
  const camera = useTranslatorCamera();
  const { model, retry: retryModel } = useModelClassifier();
  const reduceMotion = useSettingsStore((state) => state.settings.reduceMotion);
  const [permissionOpen, setPermissionOpen] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [shake, setShake] = useState(false);
  const succeededRef = useRef(false);
  const outcomeRef = useRef<"first-try" | "retry">("first-try");
  const onSuccessRef = useRef(onSuccess);
  const shakeTimerRef = useRef<number | null>(null);
  const stopCamera = camera.stopCamera;
  const classifier = model.status === "ready" ? model.classifier : null;

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  const handleCommit = useCallback(
    (event: CommitEvent): void => {
      if (event.type !== "letter" || succeededRef.current) {
        return;
      }
      if (event.value === letter.letter) {
        succeededRef.current = true;
        const outcome = outcomeRef.current;
        setSucceeded(true);
        stopCamera();
        triggerSuccessFeedback({ sound: useSettingsStore.getState().settings.sound });
        onSuccessRef.current(outcome);
        return;
      }
      outcomeRef.current = "retry";
      setWrongCount((count) => count + 1);
      if (!reduceMotion) {
        setShake(true);
        if (shakeTimerRef.current !== null) {
          window.clearTimeout(shakeTimerRef.current);
        }
        shakeTimerRef.current = window.setTimeout(() => {
          setShake(false);
          shakeTimerRef.current = null;
        }, 360);
      }
    },
    [letter.letter, reduceMotion, stopCamera],
  );

  const translator = useTranslator({
    video: camera.videoRef,
    landmarker: camera.landmarkerActive,
    classifier,
    sensitivity: "sedang",
    onCommit: handleCommit,
    onTrackingError: camera.markTrackingError,
  });

  const handleRequestStart = useCallback((): void => {
    if (typeof window !== "undefined" && !window.isSecureContext) {
      camera.markInsecure();
      return;
    }
    if (model.status !== "ready") {
      return;
    }
    setPermissionOpen(true);
  }, [camera, model.status]);

  const handleAllow = useCallback((): void => {
    setPermissionOpen(false);
    void camera.startCamera();
  }, [camera]);

  const stream = camera.stream;
  const handCount = translator.handCount;
  const lowLight = translator.lowLight;

  const cameraError = camera.environmentBlocked
    ? "insecure"
    : camera.trackingFailed || camera.cameraState === "error"
      ? "error"
      : camera.cameraState === "ditolak"
        ? "denied"
        : camera.cameraState === "tidak-ada-kamera"
          ? "no-camera"
          : camera.cameraState === "dipakai-lain"
            ? "busy"
            : camera.cameraState === "tidak-aman"
              ? "insecure"
              : null;

  const errorText =
    cameraError === "insecure"
      ? copy.insecure
      : cameraError === "denied"
        ? copy.denied
        : cameraError === "no-camera"
          ? copy.noCamera
          : cameraError === "busy"
            ? copy.busy
            : cameraError === "error"
              ? copy.error
              : null;

  const liveStatus = camera.loadingModel
    ? copy.loadingModel
    : lowLight
      ? copy.lowLight
      : handCount === 0
        ? copy.noHand
        : formatCopy(copy.handSeen, { letter: letter.letter });

  const isDynamic = letter.dynamic;
  const reference = (
    <div className="grid gap-4">
      <div className="mx-auto w-full max-w-xs">
        <LetterReference
          letter={letter.letter}
          imageSrc={letter.imageSrc}
          imageAlt={letter.imageAlt}
          imageLabel={copy.referenceLabel}
          fallbackText={learnContent.lesson.kenali.descriptionLabel}
          ready={letter.status === "ready"}
        />
      </div>
      <p className="text-center text-sm leading-relaxed text-fg-muted">
        {learnContent.lesson.kenali.descriptionLabel}: {letter.description}
      </p>
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:items-start">
      {reference}

      <div className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6">
        <h2 className="font-display text-2xl font-bold text-fg md:text-3xl">
          {formatCopy(learnContent.lesson.steps.latih.title, { letter: letter.letter })}
        </h2>

        {isDynamic ? (
          <div className="mt-5 rounded-card border border-signal/60 bg-signal/10 p-5">
            <h3 className="font-display text-xl font-bold text-fg">{copy.dynamicTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{copy.dynamicText}</p>
            <Button className="mt-4" onClick={onSkip}>
              {copy.dynamicAction}
            </Button>
          </div>
        ) : (
          <>
            <p className="mt-2 text-base text-fg-muted">{copy.prompt}</p>

            <div className="mt-5 grid gap-3">
              {model.status === "loading" ? (
                <p className="flex items-center gap-2 text-sm text-fg-muted" role="status">
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-2 border-border border-t-signal"
                  />
                  {copy.loadingModel}
                </p>
              ) : null}

              {model.status === "unavailable" ? (
                <div className="rounded-card border border-border bg-surface-2 p-4">
                  <p className="flex items-center gap-2 font-semibold text-fg">
                    <Info aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
                    {copy.modelUnavailableTitle}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-fg-muted">
                    {copy.modelUnavailableText}
                  </p>
                </div>
              ) : null}

              {model.status === "error" ? (
                <div className="rounded-card border border-danger/50 bg-danger/10 p-4">
                  <p className="flex items-center gap-2 font-semibold text-fg">
                    <AlertTriangle aria-hidden="true" className="size-4 shrink-0 text-danger" />
                    {copy.modelErrorTitle}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-fg-muted">
                    {copy.modelErrorText}
                  </p>
                  <Button variant="secondary" className="mt-3" onClick={retryModel}>
                    <RefreshCw aria-hidden="true" className="size-4" />
                    {copy.cameraRetry}
                  </Button>
                </div>
              ) : null}
            </div>

            {stream ? (
              <div className="mt-5">
                <LatihCameraView
                  videoRef={camera.videoRef}
                  mirror={camera.mirror}
                  cameraAriaLabel={copy.cameraAriaLabel}
                  handCount={handCount}
                  shake={shake}
                  source={{
                    subscribe: translator.subscribe,
                    getHands: translator.getHands,
                  }}
                />

                <div
                  role="status"
                  aria-live="polite"
                  className="mt-4 flex items-start gap-2 rounded-control border border-border bg-surface-2 px-4 py-3 text-sm text-fg-muted"
                >
                  <Camera aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-signal-text" />
                  <span>
                    {succeeded ? formatCopy(copy.success, { letter: letter.letter }) : liveStatus}
                  </span>
                </div>
              </div>
            ) : null}

            <div aria-live="polite" className="mt-4 grid gap-2">
              {succeeded ? (
                <p className="flex items-start gap-2 rounded-control border border-success/60 bg-success/15 px-4 py-3 text-sm font-medium text-fg">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
                  <span>{formatCopy(copy.success, { letter: letter.letter })}</span>
                </p>
              ) : wrongCount > 0 ? (
                <div className="rounded-control border border-danger/50 bg-danger/10 px-4 py-3 text-sm">
                  <p className="flex items-center gap-2 font-medium text-fg">
                    <AlertTriangle aria-hidden="true" className="size-4 shrink-0 text-danger" />
                    {copy.wrong}
                  </p>
                  <p className="mt-1 text-fg-muted">{copy.retryHint}</p>
                </div>
              ) : null}

              {errorText ? (
                <p className="flex items-start gap-2 rounded-control border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-fg">
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-danger"
                  />
                  <span>{errorText}</span>
                </p>
              ) : null}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              {succeeded ? (
                <Button onClick={onContinue}>{learnContent.lesson.nextStep}</Button>
              ) : stream ? (
                <Button variant="secondary" onClick={stopCamera}>
                  <VideoOff aria-hidden="true" className="size-4" />
                  {copy.cameraStop}
                </Button>
              ) : (
                <Button
                  onClick={handleRequestStart}
                  disabled={model.status !== "ready" || camera.loadingModel}
                >
                  <Camera aria-hidden="true" className="size-4" />
                  {copy.cameraStart}
                </Button>
              )}

              {!succeeded ? (
                <Button variant="secondary" onClick={onSkip}>
                  <SkipForward aria-hidden="true" className="size-4" />
                  {copy.skipCamera}
                </Button>
              ) : null}
            </div>

            {!succeeded && (model.status === "unavailable" || model.status === "error") ? (
              <div className="mt-4 rounded-control border border-border bg-surface-2 px-4 py-3 text-sm leading-relaxed text-fg-muted">
                <p>{copy.skipCameraHint}</p>
                <p className="mt-1">{copy.skipWarning}</p>
              </div>
            ) : null}

            <p className="mt-4 text-xs leading-relaxed text-fg-muted">
              {formatCopy(copy.xpHint, {
                first: learnConfig.xp.practiceFirstTry,
                retry: learnConfig.xp.practiceRetry,
              })}
            </p>
          </>
        )}

        <CameraPermissionDialog
          open={permissionOpen}
          onOpenChange={setPermissionOpen}
          onAllow={handleAllow}
        />
      </div>
    </div>
  );
}
