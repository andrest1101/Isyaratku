"use client";

import { AlertTriangle, Camera, Download, LockKeyhole, Pause, Play, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { commonContent } from "@/content/id/common";
import { collectorContent } from "@/content/id/collector";
import {
  CANDIDATE_LABELS,
  createCollectionSample,
  makeCollectionExport,
  summarizeSamples,
  type CollectionSample,
  type CandidateLabel,
} from "@/features/collector/domain/collection";
import {
  createStabilityGate,
  pilotStabilityConfig,
} from "@/features/collector/domain/stability-gate";
import { extractFeatures } from "@/features/translator/domain/extract-features";
import type { HandObservation } from "@/features/translator/domain/extract-features";
import { useCamera } from "@/features/camera/hooks/use-camera";
import { useHandTracking } from "@/features/camera/hooks/use-hand-tracking";
import { loadHandLandmarker } from "@/lib/ml/landmarker";

import { LandmarkCanvas } from "@/features/camera/ui/landmark-canvas";

type LightCondition = "terang" | "sedang" | "redup" | "belum-dinilai";
type DistanceCondition = "dekat" | "sedang" | "jauh" | "belum-dinilai";
type BackgroundCondition = "polos" | "ramai" | "belum-dinilai";
type SessionStatus = "idle" | "countdown" | "active" | "paused" | "complete";
const SESSION_TARGET = 10;
const COUNTDOWN_SECONDS = 3;

function toObservations(result: HandLandmarkerResult): HandObservation[] | null {
  const observations: HandObservation[] = [];
  for (let index = 0; index < result.landmarks.length; index += 1) {
    const category = result.handedness[index]?.[0];
    const landmarks = result.landmarks[index];
    if (
      !category ||
      !landmarks ||
      (category.categoryName !== "Left" && category.categoryName !== "Right")
    ) {
      return null;
    }
    observations.push({
      handedness: category.categoryName,
      score: category.score,
      landmarks: landmarks.map(({ x, y, z }) => ({ x, y, z })),
    });
  }
  return observations;
}

function downloadJson(data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `isyaratku-bisindo-pilot-${new Date().toISOString().replaceAll(":", "-")}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ConditionSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: T;
  options: readonly string[];
  onChange: (value: T) => void;
  disabled: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium text-fg">
      {label}
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.value as T)}
        className="min-h-12 rounded-control border border-border bg-surface px-3 text-fg outline-none focus-visible:ring-2 focus-visible:ring-signal"
      >
        {options.map((option) => (
          <option key={option} value={option.toLowerCase().replaceAll(" ", "-")}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CollectionWorkspace() {
  const copy = collectorContent.page;
  const { stream, videoRef, start, stop } = useCamera();
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [signerId, setSignerId] = useState("");
  const [label, setLabel] = useState<CandidateLabel>(CANDIDATE_LABELS[0]);
  const [light, setLight] = useState<LightCondition>("belum-dinilai");
  const [distance, setDistance] = useState<DistanceCondition>("belum-dinilai");
  const [background, setBackground] = useState<BackgroundCondition>("belum-dinilai");
  const [samples, setSamples] = useState<CollectionSample[]>([]);
  const [message, setMessage] = useState("");
  const [modelError, setModelError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>("idle");
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [sessionCount, setSessionCount] = useState(0);
  const [landmarker, setLandmarker] = useState<Awaited<
    ReturnType<typeof loadHandLandmarker>
  > | null>(null);
  const latestFrameRef = useRef<{ width: number; height: number; hands: HandObservation[] } | null>(
    null,
  );
  const mountedRef = useRef(false);
  const gateRef = useRef(createStabilityGate(pilotStabilityConfig));
  const sessionStatusRef = useRef<SessionStatus>("idle");
  const sessionCountRef = useRef(0);
  const configRef = useRef({ label, signerId, light, distance, background });
  useEffect(() => {
    configRef.current = { label, signerId, light, distance, background };
  }, [background, distance, label, light, signerId]);

  const setSession = useCallback((status: SessionStatus) => {
    sessionStatusRef.current = status;
    setSessionStatus(status);
    if (status !== "active") gateRef.current.reset();
  }, []);

  const appendSample = useCallback(
    (
      frame: { width: number; height: number; hands: HandObservation[] },
      features: Float32Array,
    ) => {
      const config = configRef.current;
      const result = createCollectionSample({
        id: crypto.randomUUID(),
        label: config.label,
        signerId: config.signerId,
        capturedAt: new Date().toISOString(),
        width: frame.width,
        height: frame.height,
        hands: frame.hands,
        lightCondition: config.light,
        distanceCondition: config.distance,
        backgroundCondition: config.background,
      });
      if (!result.ok) {
        setMessage(result.reason === "invalid-signer" ? copy.invalidSigner : copy.invalidFrame);
        setSession("paused");
        return;
      }
      setSamples((current) => [...current, result.sample]);
      const nextCount = sessionCountRef.current + 1;
      sessionCountRef.current = nextCount;
      setSessionCount(nextCount);
      gateRef.current.markCaptured(features);
      setMessage(copy.sampleSaved);
      if (nextCount >= SESSION_TARGET) setSession("complete");
    },
    [copy.invalidFrame, copy.invalidSigner, copy.sampleSaved, setSession],
  );

  const tracking = useHandTracking({
    video: videoRef,
    landmarker: stream && !modelError ? (landmarker?.landmarker ?? null) : null,
    onFrame: (result) => {
      const video = videoRef.current;
      const hands = toObservations(result);
      if (!video || !hands) {
        latestFrameRef.current = null;
        return;
      }
      const frame = { width: video.videoWidth, height: video.videoHeight, hands };
      latestFrameRef.current = frame;
      if (sessionStatusRef.current !== "active") return;
      const features = hands.length > 0 ? extractFeatures(frame) : null;
      const status = gateRef.current.observe(features, performance.now());
      if (status === "stable" && features) appendSample(frame, features);
    },
    onError: () => setModelError(true),
  });
  const counts = useMemo(() => summarizeSamples(samples), [samples]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      landmarker?.dispose();
    };
  }, [landmarker]);

  useEffect(() => {
    document.documentElement.dataset.cameraActive = String(Boolean(stream));
    return () => {
      delete document.documentElement.dataset.cameraActive;
    };
  }, [stream]);

  useEffect(() => {
    if (!stream) latestFrameRef.current = null;
  }, [stream]);

  useEffect(() => {
    if (sessionStatus !== "countdown") return;
    let remaining = COUNTDOWN_SECONDS;
    const timer = window.setInterval(() => {
      remaining -= 1;
      setCountdown(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        setSession("active");
        setMessage(copy.holdPose);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [copy.holdPose, sessionStatus, setSession]);

  const startCamera = useCallback(async () => {
    if (!consentConfirmed) {
      setMessage(copy.consentGate);
      return;
    }
    if (!window.isSecureContext) {
      setModelError(true);
      setMessage(copy.cameraError);
      return;
    }
    setModelError(false);
    setLoading(true);
    setMessage("");
    try {
      const loaded = landmarker ?? (await loadHandLandmarker());
      if (!mountedRef.current) {
        if (!landmarker) loaded.dispose();
        return;
      }
      if (!landmarker) setLandmarker(loaded);
      const started = await start();
      if (!started && !landmarker) {
        loaded.dispose();
        setLandmarker(null);
        setMessage(copy.cameraError);
      }
    } catch {
      setModelError(true);
      setMessage(copy.cameraError);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [consentConfirmed, copy.cameraError, copy.consentGate, landmarker, start]);

  function beginSession(): void {
    if (!consentConfirmed) {
      setMessage(copy.consentGate);
      return;
    }
    if (!/^[a-zA-Z0-9_-]{2,40}$/.test(signerId)) {
      setMessage(copy.invalidSigner);
      return;
    }
    if (!stream || modelError) {
      setMessage(copy.cameraError);
      return;
    }
    sessionCountRef.current = 0;
    setSessionCount(0);
    setCountdown(COUNTDOWN_SECONDS);
    gateRef.current.reset();
    setSession("countdown");
    setMessage(copy.preparePose);
  }

  function clearSamples(): void {
    setSamples([]);
    setMessage("");
  }

  function removeSample(id: string): void {
    setSamples((current) => current.filter((sample) => sample.id !== id));
  }

  const visibleHands = tracking.hands;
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
            <span>{copy.privacyLabel}</span>
          </div>
        </header>

        <Card className="mb-8 border-signal/40 bg-surface-2 p-5 md:p-6">
          <div className="flex gap-4">
            <AlertTriangle aria-hidden="true" className="mt-1 size-5 shrink-0 text-signal-text" />
            <div>
              <h2 className="font-display text-xl font-bold text-fg">{copy.warningTitle}</h2>
              <p className="mt-2 text-sm text-fg-muted">{copy.warning}</p>
            </div>
          </div>
        </Card>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]">
          <section className="min-w-0" aria-label={copy.captureHelp}>
            <div className="overflow-hidden rounded-panel border border-ink-soft bg-ink bg-noise shadow-card">
              <div className="relative aspect-[4/3] overflow-hidden sm:aspect-video">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="absolute inset-0 size-full object-cover"
                />
                <div className="absolute inset-0">
                  <LandmarkCanvas hands={visibleHands} ariaLabel={copy.captureHelp} />
                </div>
                {!stream ? (
                  <div className="absolute inset-0 grid place-items-center bg-ink/65 px-8 text-center">
                    <div className="max-w-sm">
                      <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full border border-signal/35 bg-signal/10 text-signal">
                        <Camera aria-hidden="true" />
                      </span>
                      <p className="font-display text-2xl font-bold text-on-ink">
                        {copy.cameraIdle}
                      </p>
                      <p className="mt-2 text-sm text-on-ink/75">
                        {consentConfirmed ? copy.captureHelp : copy.consentGate}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {stream ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSession("idle");
                    stop();
                  }}
                >
                  {copy.stopCamera}
                </Button>
              ) : (
                <Button disabled={loading} onClick={() => void startCamera()}>
                  <Camera aria-hidden="true" className="size-4" />
                  {copy.startCamera}
                </Button>
              )}
              {sessionStatus === "idle" || sessionStatus === "complete" ? (
                <Button disabled={!stream || loading} onClick={beginSession}>
                  <Play aria-hidden="true" className="size-4" />
                  {copy.startSession}
                </Button>
              ) : null}
              {sessionStatus === "countdown" ? (
                <Button variant="secondary" onClick={() => setSession("idle")}>
                  {copy.cancelSession}
                </Button>
              ) : null}
              {sessionStatus === "active" ? (
                <Button variant="secondary" onClick={() => setSession("paused")}>
                  <Pause aria-hidden="true" className="size-4" />
                  {copy.pauseSession}
                </Button>
              ) : null}
              {sessionStatus === "paused" ? (
                <Button
                  onClick={() => {
                    gateRef.current.reset();
                    setSession("active");
                  }}
                >
                  <Play aria-hidden="true" className="size-4" />
                  {copy.resumeSession}
                </Button>
              ) : null}
              {sessionStatus !== "idle" && sessionStatus !== "complete" ? (
                <Button variant="secondary" onClick={() => setSession("idle")}>
                  {copy.stopSession}
                </Button>
              ) : null}
            </div>
            <p className="mt-3 text-sm text-fg-muted">
              {stream ? copy.cameraReady : copy.captureHelp}
            </p>
            {loading ? (
              <p className="mt-2 text-sm text-fg-muted" role="status" aria-live="polite">
                {copy.loadingModel}
              </p>
            ) : null}
            {sessionStatus === "countdown" ? (
              <p className="mt-2 text-lg font-semibold text-fg" role="status" aria-live="assertive">
                {copy.countdown} {countdown}
              </p>
            ) : null}
            {sessionStatus === "active" ? (
              <p className="mt-2 text-sm font-medium text-fg" role="status" aria-live="polite">
                {copy.stabilityPrompt}
              </p>
            ) : null}
            {sessionStatus === "paused" ? (
              <p className="mt-2 text-sm font-medium text-fg" role="status">
                {copy.sessionPaused}
              </p>
            ) : null}
            {sessionStatus === "complete" ? (
              <p className="mt-2 text-sm font-medium text-fg" role="status" aria-live="polite">
                {copy.sessionComplete}
              </p>
            ) : null}
            {stream && visibleHands.length === 0 ? (
              <p className="mt-2 text-sm text-fg-muted" role="status">
                {copy.noHand}
              </p>
            ) : null}
            <p
              className="mt-3 min-h-6 text-sm font-medium text-fg"
              role="status"
              aria-live="polite"
            >
              {message}
            </p>
          </section>

          <aside className="grid content-start gap-5">
            <Card className="grid gap-5 border-border bg-surface p-5 md:p-6">
              <div>
                <p className="font-mono text-label tracking-[0.14em] text-signal-text">
                  {copy.consentTitle.toUpperCase()}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-fg-muted">{copy.consentText}</p>
                <p className="mt-3 text-xs font-semibold text-signal-text">{copy.consentDraft}</p>
                <label className="mt-4 flex min-h-12 items-start gap-3 rounded-control border border-border bg-surface-2 p-3 text-sm text-fg">
                  <input
                    type="checkbox"
                    checked={consentConfirmed}
                    disabled={sessionStatus === "countdown" || sessionStatus === "active"}
                    onChange={(event) => setConsentConfirmed(event.currentTarget.checked)}
                    className="mt-0.5 size-5 accent-signal"
                  />
                  <span>{copy.consentCheck}</span>
                </label>
              </div>
              <label className="grid gap-2 text-sm font-medium text-fg">
                {copy.signerLabel}
                <input
                  value={signerId}
                  disabled={sessionStatus === "countdown" || sessionStatus === "active"}
                  onChange={(event) => setSignerId(event.currentTarget.value)}
                  maxLength={40}
                  autoComplete="off"
                  className="min-h-12 rounded-control border border-border bg-surface px-3 text-fg outline-none focus-visible:ring-2 focus-visible:ring-signal"
                />
                <span className="text-xs font-normal text-fg-muted">{copy.signerHint}</span>
              </label>
              <label className="grid gap-2 text-sm font-medium text-fg">
                {copy.labelLabel}
                <select
                  value={label}
                  disabled={sessionStatus === "countdown" || sessionStatus === "active"}
                  onChange={(event) => setLabel(event.currentTarget.value as CandidateLabel)}
                  className="min-h-12 rounded-control border border-border bg-surface px-3 text-fg outline-none focus-visible:ring-2 focus-visible:ring-signal"
                >
                  {CANDIDATE_LABELS.map((candidate) => (
                    <option key={candidate} value={candidate}>
                      {candidate}
                    </option>
                  ))}
                </select>
                <span className="text-xs font-normal text-fg-muted">
                  {copy.labelHint} {copy.dynamicNote}
                </span>
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                <ConditionSelect
                  label={copy.lightLabel}
                  value={light}
                  disabled={sessionStatus === "countdown" || sessionStatus === "active"}
                  options={collectorContent.conditions.light}
                  onChange={setLight}
                />
                <ConditionSelect
                  label={copy.distanceLabel}
                  value={distance}
                  disabled={sessionStatus === "countdown" || sessionStatus === "active"}
                  options={collectorContent.conditions.distance}
                  onChange={setDistance}
                />
                <ConditionSelect
                  label={copy.backgroundLabel}
                  value={background}
                  disabled={sessionStatus === "countdown" || sessionStatus === "active"}
                  options={collectorContent.conditions.background}
                  onChange={setBackground}
                />
              </div>
            </Card>
          </aside>
        </div>

        <section
          className="mt-10 rounded-panel border border-border bg-surface p-5 md:p-7"
          aria-labelledby="sample-counter-title"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-label tracking-[0.14em] text-signal-text">
                {copy.classesLabel}
              </p>
              <h2
                id="sample-counter-title"
                className="mt-2 font-display text-2xl font-bold text-fg"
              >
                {copy.counterTitle}
              </h2>
            </div>
            <p className="text-sm text-fg-muted">
              {copy.totalLabel}: <strong className="text-fg">{samples.length}</strong>
            </p>
          </div>
          <div
            className="mt-5 rounded-control border border-border bg-surface-2 p-4"
            aria-live="polite"
          >
            <p className="text-sm font-semibold text-fg">{copy.sessionProgress}</p>
            <progress
              className="mt-3 h-3 w-full accent-signal"
              value={sessionCount}
              max={SESSION_TARGET}
            >
              {sessionCount}/{SESSION_TARGET}
            </progress>
            <p className="mt-2 text-sm text-fg-muted">
              {sessionCount} / {SESSION_TARGET} ·{" "}
              {sessionStatus === "active" ? copy.waitingForPose : copy.sessionReady}
            </p>
          </div>
          <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-9">
            {CANDIDATE_LABELS.map((candidate) => (
              <div
                key={candidate}
                className={`rounded-control border px-3 py-2 text-center ${candidate === label ? "border-signal bg-signal/10" : "border-border bg-surface-2"}`}
              >
                <span className="block font-mono text-xs font-semibold text-fg">{candidate}</span>
                <span className="mt-1 block font-mono text-label text-fg-muted">
                  {counts.get(candidate) ?? 0}
                </span>
              </div>
            ))}
          </div>
          {samples.length > 0 ? (
            <ul className="mt-5 grid gap-2" aria-label={copy.sampleList}>
              {samples.map((sample) => (
                <li
                  key={sample.id}
                  className="flex items-center justify-between gap-3 rounded-control border border-border bg-surface-2 px-3 py-2"
                >
                  <span className="text-sm text-fg">
                    {sample.label} · {sample.signerId} ·{" "}
                    {new Date(sample.capturedAt).toLocaleTimeString("id-ID")}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label={`${copy.removeSample} ${sample.label}`}
                    onClick={() => removeSample(sample.id)}
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    {copy.removeSample}
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-4 text-xs text-fg-muted">{copy.exportHelp}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              disabled={samples.length === 0}
              onClick={() => {
                try {
                  downloadJson(makeCollectionExport(samples));
                } catch {
                  setMessage(copy.exportFailed);
                }
              }}
            >
              <Download aria-hidden="true" className="size-4" />
              {copy.export}
            </Button>
            <Button variant="secondary" disabled={samples.length === 0} onClick={clearSamples}>
              <Trash2 aria-hidden="true" className="size-4" />
              {copy.clear}
            </Button>
          </div>
          {samples.length === 0 ? <p className="mt-4 text-sm text-fg-muted">{copy.empty}</p> : null}
        </section>
      </main>
    </>
  );
}
