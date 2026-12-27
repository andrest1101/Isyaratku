import {
  DrawingUtils,
  FilesetResolver,
  HandLandmarker,
  type HandLandmarkerResult,
  type NormalizedLandmark,
} from "@mediapipe/tasks-vision";
import "./style.css";

type Delegate = "GPU" | "CPU";
type Bottleneck = "belum-ada-data" | "sumber-kamera" | "inferensi";
type CameraState =
  | "idle"
  | "memuat-model"
  | "memuat-kamera"
  | "siap"
  | "ditolak"
  | "tidak-ada-kamera"
  | "dipakai-lain"
  | "tidak-aman"
  | "error";

export interface SpikeMetrics {
  state: CameraState;
  preferredDelegate: "GPU" | "CPU";
  delegate: Delegate | null;
  hands: number;
  landmarkCount: number;
  handedness: string[];
  fps: number;
  p50Ms: number;
  p95Ms: number;
  renderP50Ms: number;
  renderP95Ms: number;
  waitP50Ms: number;
  waitP95Ms: number;
  sourceFps: number | null;
  callbackFps: number | null;
  bottleneck: Bottleneck;
  skippedFrames: number;
  frames: number;
  sampleSeconds: number;
  videoWidth: number;
  videoHeight: number;
  trackFrameRate: number | null;
  trackFrameRateRange: [number, number] | null;
  modelLoadMs: number | null;
  renderer: string;
  rawInputMirrored: false;
}

interface CallbackSample {
  at: number;
  presentedFrames: number | null;
}

declare global {
  interface Window {
    __isyaratkuSpike?: { getMetrics: () => SpikeMetrics };
  }
}

const MODEL_PATH = "/mediapipe/hand_landmarker.task";
const WASM_PATH = "/mediapipe/wasm";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) {
    throw new Error(`Elemen #${id} tidak ditemukan.`);
  }
  return found as T;
}

const video = element<HTMLVideoElement>("camera");
const overlay = element<HTMLCanvasElement>("overlay");
const cameraFrame = element<HTMLDivElement>("camera-frame");
const startButton = element<HTMLButtonElement>("start");
const stopButton = element<HTMLButtonElement>("stop");
const resetButton = element<HTMLButtonElement>("reset-metrics");
const mirrorCheckbox = element<HTMLInputElement>("mirror");
const statusEl = element<HTMLParagraphElement>("status");
const detailEl = element<HTMLParagraphElement>("detail");

const metricEls = {
  state: element<HTMLElement>("m-status"),
  delegate: element<HTMLElement>("m-delegate"),
  preferred: element<HTMLElement>("m-preferred"),
  hands: element<HTMLElement>("m-hands"),
  landmarks: element<HTMLElement>("m-landmarks"),
  handedness: element<HTMLElement>("m-handedness"),
  fps: element<HTMLElement>("m-fps"),
  p50: element<HTMLElement>("m-p50"),
  p95: element<HTMLElement>("m-p95"),
  renderP50: element<HTMLElement>("m-render-p50"),
  waitP50: element<HTMLElement>("m-wait-p50"),
  sourceFps: element<HTMLElement>("m-source-fps"),
  callbackFps: element<HTMLElement>("m-callback-fps"),
  bottleneck: element<HTMLElement>("m-bottleneck"),
  skipped: element<HTMLElement>("m-skipped"),
  trackFps: element<HTMLElement>("m-track-fps"),
  frames: element<HTMLElement>("m-frames"),
  window: element<HTMLElement>("m-window"),
  resolution: element<HTMLElement>("m-resolution"),
  modelLoad: element<HTMLElement>("m-model-load"),
  renderer: element<HTMLElement>("m-renderer"),
};

const preferredDelegate: "GPU" | "CPU" =
  new URLSearchParams(window.location.search).get("delegate") === "CPU" ? "CPU" : "GPU";

let landmarker: HandLandmarker | null = null;
let delegateUsed: Delegate | null = null;
let modelLoadMs: number | null = null;
let stream: MediaStream | null = null;
let running = false;
let state: CameraState = "idle";
let usingVideoFrameCallback = false;
let videoFrameHandle = 0;
let rafHandle = 0;
let lastVideoTime = -1;
let lastTimestamp = 0;
let currentHands = 0;
let currentLandmarkCount = 0;
let currentHandedness: string[] = [];
let renderer = "tidak diketahui";
let inferenceStarts: number[] = [];
let inferenceDurations: number[] = [];
let renderDurations: number[] = [];
let waitDurations: number[] = [];
let callbackSamples: CallbackSample[] = [];
let skippedFrames = 0;
let lastProcessEndAt: number | null = null;

