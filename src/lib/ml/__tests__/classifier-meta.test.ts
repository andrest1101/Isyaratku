import { describe, expect, it } from "vitest";

import { parseClassifierMeta } from "../classifier-meta";

const validMeta = {
  modelVersion: "bisindo-prod-2026-12-29",
  signSystem: "bisindo",
  featureSpecVersion: "1.0-pilot",
  inputDim: 131,
  outputDim: 2,
  outputLabels: ["A", "netral"],
  trainingAllowed: true,
  notForProduction: false,
  labelsReviewed: true,
  signerCount: 3,
  datasetSha256: "a".repeat(64),
};

describe("parseClassifierMeta", () => {
  it("accepts a reviewed production metadata payload", () => {
    expect(parseClassifierMeta(validMeta)).toEqual(validMeta);
  });

  it("rejects pilot/experimental metadata so it can never reach production", () => {
    expect(
      parseClassifierMeta({ ...validMeta, trainingAllowed: false }),
    ).toBeNull();
    expect(
      parseClassifierMeta({ ...validMeta, notForProduction: true }),
    ).toBeNull();
    expect(
      parseClassifierMeta({ ...validMeta, labelsReviewed: false }),
    ).toBeNull();
  });

  it("rejects mismatched dimensions, duplicate labels, and invalid labels", () => {
    expect(parseClassifierMeta({ ...validMeta, outputDim: 3 })).toBeNull();
    expect(
      parseClassifierMeta({ ...validMeta, outputLabels: ["A", "A"] }),
    ).toBeNull();
    expect(
      parseClassifierMeta({ ...validMeta, outputLabels: ["A", "hallo"] }),
    ).toBeNull();
    expect(parseClassifierMeta({ ...validMeta, inputDim: 130 })).toBeNull();
    expect(parseClassifierMeta({ ...validMeta, signSystem: "sibi" })).toBeNull();
    expect(parseClassifierMeta({ ...validMeta, signerCount: 0 })).toBeNull();
    expect(parseClassifierMeta({ ...validMeta, signerCount: 1 })).toBeNull();
    expect(parseClassifierMeta({ ...validMeta, signerCount: 2 })).toBeNull();
    expect(parseClassifierMeta({ ...validMeta, datasetSha256: "abc" })).toBeNull();
  });
});
