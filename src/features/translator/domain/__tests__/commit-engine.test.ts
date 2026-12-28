import { describe, expect, it } from "vitest";

import { createCommitEngine, sensitivityConfig } from "../commit-engine";

const config = {
  smoothingWindow: 3,
  minConfidence: 0.8,
  stableMs: 300,
  repeatHoldMs: 1000,
  noHandSpaceMs: 500,
};

describe("createCommitEngine", () => {
  it("commits only after majority, confidence, and stable duration pass", () => {
    const engine = createCommitEngine(config);
    expect(engine.push({ label: "A", confidence: 0.9 }, 0)).toEqual([]);
    expect(engine.push({ label: "A", confidence: 0.9 }, 100)).toEqual([]);
    expect(engine.push({ label: "A", confidence: 0.9 }, 300)).toEqual([]);
    expect(engine.push({ label: "A", confidence: 0.9 }, 500)).toEqual([]);
    expect(engine.push({ label: "A", confidence: 0.9 }, 600)).toEqual([
      { type: "letter", value: "A", at: 600 },
    ]);
  });

  it("does not commit a low-confidence or non-majority prediction", () => {
    const engine = createCommitEngine(config);
    engine.push({ label: "A", confidence: 0.6 }, 0);
    engine.push({ label: "A", confidence: 0.6 }, 100);
    expect(engine.push({ label: "B", confidence: 0.99 }, 500)).toEqual([]);
  });

  it("requires a release or repeat hold before committing the same letter again", () => {
    const engine = createCommitEngine(config);
    engine.push({ label: "A", confidence: 0.95 }, 0);
    engine.push({ label: "A", confidence: 0.95 }, 100);
    engine.push({ label: "A", confidence: 0.95 }, 300);
    engine.push({ label: "A", confidence: 0.95 }, 500);
    expect(engine.push({ label: "A", confidence: 0.95 }, 600)).toHaveLength(1);

    engine.push({ label: "A", confidence: 0.95 }, 800);
    engine.push({ label: "A", confidence: 0.95 }, 900);
    expect(engine.push({ label: "A", confidence: 0.95 }, 1100)).toEqual([]);

    engine.push({ label: "netral", confidence: 0.99 }, 1200);
    engine.push({ label: "A", confidence: 0.95 }, 1300);
    engine.push({ label: "A", confidence: 0.95 }, 1400);
    engine.push({ label: "A", confidence: 0.95 }, 1500);
    engine.push({ label: "A", confidence: 0.95 }, 1700);
    expect(engine.push({ label: "A", confidence: 0.95 }, 1800)).toEqual([
      { type: "letter", value: "A", at: 1800 },
    ]);
  });

  it("adds one automatic space after the configured no-hand interval", () => {
    const engine = createCommitEngine(config);
    engine.push({ label: "A", confidence: 0.95 }, 0);
    engine.push({ label: "A", confidence: 0.95 }, 100);
    engine.push({ label: "A", confidence: 0.95 }, 300);
    engine.push({ label: "A", confidence: 0.95 }, 500);
    engine.push({ label: "A", confidence: 0.95 }, 600);

    expect(engine.push(null, 700)).toEqual([]);
    expect(engine.push(null, 1199)).toEqual([]);
    expect(engine.push(null, 1200)).toEqual([{ type: "space", value: " ", at: 1200 }]);
    expect(engine.push(null, 1700)).toEqual([]);
  });

  it("maps sensitivity presets from the translator configuration", () => {
    expect(sensitivityConfig("rendah").minConfidence).toBe(0.92);
    expect(sensitivityConfig("sedang").stableMs).toBe(600);
    expect(sensitivityConfig("tinggi").stableMs).toBe(400);
  });
});
