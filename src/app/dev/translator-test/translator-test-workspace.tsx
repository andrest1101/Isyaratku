"use client";

import { AlertTriangle, Camera, LockKeyhole } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { commonContent } from "@/content/id/common";
import { translatorTestContent } from "@/content/id/translator-test";
import { CANDIDATE_LABELS, type CandidateLabel } from "@/features/collector/domain/collection";
import { useCamera } from "@/features/camera/hooks/use-camera";
import { LandmarkCanvas } from "@/features/camera/ui/landmark-canvas";
import { useExperimentModel } from "@/features/translator-test/hooks/use-experiment-model";
import { useLivePrediction } from "@/features/translator-test/hooks/use-live-prediction";
import { ModelInfoPanel } from "@/features/translator-test/ui/model-info-panel";
import { LiveResultPanel } from "@/features/translator-test/ui/live-result-panel";
import { SpotCheckPanel } from "@/features/translator-test/ui/spot-check-panel";
import { loadHandLandmarker } from "@/lib/ml/landmarker";

export function TranslatorTestWorkspace() {
  const copy = translatorTestContent.page;
  const {
    state: cameraState,
    videoRef,
    start: startCameraHook,
    stop: stopCameraHook,
  } = useCamera();
  const { model, loading: modelLoading, failed: modelFailed } = useExperimentModel();
  const [landmarker, setLandmarker] = useState<Awaited<
    ReturnType<typeof loadHandLandmarker>
  > | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraFailed, setCameraFailed] = useState(false);
  const [expectedLabel, setExpectedLabel] = useState<CandidateLabel>(CANDIDATE_LABELS[0]);
  const mountedRef = useRef(false);
  const cameraActive = cameraState === "siap" || cameraState === "tidak-ada-tangan";
  const live = useLivePrediction(
    videoRef,
    cameraActive ? (landmarker?.landmarker ?? null) : null,
    model,
    expectedLabel,
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      landmarker?.dispose();
    };
  }, [landmarker]);

  useEffect(() => {
    document.documentElement.dataset.cameraActive = String(cameraActive);
    return () => {
      delete document.documentElement.dataset.cameraActive;
    };
  }, [cameraActive]);

  async function startCamera(): Promise<void> {
    if (!window.isSecureContext) {
      setCameraFailed(true);
      return;
    }
    if (!model || modelLoading || modelFailed) return;
    setCameraLoading(true);
    setCameraFailed(false);
    try {
      const loaded = landmarker ?? (await loadHandLandmarker());
      if (!mountedRef.current) {
        if (!landmarker) loaded.dispose();
        return;
      }
      if (!landmarker) setLandmarker(loaded);
      const started = await startCameraHook();
      if (!started) {
        if (!landmarker) {
          loaded.dispose();
          setLandmarker(null);
        }
        setCameraFailed(true);
      }
    } catch {
      setCameraFailed(true);
    } finally {
      if (mountedRef.current) setCameraLoading(false);
    }
  }

  function stopCamera(): void {
    live.resetSession();
    stopCameraHook();
  }

  const visibleMessage = modelLoading
    ? copy.modelLoading
    : modelFailed
      ? copy.modelError
      : cameraLoading
        ? copy.cameraHelp
        : cameraFailed
          ? window.isSecureContext
            ? copy.cameraError
            : copy.insecureContext
          : model
            ? copy.modelReady
            : copy.modelLoading;

  return (
    <>
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:rounded-control focus:bg-signal focus:px-4 focus:py-3 focus:font-semibold focus:text-on-signal"
      >
        {commonContent.skipToContent}
      </a>
      <main id="konten-utama" className="mx-auto max-w-7xl px-gutter py-10 md:px-8 md:py-16">
        <header className="mb-8 grid gap-5 border-b border-border pb-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="mb-3 font-mono text-label font-medium tracking-[0.16em] text-signal-text">
              {copy.eyebrow}
            </p>
            <h1 className="font-display text-h2 text-fg">{copy.title}</h1>
            <p className="mt-4 max-w-3xl text-base text-fg-muted">{copy.intro}</p>
          </div>
          <div className="flex items-center gap-2 rounded-control border border-border bg-surface px-4 py-3 text-sm text-fg-muted">
            <LockKeyhole aria-hidden="true" className="size-4 text-success" />
            <span>{copy.privacy}</span>
          </div>
        </header>

        <Card className="mb-8 border-signal/40 bg-surface-2 p-5 md:p-6">
          <div className="flex gap-4">
            <AlertTriangle aria-hidden="true" className="mt-1 size-5 shrink-0 text-signal-text" />
            <div>
              <h2 className="font-display text-xl font-bold text-fg">{copy.warningTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{copy.warning}</p>
            </div>
          </div>
        </Card>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,0.85fr)]">
          <section className="min-w-0" aria-label={copy.cameraHelp}>
            <div className="overflow-hidden rounded-panel border border-ink-soft bg-ink bg-noise shadow-card">
              <div className="relative aspect-[4/3] overflow-hidden sm:aspect-video">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  aria-label={copy.cameraHelp}
                  className="absolute inset-0 size-full object-cover"
                />
                <div className="absolute inset-0">
                  <LandmarkCanvas source={live.tracking} ariaLabel={copy.cameraHelp} />
                </div>
                {!cameraActive ? (
                  <div className="absolute inset-0 grid place-items-center bg-ink/65 px-8 text-center">
                    <div className="max-w-sm">
                      <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full border border-signal/35 bg-signal/10 text-signal">
                        <Camera aria-hidden="true" />
                      </span>
                      <p className="font-display text-2xl font-bold text-on-ink">
                        {copy.cameraIdle}
                      </p>
                      <p className="mt-2 text-sm text-on-ink/75" role="status" aria-live="polite">
                        {visibleMessage}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {cameraActive ? (
                <Button variant="secondary" onClick={stopCamera}>
                  {copy.cameraStop}
                </Button>
              ) : (
                <Button
                  disabled={!model || modelLoading || modelFailed || cameraLoading}
                  onClick={() => void startCamera()}
                >
                  <Camera aria-hidden="true" className="size-4" />
                  {copy.cameraStart}
                </Button>
              )}
              {cameraActive && live.tracking.handCount === 0 ? (
                <p className="text-sm text-fg-muted" role="status">
                  {copy.noHand}
                </p>
              ) : null}
            </div>
            {modelFailed ? (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <p className="text-sm text-danger" role="alert">
                  {copy.modelError}
                </p>
                <Button variant="secondary" onClick={() => window.location.reload()}>
                  {copy.retryModel}
                </Button>
              </div>
            ) : null}
            {cameraActive && model ? (
              <p className="mt-3 text-sm text-fg-muted" role="status" aria-live="polite">
                {model.meta.modelVersion}
              </p>
            ) : null}
          </section>

          <aside className="grid content-start gap-5">
            {model ? <ModelInfoPanel meta={model.meta} /> : null}
            <LiveResultPanel
              prediction={live.prediction}
              predictionFailed={live.predictionFailed}
              text={live.text}
              onClear={live.clearText}
              onReset={live.resetSession}
            />
            {model ? (
              <SpotCheckPanel
                expectedLabel={expectedLabel}
                onExpectedLabelChange={setExpectedLabel}
                active={live.spotActive}
                count={live.spotCount}
                correct={live.spotCorrect}
                target={live.spotCheckTarget}
                lastMatched={live.lastSpotMatched}
                lastPrediction={live.lastSpotLabel}
                onStart={live.startSpotCheck}
                onStop={live.stopSpotCheck}
              />
            ) : null}
          </aside>
        </div>
      </main>
    </>
  );
}
