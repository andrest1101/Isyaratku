import type { Prediction } from "@/features/translator/domain/commit-engine";

export interface LabeledPrediction extends Prediction {
  index: number;
}

export function selectPrediction(
  probabilities: readonly number[],
  labels: readonly string[],
): LabeledPrediction | null {
  if (
    probabilities.length === 0 ||
    probabilities.length !== labels.length ||
    probabilities.some((value) => !Number.isFinite(value) || value < 0 || value > 1) ||
    labels.some((label) => label.length === 0)
  ) {
    return null;
  }

  let selectedIndex = 0;
  for (let index = 1; index < probabilities.length; index += 1) {
    if ((probabilities[index] ?? -1) > (probabilities[selectedIndex] ?? -1)) {
      selectedIndex = index;
    }
  }

  const label = labels[selectedIndex];
  const confidence = probabilities[selectedIndex];
  if (label === undefined || confidence === undefined) return null;
  return { index: selectedIndex, label, confidence };
}

export function matchesExpectedLabel(expected: string, prediction: Prediction | null): boolean {
  return prediction !== null && prediction.label === expected;
}
