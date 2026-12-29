import { describe, expect, it } from "vitest";

import { matchesExpectedLabel, selectPrediction } from "../prediction";

describe("selectPrediction", () => {
  it("maps the highest output score to its metadata label", () => {
    expect(selectPrediction([0.1, 0.72, 0.18], ["A", "B", "netral"])).toEqual({
      index: 1,
      label: "B",
      confidence: 0.72,
    });
  });

  it("rejects mismatched, empty, or non-finite model outputs", () => {
    expect(selectPrediction([], [])).toBeNull();
    expect(selectPrediction([0.8], ["A", "B"])).toBeNull();
    expect(selectPrediction([Number.NaN], ["A"])).toBeNull();
    expect(selectPrediction([1.2], ["A"])).toBeNull();
  });
});

describe("matchesExpectedLabel", () => {
  it("only reports a match when the chosen expected label equals the prediction", () => {
    expect(matchesExpectedLabel("A", { label: "A", confidence: 0.9 })).toBe(true);
    expect(matchesExpectedLabel("A", { label: "B", confidence: 0.9 })).toBe(false);
    expect(matchesExpectedLabel("A", null)).toBe(false);
  });
});