const stateCopy: Record<CameraState, string> = {
  idle: "Kamera belum aktif.",
  "memuat-model": "Memuat model HandLandmarker...",
  "memuat-kamera": "Menyalakan kamera...",
  siap: "Siap.",
  ditolak: "Izin kamera ditolak. Izinkan kamera di browser, lalu coba lagi.",
  "tidak-ada-kamera": "Kamera tidak ditemukan.",
  "dipakai-lain": "Kamera sedang dipakai aplikasi lain.",
  "tidak-aman": "Kamera hanya bisa dipakai lewat HTTPS atau localhost.",
  error: "Terjadi kesalahan pada prototipe. Periksa detail di bawah.",
};

function detectRenderer(): string {
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
    if (!gl) {
      return "WebGL tidak tersedia";
    }
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    if (info) {
      return String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    }
    return String(gl.getParameter(gl.RENDERER));
  } catch {
    return "tidak diketahui";
  }
}

function percentile(values: number[], fraction: number): number {
  if (values.length === 0) {
    return 0;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil(sorted.length * fraction) - 1);
  return sorted[Math.max(0, index)] ?? 0;
}

function sampleSeconds(): number {
  const first = inferenceStarts[0];
  const last = inferenceStarts.at(-1);
  if (first === undefined || last === undefined || inferenceStarts.length < 2) {
    return 0;
  }
  return (last - first) / 1000;
}

function computeFps(): number {
  const seconds = sampleSeconds();
  if (seconds <= 0) {
    return 0;
  }
  return (inferenceStarts.length - 1) / seconds;
}

function computeCallbackFps(): number | null {
  const first = callbackSamples[0];
  const last = callbackSamples.at(-1);
  if (!first || !last || callbackSamples.length < 2) {
    return null;
  }
  const seconds = (last.at - first.at) / 1000;
  if (seconds <= 0) {
    return null;
  }
  return (callbackSamples.length - 1) / seconds;
}

// Laju presentasi video dari metadata rVFC (presentedFrames), terlepas dari
// berapa frame yang sempat diproses loop inferensi.
function computeSourceFps(): number | null {
  const withFrames = callbackSamples.filter(
    (sample): sample is { at: number; presentedFrames: number } =>
      sample.presentedFrames !== null,
  );
  const first = withFrames[0];
  const last = withFrames.at(-1);
  if (!first || !last || withFrames.length < 2) {
    return null;
  }
  const seconds = (last.at - first.at) / 1000;
  if (seconds <= 0) {
    return null;
  }
  return (last.presentedFrames - first.presentedFrames) / seconds;
}

function readTrackFrameRate(): { rate: number | null; range: [number, number] | null } {
  const track = stream?.getVideoTracks()[0];
  if (!track) {
    return { rate: null, range: null };
  }
  const settings = track.getSettings();
  const rate = typeof settings.frameRate === "number" ? settings.frameRate : null;
  let range: [number, number] | null = null;
  try {
    const capabilities = track.getCapabilities();
    const candidates = capabilities.frameRate;
    if (Array.isArray(candidates) && candidates.length >= 2) {
      range = [
        Math.min(...candidates),
        Math.max(...candidates),
      ];
    }
  } catch {
    range = null;
  }
  return { rate, range };
}

function detectBottleneck(
  fpsValue: number,
  sourceFps: number | null,
  waitP50: number,
  inferP50: number,
): Bottleneck {
  if (inferenceStarts.length < 2) {
    return "belum-ada-data";
  }
  if (sourceFps !== null) {
    return fpsValue >= sourceFps * 0.9 ? "sumber-kamera" : "inferensi";
  }
  return waitP50 >= Math.max(inferP50, 1) ? "sumber-kamera" : "inferensi";
}

