"use client";

import {
  AlertCircle,
  Camera,
  Check,
  Lightbulb,
  LockKeyhole,
  RefreshCw,
  VideoOff,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cameraContent } from "@/content/id/camera";
import type { CameraState } from "@/features/camera/domain/camera-state";
import { useCamera } from "@/features/camera/hooks/use-camera";
import { useHandTracking } from "@/features/camera/hooks/use-hand-tracking";
import { loadHandLandmarker } from "@/lib/ml/landmarker";

import { CameraFrame } from "./camera-frame";
import { CameraPermissionDialog } from "./camera-permission-dialog";
import { LandmarkCanvas } from "./landmark-canvas";
import { ModelLoader } from "./model-loader";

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

export function CameraWorkspace() {
  const {
    state: cameraState,
    stream,
    videoRef,
    devices,
    mirror,
    selectedDeviceId,
    start,
    stop,
    refreshDevices,
    setMirror,
    selectDevice,
  } = useCamera();
  const [permissionOpen, setPermissionOpen] = useState(false);
  const [loadingModel, setLoadingModel] = useState(false);
  const [modelProgress, setModelProgress] = useState<number | null>(null);
  const [modelFailed, setModelFailed] = useState(false);
  const [environmentBlocked, setEnvironmentBlocked] = useState(false);
  const [landmarker, setLandmarker] = useState<Awaited<
    ReturnType<typeof loadHandLandmarker>
  > | null>(null);
  const [showTips, setShowTips] = useState(false);
  const mountedRef = useRef(false);

  const activeLandmarker = stream && !modelFailed ? (landmarker?.landmarker ?? null) : null;
  const tracking = useHandTracking({
    video: videoRef,
    landmarker: activeLandmarker,
    onError: () => setModelFailed(true),
  });
  const state = useMemo<CameraState>(() => {
    if (environmentBlocked) return "tidak-aman";
    if (modelFailed) return "error";
    if (loadingModel) return "memuat-model";
    if (cameraState === "siap" && tracking.lowLight) return "cahaya-kurang";
    if (cameraState === "siap" && tracking.hands.length === 0) return "tidak-ada-tangan";
    return cameraState;
  }, [
    cameraState,
    environmentBlocked,
    loadingModel,
    modelFailed,
    tracking.hands.length,
    tracking.lowLight,
  ]);
  const stateContent = cameraContent.states[state];
  const stateText =
    state === "memuat-model" ? cameraContent.modelLoader.loadingLabel : stateContent.text;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.cameraActive = String(Boolean(stream));

    return () => {
      delete document.documentElement.dataset.cameraActive;
    };
  }, [stream]);

  useEffect(() => {
    void refreshDevices();
    const devices = navigator.mediaDevices;
    if (!devices?.addEventListener) return;

    const refresh = (): void => {
      void refreshDevices();
    };
    devices.addEventListener("devicechange", refresh);
    return () => devices.removeEventListener("devicechange", refresh);
  }, [refreshDevices]);

  useEffect(() => {
    return () => {
      landmarker?.dispose();
    };
  }, [landmarker]);

  async function startCamera(): Promise<void> {
    if (!window.isSecureContext) {
      setPermissionOpen(false);
      setEnvironmentBlocked(true);
      return;
    }

    setPermissionOpen(false);
    setModelFailed(false);
    setLoadingModel(true);
    setModelProgress(null);

    try {
      const loaded =
        landmarker ??
        (await loadHandLandmarker(undefined, (percent) => {
          if (mountedRef.current) setModelProgress(percent);
        }));
      if (!mountedRef.current) {
        if (!landmarker) loaded.dispose();
        return;
      }
      if (!landmarker) setLandmarker(loaded);
      setLoadingModel(false);
      const started = await start(selectedDeviceId || undefined);
      if (!started && !landmarker) {
        setLandmarker(null);
      }
    } catch {
      setLoadingModel(false);
      setModelFailed(true);
      // Error teknis tidak diteruskan ke UI; gunakan state yang sudah ditentukan.
    }
  }

  function stopCamera(): void {
    stop();
  }

  const canStart = !stream && state !== "tidak-aman";

  return (
    <section className="mx-auto w-full max-w-7xl px-gutter py-10 md:px-8 md:py-16">
      <div className="mb-8 grid gap-6 border-b border-border pb-8 md:grid-cols-[1fr_auto] md:items-end">
        <div className="max-w-3xl">
          <p className="mb-3 flex items-center gap-3 font-mono text-label font-medium text-signal-text">
            <span aria-hidden="true" className="h-px w-8 bg-signal" />
            {cameraContent.page.eyebrow}
          </p>
          <h1 className="font-display text-h2 text-balance text-fg">{cameraContent.page.title}</h1>
          <p className="mt-4 max-w-2xl text-base text-fg-muted">{cameraContent.page.note}</p>
        </div>
        <div className="flex items-center gap-2 rounded-control border border-border bg-surface px-4 py-3 text-sm text-fg-muted">
          <LockKeyhole aria-hidden="true" className="size-4 shrink-0 text-success" />
          <span>{cameraContent.page.privacy}</span>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)] lg:items-start">
        <div className="min-w-0">
          <CameraFrame handDetected={tracking.hands.length > 0}>
            <div className="relative aspect-[4/3] overflow-hidden bg-ink-deep sm:aspect-video">
              <video
                ref={videoRef}
                aria-label={cameraContent.canvasAriaLabel}
                autoPlay
                muted
                playsInline
                className={`absolute inset-0 size-full object-cover ${mirror ? "-scale-x-100" : ""}`}
              />
              <div className={`absolute inset-0 ${mirror ? "-scale-x-100" : ""}`}>
                <LandmarkCanvas hands={tracking.hands} ariaLabel={cameraContent.canvasAriaLabel} />
              </div>
              {!stream ? (
                <div className="absolute inset-0 grid place-items-center bg-ink/65 px-8 text-center">
                  <div className="max-w-sm">
                    <span className="mx-auto mb-5 grid size-16 place-items-center rounded-full border border-signal/35 bg-signal/10 text-signal">
                      <Camera aria-hidden="true" className="size-7" />
                    </span>
                    <p className="font-display text-2xl font-bold text-on-ink">
                      {stateContent.title}
                    </p>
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
          </CameraFrame>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-h-12 items-center gap-3" role="status" aria-live="polite">
              <StatusMark state={state} />
              <div>
                <p className="font-semibold text-fg">{stateContent.title}</p>
                <p className="text-sm text-fg-muted">{stateText}</p>
              </div>
            </div>
            {stream ? (
              <Button variant="secondary" onClick={stopCamera}>
                <VideoOff aria-hidden="true" className="size-4" />
                {cameraContent.actions.stopCamera}
              </Button>
            ) : canStart ? (
              <Button
                onClick={() => {
                  if (!window.isSecureContext) {
                    setEnvironmentBlocked(true);
                    return;
                  }
                  setPermissionOpen(true);
                }}
              >
                <Camera aria-hidden="true" className="size-4" />
                {cameraContent.actions.startCamera}
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setPermissionOpen(true)}>
                <RefreshCw aria-hidden="true" className="size-4" />
                {state === "izin-belum"
                  ? cameraContent.actions.startCamera
                  : cameraContent.page.retryLabel}
              </Button>
            )}
          </div>
        </div>

        <aside className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-7">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-label font-medium tracking-[0.14em] text-signal-text">
                {cameraContent.page.liveViewLabel}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-fg">
                {cameraContent.page.liveViewTitle}
              </h2>
            </div>
            <span className="rounded-pill border border-border bg-surface-2 px-3 py-1 font-mono text-xs text-fg-muted">
              <span aria-label={cameraContent.page.handCountLabel}>{tracking.hands.length}/2</span>
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <label className="grid gap-2 text-sm font-medium text-fg" htmlFor="camera-device">
              {cameraContent.page.deviceLabel}
              <select
                id="camera-device"
                value={selectedDeviceId}
                onChange={(event) => selectDevice(event.currentTarget.value)}
                className="min-h-12 w-full rounded-control border border-border bg-surface px-3 text-fg outline-none focus-visible:ring-2 focus-visible:ring-signal"
              >
                <option value="">{cameraContent.page.defaultDevice}</option>
                {devices
                  .filter((device) => device.kind === "videoinput")
                  .map((device, index) => (
                    <option key={device.deviceId} value={device.deviceId}>
                      {device.label ||
                        cameraContent.page.deviceFallback.replace("{number}", String(index + 1))}
                    </option>
                  ))}
              </select>
            </label>
            <label className="flex min-h-12 items-center gap-3 rounded-control border border-border bg-surface-2 px-3 text-sm font-medium text-fg">
              <input
                type="checkbox"
                checked={mirror}
                onChange={(event) => setMirror(event.currentTarget.checked)}
                className="size-5 accent-signal"
              />
              {cameraContent.actions.mirror}
            </label>
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <button
              type="button"
              aria-expanded={showTips}
              onClick={() => setShowTips((current) => !current)}
              className="flex min-h-12 w-full items-center justify-between gap-4 text-left font-semibold text-fg"
            >
              <span className="flex items-center gap-3">
                <Lightbulb aria-hidden="true" className="size-5 text-signal-text" />
                {cameraContent.page.tipsTitle}
              </span>
              <span className="text-sm text-link">
                {showTips ? cameraContent.page.hideTipsLabel : cameraContent.page.showTipsLabel}
              </span>
            </button>
            {showTips ? (
              <ul className="mt-3 grid gap-3 border-l-2 border-signal pl-4 text-sm text-fg-muted">
                {cameraContent.lowLightTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </aside>
      </div>

      <CameraPermissionDialog
        open={permissionOpen}
        onOpenChange={setPermissionOpen}
        onAllow={() => void startCamera()}
      />
    </section>
  );
}
