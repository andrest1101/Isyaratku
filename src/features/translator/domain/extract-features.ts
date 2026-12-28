import { translatorConfig } from "@/config/translator.config";

export interface RawLandmark {
  x: number;
  y: number;
  z: number;
}

export interface HandObservation {
  handedness: "Left" | "Right";
  score: number;
  landmarks: readonly RawLandmark[];
}

export interface FeatureInput {
  width: number;
  height: number;
  hands: readonly HandObservation[];
}

const LANDMARK_COUNT = 21;
const SLOT_SIZE = LANDMARK_COUNT * 3;
const FEATURE_SIZE = SLOT_SIZE * 2 + 2 + 3;
const MIN_PALM_SCALE = 1e-4;
const MIN_HANDEDNESS_SCORE = 0.5;

interface NormalizedHand {
  side: "Left" | "Right";
  palmScale: number;
  wrist: RawLandmark;
  points: RawLandmark[];
}

function isFiniteLandmark(point: RawLandmark): boolean {
  return Number.isFinite(point.x) && Number.isFinite(point.y) && Number.isFinite(point.z);
}

function normalizeHand(
  hand: HandObservation,
  width: number,
  height: number,
): NormalizedHand | null {
  if (
    !Number.isFinite(hand.score) ||
    hand.score < MIN_HANDEDNESS_SCORE ||
    hand.landmarks.length !== LANDMARK_COUNT ||
    !hand.landmarks.every(isFiniteLandmark)
  ) {
    return null;
  }

  const aspectCorrected = hand.landmarks.map((point) => ({
    x: point.x,
    y: point.y * (height / width),
    z: point.z,
  }));
  const wrist = aspectCorrected[0];
  const middleBase = aspectCorrected[9];
  if (!wrist || !middleBase) return null;

  const scale = Math.hypot(middleBase.x - wrist.x, middleBase.y - wrist.y, middleBase.z - wrist.z);
  if (!Number.isFinite(scale) || scale < MIN_PALM_SCALE) return null;

  const points = aspectCorrected.map((point) => ({
    x: (point.x - wrist.x) / scale,
    y: (point.y - wrist.y) / scale,
    z: (point.z - wrist.z) / scale,
  }));

  return { side: hand.handedness, palmScale: scale, wrist, points };
}

/**
 * Batch 5 pilot feature spec v1. Invalid/ambiguous frames return null; an empty
 * hand list returns a zero vector so callers can represent the no-hand state.
 */
export function extractFeatures(input: FeatureInput): Float32Array | null {
  const { width, height, hands } = input;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return null;
  }

  const output = new Float32Array(FEATURE_SIZE);
  if (hands.length === 0) return output;
  if (hands.length > 2) return null;

  const normalized = hands.map((hand) => normalizeHand(hand, width, height));
  if (normalized.some((hand) => hand === null)) return null;

  const slots = new Map<"Left" | "Right", NormalizedHand>();
  for (const hand of normalized) {
    if (!hand) return null;
    if (slots.has(hand.side)) return null;
    slots.set(hand.side, hand);
  }

  for (const [side, offset] of [
    ["Left", 0],
    ["Right", SLOT_SIZE],
  ] as const) {
    const hand = slots.get(side);
    if (!hand) continue;

    for (let index = 0; index < hand.points.length; index += 1) {
      const point = hand.points[index];
      if (!point) return null;
      output[offset + index * 3] = point.x;
      output[offset + index * 3 + 1] = point.y;
      output[offset + index * 3 + 2] = point.z;
    }
    output[side === "Left" ? SLOT_SIZE * 2 : SLOT_SIZE * 2 + 1] = 1;
  }

  const left = slots.get("Left");
  const right = slots.get("Right");
  if (left && right) {
    const scale = (left.palmScale + right.palmScale) / 2;
    output[SLOT_SIZE * 2 + 2] = (right.wrist.x - left.wrist.x) / scale;
    output[SLOT_SIZE * 2 + 3] = (right.wrist.y - left.wrist.y) / scale;
    output[SLOT_SIZE * 2 + 4] = (right.wrist.z - left.wrist.z) / scale;
  }

  return output;
}

export const featureSpec = {
  size: FEATURE_SIZE,
  minPalmScale: MIN_PALM_SCALE,
  minHandednessScore: MIN_HANDEDNESS_SCORE,
  signSystem: translatorConfig.signSystem,
} as const;
