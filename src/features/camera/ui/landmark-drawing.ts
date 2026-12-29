import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

export interface LandmarkLayout {
  width: number;
  height: number;
}

export interface LandmarkDrawColors {
  line: string;
  secondaryLine: string;
  point: string;
  pointStroke: string;
}

export interface LandmarkDrawOptions {
  hands: NormalizedLandmark[][];
  layout: LandmarkLayout;
  colors?: LandmarkDrawColors;
}

/**
 * Ambang dari `HandLandmarker.HAND_CONNECTIONS` (paket MediaPipe 1.5.0).
 * Di-copy karena paket wajib dimuat dinamis dan tidak boleh ikut bundle UI.
 */
const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20],
];

const FINGERTIP_INDICES = [3, 7, 11, 15, 20];

export function resolveTokenColor(name: string): string {
  if (typeof document === "undefined") {
    return "";
  }

  return window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function resolveLandmarkColors(): LandmarkDrawColors {
  return {
    line: resolveTokenColor("--signal"),
    secondaryLine: resolveTokenColor("--success"),
    point: resolveTokenColor("--on-ink"),
    pointStroke: resolveTokenColor("--ink"),
  };
}

function drawConnections(
  context: CanvasRenderingContext2D,
  landmarks: NormalizedLandmark[],
  layout: LandmarkLayout,
  lineColor: string,
): void {
  context.strokeStyle = lineColor;
  context.lineWidth = 3;
  context.globalAlpha = 0.8;

  for (const [start, end] of HAND_CONNECTIONS) {
    const startPoint = landmarks[start];
    const endPoint = landmarks[end];

    if (!startPoint || !endPoint) {
      continue;
    }

    context.beginPath();
    context.moveTo(startPoint.x * layout.width, startPoint.y * layout.height);
    context.lineTo(endPoint.x * layout.width, endPoint.y * layout.height);
    context.stroke();
  }

  context.globalAlpha = 1;
}

function drawLandmarkPoints(
  context: CanvasRenderingContext2D,
  landmarks: NormalizedLandmark[],
  layout: LandmarkLayout,
  pointColor: string,
  pointStroke: string,
): void {
  for (let index = 0; index < landmarks.length; index += 1) {
    const point = landmarks[index];

    if (!point) {
      continue;
    }

    context.fillStyle = pointColor;
    context.strokeStyle = pointStroke;
    context.lineWidth = 1;
    context.beginPath();
    context.arc(point.x * layout.width, point.y * layout.height, 3, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
}

function drawWavyTip(
  context: CanvasRenderingContext2D,
  landmarks: NormalizedLandmark[],
  index: number,
  layout: LandmarkLayout,
  lineColor: string,
): void {
  const tip = landmarks[index];
  const previous = landmarks[(index - 1 + landmarks.length) % landmarks.length];
  const next = landmarks[(index + 1) % landmarks.length];

  if (!tip || !previous || !next) {
    return;
  }

  const x1 = tip.x * layout.width;
  const y1 = tip.y * layout.height;
  const x2 = next.x * layout.width;
  const y2 = next.y * layout.height;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const steps = 4;
  const amplitude = 3;

  context.strokeStyle = lineColor;
  context.lineWidth = 1;
  context.beginPath();

  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps;
    const wobble = Math.sin(t * Math.PI * 2) * amplitude;
    const px = x1 + dx * t + (-dy / length) * wobble;
    const py = y1 + dy * t + (dx / length) * wobble;

    if (step === 0) {
      context.moveTo(px, py);
    } else {
      context.lineTo(px, py);
    }
  }

  context.stroke();
}

export function drawHandLandmarks(
  context: CanvasRenderingContext2D,
  options: LandmarkDrawOptions,
): void {
  const { hands, layout } = options;

  if (hands.length === 0 || layout.width <= 0 || layout.height <= 0) {
    return;
  }

  const colors = options.colors ?? resolveLandmarkColors();

  hands.forEach((landmarks, handIndex) => {
    if (landmarks.length === 0) {
      return;
    }

    const lineColor = handIndex === 0 ? colors.line : colors.secondaryLine;

    if (!lineColor || !colors.point || !colors.pointStroke) {
      return;
    }

    drawConnections(context, landmarks, layout, lineColor);
    drawLandmarkPoints(context, landmarks, layout, colors.point, colors.pointStroke);

    for (const fingertipIndex of FINGERTIP_INDICES) {
      if (landmarks[fingertipIndex]) {
        drawWavyTip(context, landmarks, fingertipIndex, layout, lineColor);
      }
    }
  });
}