function getMetrics(): SpikeMetrics {
  const track = readTrackFrameRate();
  const sourceFps = computeSourceFps();
  const callbackFps = computeCallbackFps();
  const fps = computeFps();
  const p50Ms = percentile(inferenceDurations, 0.5);
  const renderP50Ms = percentile(renderDurations, 0.5);
  const waitP50Ms = percentile(waitDurations, 0.5);
  return {
    state,
    preferredDelegate,
    delegate: delegateUsed,
    hands: currentHands,
    landmarkCount: currentLandmarkCount,
    handedness: [...currentHandedness],
    fps: Number(fps.toFixed(2)),
    p50Ms: Number(p50Ms.toFixed(2)),
    p95Ms: Number(percentile(inferenceDurations, 0.95).toFixed(2)),
    renderP50Ms: Number(renderP50Ms.toFixed(2)),
    renderP95Ms: Number(percentile(renderDurations, 0.95).toFixed(2)),
    waitP50Ms: Number(waitP50Ms.toFixed(2)),
    waitP95Ms: Number(percentile(waitDurations, 0.95).toFixed(2)),
    sourceFps: sourceFps === null ? null : Number(sourceFps.toFixed(2)),
    callbackFps: callbackFps === null ? null : Number(callbackFps.toFixed(2)),
    bottleneck: detectBottleneck(fps, sourceFps, waitP50Ms, p50Ms),
    skippedFrames,
    frames: inferenceDurations.length,
    sampleSeconds: Number(sampleSeconds().toFixed(2)),
    videoWidth: video.videoWidth,
    videoHeight: video.videoHeight,
    trackFrameRate: track.rate,
    trackFrameRateRange: track.range,
    modelLoadMs: modelLoadMs === null ? null : Number(modelLoadMs.toFixed(1)),
    renderer,
    rawInputMirrored: false,
  };
}

function refreshStatus(): void {
  detailEl.textContent = "";
  if (state === "siap") {
    statusEl.textContent =
      currentHands > 0
        ? `${currentHands} tangan terdeteksi. Tunjukkan hingga dua tangan.`
        : "Kamera aktif. Belum ada tangan terdeteksi.";
    return;
  }
  statusEl.textContent = stateCopy[state];
}

function setState(next: CameraState, detail = ""): void {
  state = next;
  document.body.dataset.state = next;
  refreshStatus();
  if (detail) {
    detailEl.textContent = detail;
  }
  updateMetricView();
}

function updateMetricView(): void {
  const metrics = getMetrics();
  metricEls.state.textContent = metrics.state;
  metricEls.delegate.textContent = metrics.delegate ?? "—";
  metricEls.preferred.textContent =
    metrics.preferredDelegate === "GPU" ? "GPU → CPU" : "CPU";
  metricEls.hands.textContent = String(metrics.hands);
  metricEls.landmarks.textContent = String(metrics.landmarkCount);
  metricEls.handedness.textContent =
    metrics.handedness.length > 0 ? metrics.handedness.join(", ") : "—";
  metricEls.fps.textContent = metrics.fps.toFixed(1);
  metricEls.p50.textContent = `${metrics.p50Ms.toFixed(1)} ms`;
  metricEls.p95.textContent = `${metrics.p95Ms.toFixed(1)} ms`;
  metricEls.renderP50.textContent = `${metrics.renderP50Ms.toFixed(1)} ms`;
  metricEls.waitP50.textContent = `${metrics.waitP50Ms.toFixed(1)} ms`;
  metricEls.sourceFps.textContent =
    metrics.sourceFps === null ? "—" : metrics.sourceFps.toFixed(1);
  metricEls.callbackFps.textContent =
    metrics.callbackFps === null ? "—" : metrics.callbackFps.toFixed(1);
  metricEls.bottleneck.textContent =
    metrics.bottleneck === "belum-ada-data"
      ? "—"
      : metrics.bottleneck === "sumber-kamera"
        ? "Sumber kamera"
        : "Inferensi";
  metricEls.skipped.textContent = String(metrics.skippedFrames);
  metricEls.trackFps.textContent =
    metrics.trackFrameRate === null
      ? "—"
      : `${metrics.trackFrameRate.toFixed(1)} fps${
          metrics.trackFrameRateRange
            ? ` (cap ${metrics.trackFrameRateRange[0]}–${metrics.trackFrameRateRange[1]})`
            : ""
        }`;
  metricEls.frames.textContent = String(metrics.frames);
  metricEls.window.textContent = `${metrics.sampleSeconds.toFixed(1)} dtk`;
  metricEls.resolution.textContent =
    metrics.videoWidth > 0 ? `${metrics.videoWidth}×${metrics.videoHeight}` : "—";
  metricEls.modelLoad.textContent =
    metrics.modelLoadMs === null ? "—" : `${metrics.modelLoadMs.toFixed(0)} ms`;
  metricEls.renderer.textContent = metrics.renderer;
}

function resetMetrics(): void {
  inferenceStarts = [];
  inferenceDurations = [];
  renderDurations = [];
  waitDurations = [];
  callbackSamples = [];
  skippedFrames = 0;
  lastProcessEndAt = null;
  updateMetricView();
}

