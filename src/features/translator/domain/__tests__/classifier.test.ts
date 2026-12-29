import { describe, expect, it } from "vitest";

import {
  CONFIDENCE_THRESHOLDS,
  confidenceLevel,
  isValidFeatureVector,
  selectTopPrediction,
} from "../classifier";

describe("selectTopPrediction", () => {
  it("selects the highest probability and keeps its label", () => {
    expect(selectTopPrediction([0.1, 0.7, 0.2], ["A", "B", "C"])).toEqual({
      label: "B",
      confidence: 0.7,
    });
  });

  it("rejects mismatched, duplicated, empty, or invalid probabilities", () => {
    expect(selectTopPrediction([], [])).toBeNull();
    expect(selectTopPrediction([0.5, 0.5], ["A"])).toBeNull();
    expect(selectTopPrediction([0.5, 0.5], ["A", "A"])).toBeNull();
    expect(selectTopPrediction([0.5, 0.5], ["A", ""])).toBeNull();
    expect(selectTopPrediction([0.5, Number.NaN], ["A", "B"])).toBeNull();
    expect(selectTopPrediction([0.5, 1.2], ["A", "B"])).toBeNull();
    expect(selectTopPrediction([0.5, -0.1], ["A", "B"])).toBeNull();
  });
});

describe("confidenceLevel", () => {
  it("maps confidence to the three UI labels at the documented thresholds", () => {
    expect(confidenceLevel(null)).toBeNull();
    expect(confidenceLevel(Number.NaN)).toBeNull();
    expect(confidenceLevel(CONFIDENCE_THRESHOLDS.tinggi)).toBe("tinggi");
    expect(confidenceLevel(CONFIDENCE_THRESHOLDS.tinggi - 0.01)).toBe("sedang");
    expect(confidenceLevel(CONFIDENCE_THRESHOLDS.sedang)).toBe("sedang");
    expect(confidenceLevel(CONFIDENCE_THRESHOLDS.sedang - 0.01)).toBe("rendah");
  });
});

describe("isValidFeatureVector", () => {
  it("accepts only finite vectors with the expected length", () => {
    expect(isValidFeatureVector(new Float32Array(131).fill(0.25))).toBe(true);
    expect(isValidFeatureVector(new Float32Array(130))).toBe(false);
    const invalid = new Float32Array(131);
    invalid[130] = Number.POSITIVE_INFINITY;
    expect(isValidFeatureVector(invalid)).toBe(false);
  });
});
