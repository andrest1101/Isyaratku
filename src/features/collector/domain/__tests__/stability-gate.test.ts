import { describe, expect, it } from "vitest";

import { createStabilityGate, pilotStabilityConfig } from "../stability-gate";

const pose = (offset = 0): Float32Array => {
  const features = new Float32Array(131);
  features[10] = 0.5 + offset;
  return features;
};

describe("createStabilityGate", () => {
  it("waits for the full stable interval before reporting a capture-ready pose", () => {
    const gate = createStabilityGate({ ...pilotStabilityConfig, stableMs: 500 });
    expect(gate.observe(pose(), 0)).toBe("waiting");
    expect(gate.observe(pose(0.001), 300)).toBe("waiting");
    expect(gate.observe(pose(0.002), 499)).toBe("waiting");
    expect(gate.observe(pose(0.002), 500)).toBe("stable");
  });

  it("restarts the stable timer after movement and ignores brief jitter", () => {
    const gate = createStabilityGate({
      ...pilotStabilityConfig,
      stableMs: 300,
      maxMeanDelta: 0.0001,
    });
    gate.observe(pose(), 0);
    expect(gate.observe(pose(0.01), 200)).toBe("waiting");
    expect(gate.observe(pose(0.08), 250)).toBe("waiting");
    expect(gate.observe(pose(0.081), 500)).toBe("waiting");
    expect(gate.observe(pose(0.082), 550)).toBe("stable");
  });

  it("captures only once until release or a clear pose change rearms it", () => {
    const gate = createStabilityGate({ ...pilotStabilityConfig, stableMs: 0 });
    gate.observe(pose(), 0);
    expect(gate.observe(pose(), 1)).toBe("stable");
    gate.markCaptured(pose());
    expect(gate.observe(pose(), 2)).toBe("awaiting-change");
    expect(gate.observe(null, 3)).toBe("waiting");
    expect(gate.observe(pose(), 4)).toBe("waiting");
    expect(gate.observe(pose(), 5)).toBe("stable");
  });
});
