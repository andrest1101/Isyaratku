import { featureSpec } from "@/features/translator/domain/extract-features";

import type { Prediction } from "./commit-engine";

export type ConfidenceLevel = "tinggi" | "sedang" | "rendah";

/**
 * Ambang label keyakinan untuk UI. Nilai ini bukan probabilitas terkalibrasi;
 * hanya membantu pengguna membaca skor model. Ambang atas mengikuti
 * `translatorConfig.minConfidence` default (0.85).
 */
export const CONFIDENCE_THRESHOLDS = {
  tinggi: 0.85,
  sedang: 0.6,
} as const;

export interface TranslatorClassifier {
  predict(features: Float32Array): Promise<Prediction | null>;
}

export function isValidFeatureVector(
  features: Float32Array,
  expectedSize: number = featureSpec.size,
): boolean {
  if (features.length !== expectedSize) {
    return false;
  }

  for (let index = 0; index < features.length; index += 1) {
    const value = features[index];
    if (value === undefined || !Number.isFinite(value)) {
      return false;
    }
  }

  return true;
}

export function selectTopPrediction(
  probabilities: ArrayLike<number>,
  labels: readonly string[],
): Prediction | null {
  if (labels.length === 0 || probabilities.length !== labels.length) {
    return null;
  }

  const seen = new Set<string>();
  for (const label of labels) {
    if (label.length === 0 || seen.has(label)) {
      return null;
    }
    seen.add(label);
  }

  let selectedIndex = 0;
  let selectedConfidence = Number.NEGATIVE_INFINITY;

  for (let index = 0; index < probabilities.length; index += 1) {
    const value = probabilities[index];
    if (value === undefined || !Number.isFinite(value) || value < 0 || value > 1) {
      return null;
    }
    if (value > selectedConfidence) {
      selectedConfidence = value;
      selectedIndex = index;
    }
  }

  const label = labels[selectedIndex];
  if (label === undefined || !Number.isFinite(selectedConfidence)) {
    return null;
  }

  return { label, confidence: selectedConfidence };
}

export function confidenceLevel(confidence: number | null): ConfidenceLevel | null {
  if (confidence === null || !Number.isFinite(confidence)) {
    return null;
  }
  if (confidence >= CONFIDENCE_THRESHOLDS.tinggi) {
    return "tinggi";
  }
  if (confidence >= CONFIDENCE_THRESHOLDS.sedang) {
    return "sedang";
  }
  return "rendah";
}
