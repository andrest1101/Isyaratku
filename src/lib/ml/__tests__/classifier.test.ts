import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const tfMocks = vi.hoisted(() => ({
  disposeModel: vi.fn(),
  disposeTensor: vi.fn(),
  loadLayersModel: vi.fn(),
  predict: vi.fn(),
  tensor2d: vi.fn(() => ({ kind: "input" })),
  tidy: vi.fn((callback: () => unknown) => callback()),
}));

vi.mock("@tensorflow/tfjs", () => ({
  loadLayersModel: tfMocks.loadLayersModel,
  tensor2d: tfMocks.tensor2d,
  tidy: tfMocks.tidy,
}));

import { loadProductionClassifier } from "../classifier";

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
  datasetSha256: "b".repeat(64),
};

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function stubModel(probabilities: number[], shapes = { input: 131, output: 2 }) {
  const data = () => Promise.resolve(new Float32Array(probabilities));
  tfMocks.predict.mockReturnValue({ data, dispose: tfMocks.disposeTensor });
  tfMocks.loadLayersModel.mockResolvedValue({
    inputs: [{ shape: [null, shapes.input] }],
    outputs: [{ shape: [null, shapes.output] }],
    predict: tfMocks.predict,
    dispose: tfMocks.disposeModel,
  });
}

describe("loadProductionClassifier", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    tfMocks.tensor2d.mockReturnValue({ kind: "input" });
    tfMocks.tidy.mockImplementation((callback: () => unknown) => callback());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns unavailable when production metadata does not exist", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadProductionClassifier()).resolves.toEqual({ status: "unavailable" });
    expect(fetchMock).toHaveBeenCalledWith("/models/bisindo/classifier/meta.json", {
      cache: "no-store",
    });
    expect(tfMocks.loadLayersModel).not.toHaveBeenCalled();
  });

  it("returns error on network, server, invalid JSON, and pilot metadata", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    await expect(loadProductionClassifier()).resolves.toEqual({ status: "error" });

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));
    await expect(loadProductionClassifier()).resolves.toEqual({ status: "error" });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("bukan json", { status: 200 })),
    );
    await expect(loadProductionClassifier()).resolves.toEqual({ status: "error" });

    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          jsonResponse({ ...validMeta, trainingAllowed: false, notForProduction: true }),
        ),
    );
    await expect(loadProductionClassifier()).resolves.toEqual({ status: "error" });
    expect(tfMocks.loadLayersModel).not.toHaveBeenCalled();
  });

  it("rejects a model whose topology does not match the metadata", async () => {
    stubModel([0.1, 0.9], { input: 131, output: 27 });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(validMeta)));

    await expect(loadProductionClassifier()).resolves.toEqual({ status: "error" });
    expect(tfMocks.disposeModel).toHaveBeenCalledTimes(1);
  });

  it("predicts valid features, disposes tensors, and stops after dispose", async () => {
    stubModel([0.15, 0.85]);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(validMeta)));

    const result = await loadProductionClassifier();
    expect(result.status).toBe("ready");
    if (result.status !== "ready") return;

    expect(tfMocks.loadLayersModel).toHaveBeenCalledWith(
      "/models/bisindo/classifier/model.json",
    );

    const features = new Float32Array(131).fill(0.25);
    const prediction = await result.classifier.predict(features);
    expect(prediction?.label).toBe("netral");
    expect(prediction?.confidence).toBeCloseTo(0.85, 5);
    expect(tfMocks.tensor2d).toHaveBeenCalledWith([Array.from(features)], [1, 131]);
    expect(tfMocks.disposeTensor).toHaveBeenCalledTimes(1);

    await expect(result.classifier.predict(new Float32Array(130))).resolves.toBeNull();
    expect(tfMocks.predict).toHaveBeenCalledTimes(1);

    result.classifier.dispose();
    result.classifier.dispose();
    expect(tfMocks.disposeModel).toHaveBeenCalledTimes(1);
    await expect(result.classifier.predict(features)).resolves.toBeNull();
  });

  it("returns error when loading the TensorFlow.js model throws", async () => {
    tfMocks.loadLayersModel.mockRejectedValue(new Error("corrupt shard"));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(validMeta)));

    await expect(loadProductionClassifier()).resolves.toEqual({ status: "error" });
  });
});
