import {
  DrawingUtils,
  FilesetResolver,
  HandLandmarker,
  type HandLandmarkerResult,
  type NormalizedLandmark,
} from "@mediapipe/tasks-vision";
import "./style.css";

type Delegate = "GPU" | "CPU";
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
  frames: number;
  sampleSeconds: number;
  videoWidth: number;
  videoHeight: number;
  modelLoadMs: number | null;
  renderer: string;
  rawInputMirrored: false;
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

function getMetrics(): SpikeMetrics {
  return {
    state,
    preferredDelegate,
    delegate: delegateUsed,
    hands: currentHands,
    landmarkCount: currentLandmarkCount,
    handedness: [...currentHandedness],
    fps: Number(computeFps().toFixed(2)),
    p50Ms: Number(percentile(inferenceDurations, 0.5).toFixed(2)),
    p95Ms: Number(percentile(inferenceDurations, 0.95).toFixed(2)),
    frames: inferenceDurations.length,
    sampleSeconds: Number(sampleSeconds().toFixed(2)),
    videoWidth: video.videoWidth,
    videoHeight: video.videoHeight,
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
    videoFrameHandle = video.requestVideoFrameCallback(() => {
      processVideoFrame();
      scheduleNextFrame();
    });
  } else {
    rafHandle = window.requestAnimationFrame(() => {
      processVideoFrame();
      scheduleNextFrame();
    });
  }
}

function processVideoFrame(): void {
  if (!running || !landmarker || video.readyState < 2) {
    return;
  }
  if (video.currentTime === lastVideoTime) {
    return;
  }
  lastVideoTime = video.currentTime;

  const startedAt = performance.now();
  const timestamp = Math.max(startedAt, lastTimestamp + 0.01);
  lastTimestamp = timestamp;
  const result = landmarker.detectForVideo(video, timestamp);
  const duration = performance.now() - startedAt;

  inferenceStarts.push(startedAt);
  inferenceDurations.push(duration);
  handleResult(result);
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