function clearOverlay(): void {
  const context = overlay.getContext("2d");
  if (context) {
    context.clearRect(0, 0, overlay.width, overlay.height);
  }
}

function drawOverlay(hands: NormalizedLandmark[][]): void {
  const context = overlay.getContext("2d");
  if (!context) {
    return;
  }
  const rect = video.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (overlay.width !== width || overlay.height !== height) {
    overlay.width = width;
    overlay.height = height;
  }
  context.clearRect(0, 0, width, height);
  if (hands.length === 0) {
    return;
  }
  const drawing = new DrawingUtils(context);
  const palette = ["#ffc83d", "#2bd9a0"];
  hands.forEach((landmarks, handIndex) => {
    const color = palette[handIndex % palette.length] ?? "#ffc83d";
    drawing.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, {
      color,
      lineWidth: 3 * dpr,
    });
    drawing.drawLandmarks(landmarks, {
      color: "#0a1634",
      fillColor: "#ffffff",
      lineWidth: 1.5 * dpr,
      radius: 4 * dpr,
    });
  });
}

function handleResult(result: HandLandmarkerResult): void {
  currentHands = result.landmarks.length;
  currentLandmarkCount = result.landmarks.reduce((sum, hand) => sum + hand.length, 0);
  currentHandedness = result.handedness.map((categories) => {
    const top = categories[0];
    if (!top) {
      return "tidak diketahui";
    }
    return `${top.categoryName} ${(top.score * 100).toFixed(0)}%`;
  });
  document.body.dataset.hands = String(currentHands);
  document.body.dataset.landmarks = String(currentLandmarkCount);
  drawOverlay(result.landmarks);
  refreshStatus();
  updateMetricView();
}

async function createLandmarker(): Promise<void> {
  if (landmarker && delegateUsed) {
    return;
  }
  const loadStarted = performance.now();
  const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
  const baseOptions = {
    modelAssetPath: MODEL_PATH,
    delegate: "GPU" as Delegate,
  };
  const commonOptions = {
    runningMode: "VIDEO" as const,
    numHands: 2,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  };

  const attempts: Delegate[] =
    preferredDelegate === "GPU" ? ["GPU", "CPU"] : ["CPU"];
  let lastError: unknown = null;

  for (const delegate of attempts) {
    try {
      landmarker = await HandLandmarker.createFromOptions(vision, {
        ...commonOptions,
        baseOptions: { ...baseOptions, delegate },
      });
      delegateUsed = delegate;
      break;
    } catch (error) {
      lastError = error;
      landmarker = null;
    }
  }

  if (!landmarker || !delegateUsed) {
    throw lastError instanceof Error
      ? lastError
      : new Error("Model HandLandmarker gagal dimuat.");
  }
  modelLoadMs = performance.now() - loadStarted;
  document.body.dataset.delegate = delegateUsed;
  updateMetricView();
}

function waitForVideoReady(): Promise<void> {
  if (video.readyState >= 2) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error("Video kamera tidak kunjung siap."));
    }, 10_000);
    const onReady = (): void => {
      cleanup();
      resolve();
    };
    const onError = (): void => {
      cleanup();
      reject(new Error("Video kamera gagal diputar."));
    };
    const cleanup = (): void => {
      window.clearTimeout(timer);
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("error", onError);
    };
    video.addEventListener("loadeddata", onReady, { once: true });
    video.addEventListener("error", onError, { once: true });
  });
}

function scheduleNextFrame(): void {
  if (!running) {
    return;
  }
  if (usingVideoFrameCallback) {
    videoFrameHandle = video.requestVideoFrameCallback((now, metadata) => {
      callbackSamples.push({ at: now, presentedFrames: metadata.presentedFrames });
      processVideoFrame(now);
      scheduleNextFrame();
    });
  } else {
    rafHandle = window.requestAnimationFrame((now) => {
      callbackSamples.push({ at: now, presentedFrames: null });
      processVideoFrame(now);
      scheduleNextFrame();
    });
  }
}

function processVideoFrame(callbackAt: number): void {
  if (!running || !landmarker || video.readyState < 2) {
    return;
  }
  if (video.currentTime === lastVideoTime) {
    skippedFrames += 1;
    return;
  }
  lastVideoTime = video.currentTime;
  if (lastProcessEndAt !== null && callbackAt >= lastProcessEndAt) {
    waitDurations.push(callbackAt - lastProcessEndAt);
  }

  const startedAt = performance.now();
  const timestamp = Math.max(startedAt, lastTimestamp + 0.01);
  lastTimestamp = timestamp;
  const result = landmarker.detectForVideo(video, timestamp);
  const duration = performance.now() - startedAt;

  inferenceStarts.push(startedAt);
  inferenceDurations.push(duration);
  const renderStartedAt = performance.now();
  handleResult(result);
  const renderEndedAt = performance.now();
  renderDurations.push(renderEndedAt - renderStartedAt);
  lastProcessEndAt = renderEndedAt;
}

