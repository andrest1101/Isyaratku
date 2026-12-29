import { describe, expect, it } from "vitest";

import {
  CANDIDATE_LABELS,
  createCollectionSample,
  createSessionId,
  isValidSessionId,
  makeCollectionExport,
  summarizeSamples,
} from "../collection";

const landmarks = Array.from({ length: 21 }, (_, index) => ({
  x: 0.3 + index * 0.002,
  y: 0.4 + index * 0.001,
  z: index * 0.0005,
}));
const sampleInput = {
  id: "sample-1",
  sessionId: "sesi-uji-0001",
  label: "A" as const,
  signerId: "relawan-01",
  capturedAt: "2026-12-28T12:00:00.000Z",
  width: 640,
  height: 480,
  hands: [{ handedness: "Left" as const, score: 0.9, landmarks }],
  lightCondition: "sedang" as const,
  distanceCondition: "sedang" as const,
  backgroundCondition: "polos" as const,
};

describe("collection domain", () => {
  it("keeps candidate labels unapproved and records no media fields", () => {
    const result = createCollectionSample(sampleInput);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.sample.labelStatus).toBe("needs_owner_content");
    expect(result.sample.sessionId).toBe("sesi-uji-0001");
    expect(result.sample.features).toHaveLength(131);
    expect(JSON.stringify(result.sample)).not.toMatch(/video|image|frameData/i);
  });

  it("creates valid, low-entropy session identifiers", () => {
    expect(createSessionId(1700000000000, () => 0.5)).toMatch(/^sesi-[a-z0-9]+-[a-z0-9]+$/);
    expect(isValidSessionId(createSessionId())).toBe(true);
    expect(isValidSessionId("Sesi Besar")).toBe(false);
    expect(isValidSessionId("abc")).toBe(false);
  });

  it("rejects malformed signer identifiers, session IDs, and invalid feature frames", () => {
    expect(createCollectionSample({ ...sampleInput, signerId: "nama lengkap" })).toEqual({
      ok: false,
      reason: "invalid-signer",
    });
    expect(createCollectionSample({ ...sampleInput, sessionId: "ID TIDAK VALID" })).toEqual({
      ok: false,
      reason: "invalid-session",
    });
    expect(
      createCollectionSample({
        ...sampleInput,
        hands: [{ handedness: "Left", score: 0.1, landmarks }],
      }),
    ).toEqual({ ok: false, reason: "invalid-features" });
  });

  it("counts each candidate class and marks export as not trainable", () => {
    const result = createCollectionSample(sampleInput);
    if (!result.ok) throw new Error("The fixture must be valid");
    const summary = summarizeSamples([result.sample]);
    const exportData = makeCollectionExport([result.sample]);

    expect(summary.get("A")).toBe(1);
    expect(summary.get("B")).toBe(0);
    expect(CANDIDATE_LABELS).toHaveLength(27);
    expect(exportData.trainingAllowed).toBe(false);
    expect(exportData.samples).toHaveLength(1);
  });
});
