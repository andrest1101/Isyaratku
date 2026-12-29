import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ProductionClassifier } from "@/lib/ml/classifier";

const classifierMock = vi.hoisted(() => ({
  loadProductionClassifier: vi.fn(),
}));

vi.mock("@/lib/ml/classifier", () => ({
  loadProductionClassifier: classifierMock.loadProductionClassifier,
}));

import { useModelClassifier } from "../use-model-classifier";

const meta = {
  modelVersion: "prod-1",
  signSystem: "bisindo" as const,
  featureSpecVersion: "1.0-pilot",
  inputDim: 131,
  outputDim: 1,
  outputLabels: ["A"],
  trainingAllowed: true as const,
  notForProduction: false as const,
  labelsReviewed: true as const,
  signerCount: 3,
  datasetSha256: "d".repeat(64),
};

function createProductionClassifier() {
  const classifier: ProductionClassifier = {
    meta,
    predict: vi.fn().mockResolvedValue({ label: "A", confidence: 0.9 }),
    dispose: vi.fn(),
  };
  return classifier;
}

describe("useModelClassifier", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("starts loading, exposes the ready classifier, and disposes on unmount", async () => {
    const classifier = createProductionClassifier();
    classifierMock.loadProductionClassifier.mockResolvedValue({
      status: "ready",
      classifier,
      meta,
    });

    const { result, unmount } = renderHook(() => useModelClassifier());
    expect(result.current.model.status).toBe("loading");

    await waitFor(() => expect(result.current.model.status).toBe("ready"));
    if (result.current.model.status === "ready") {
      expect(result.current.model.classifier).toBe(classifier);
      expect(result.current.model.meta).toEqual(meta);
    }
    expect(classifier.dispose).not.toHaveBeenCalled();

    unmount();
    expect(classifier.dispose).toHaveBeenCalledTimes(1);
  });

  it("surfaces unavailable without retry until the user asks to retry", async () => {
    classifierMock.loadProductionClassifier.mockResolvedValue({ status: "unavailable" });
    const { result } = renderHook(() => useModelClassifier());

    await waitFor(() => expect(result.current.model).toEqual({ status: "unavailable" }));
    expect(result.current.model).toEqual({ status: "unavailable" });
    expect(classifierMock.loadProductionClassifier).toHaveBeenCalledTimes(1);

    act(() => result.current.retry());
    expect(result.current.model).toEqual({ status: "loading" });
    await waitFor(() => expect(result.current.model).toEqual({ status: "unavailable" }));
    expect(classifierMock.loadProductionClassifier).toHaveBeenCalledTimes(2);
  });

  it("maps rejected loads to an error state", async () => {
    classifierMock.loadProductionClassifier.mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => useModelClassifier());

    await waitFor(() => expect(result.current.model).toEqual({ status: "error" }));
  });

  it("disposes a classifier that resolves after unmount", async () => {
    const pending: { resolve?: (value: unknown) => void } = {};
    classifierMock.loadProductionClassifier.mockImplementation(
      () =>
        new Promise((resolve) => {
          pending.resolve = resolve;
        }),
    );
    const classifier = createProductionClassifier();
    const { unmount } = renderHook(() => useModelClassifier());
    unmount();

    pending.resolve?.({ status: "ready", classifier, meta });
    await Promise.resolve();
    await Promise.resolve();

    expect(classifier.dispose).toHaveBeenCalledTimes(1);
  });
});