function cameraErrorState(error: unknown): CameraState {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "SecurityError") {
      return "ditolak";
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "tidak-ada-kamera";
    }
    if (error.name === "NotReadableError" || error.name === "TrackStartError") {
      return "dipakai-lain";
    }
  }
  return "error";
}

function errorDetail(error: unknown, phase: "model" | "kamera"): string {
  if (phase === "model") {
    return "Model atau berkas WASM gagal dimuat. Jalankan ulang persiapan aset, lalu coba lagi.";
  }
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "SecurityError") {
      return "Izinkan akses kamera di pengaturan situs, lalu tekan Nyalakan kamera lagi.";
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "Sambungkan kamera, lalu tekan Nyalakan kamera lagi.";
    }
    if (error.name === "NotReadableError" || error.name === "TrackStartError") {
      return "Tutup aplikasi lain yang memakai kamera, lalu tekan Nyalakan kamera lagi.";
    }
  }
  return "Kamera gagal dimulai. Periksa izin kamera, lalu coba lagi.";
}

function errorCode(error: unknown): string {
  return error instanceof Error ? error.name : "KesalahanTidakDiketahui";
}

async function startCamera(): Promise<void> {
  if (running) {
    return;
  }
  startButton.disabled = true;
  detailEl.textContent = "";
  delete document.body.dataset.errorCode;
  let phase: "model" | "kamera" = "model";
  try {
    setState("memuat-model");
    await createLandmarker();

    phase = "kamera";
    setState("memuat-kamera");
    const media = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: "user",
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 30 },
      },
    });
    stream = media;
    video.srcObject = media;
    await video.play();
    await waitForVideoReady();

    running = true;
    usingVideoFrameCallback = typeof video.requestVideoFrameCallback === "function";
    lastVideoTime = -1;
    stopButton.disabled = false;
    resetMetrics();
    setState("siap");
    scheduleNextFrame();
  } catch (error) {
    if (stream) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      stream = null;
    }
    video.srcObject = null;
    running = false;
    startButton.disabled = false;
    stopButton.disabled = true;
    document.body.dataset.errorCode = errorCode(error);
    setState(cameraErrorState(error), errorDetail(error, phase));
  }
}

function stopCamera(showIdle = true): void {
  running = false;
  if (usingVideoFrameCallback && videoFrameHandle !== 0) {
    video.cancelVideoFrameCallback(videoFrameHandle);
    videoFrameHandle = 0;
  }
  if (rafHandle !== 0) {
    window.cancelAnimationFrame(rafHandle);
    rafHandle = 0;
  }
  if (stream) {
    for (const track of stream.getTracks()) {
      track.stop();
    }
    stream = null;
  }
  video.srcObject = null;
  lastVideoTime = -1;
  currentHands = 0;
  currentLandmarkCount = 0;
  currentHandedness = [];
  document.body.dataset.hands = "0";
  document.body.dataset.landmarks = "0";
  clearOverlay();
  updateMetricView();
  stopButton.disabled = true;
  startButton.disabled = !window.isSecureContext;
  if (showIdle) {
    setState("idle");
  }
}

function disposePrototype(): void {
  stopCamera(false);
  if (landmarker) {
    landmarker.close();
    landmarker = null;
    delegateUsed = null;
  }
}

function init(): void {
  renderer = detectRenderer();
  window.__isyaratkuSpike = { getMetrics };
  document.body.dataset.preferredDelegate = preferredDelegate;
  document.body.dataset.mirror = "true";
  mirrorCheckbox.addEventListener("change", () => {
    const mirrored = mirrorCheckbox.checked;
    cameraFrame.dataset.mirror = String(mirrored);
    document.body.dataset.mirror = String(mirrored);
  });
  startButton.addEventListener("click", () => {
    void startCamera();
  });
  stopButton.addEventListener("click", () => {
    stopCamera();
  });
  resetButton.addEventListener("click", () => {
    resetMetrics();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      stopCamera();
    }
  });
  window.addEventListener("pagehide", disposePrototype);

  if (!window.isSecureContext) {
    startButton.disabled = true;
    setState("tidak-aman");
  } else {
    setState("idle");
  }
  updateMetricView();
}

init();
