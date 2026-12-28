import { describe, expect, it } from "vitest";

import featureGolden from "./fixtures/features-v1.json";
import { extractFeatures, type HandObservation } from "../extract-features";

function hand(side: "Left" | "Right", wristX = 0.25, wristY = 0.5): HandObservation {
  const landmarks = Array.from({ length: 21 }, (_, index) => ({
    x: wristX + (index === 9 ? 0.1 : index * 0.001),
    y: wristY + (index === 9 ? 0.02 : index * 0.0002),
    z: index === 9 ? 0.01 : index * 0.0001,
  }));

  return { handedness: side, score: 0.9, landmarks };
}

describe("extractFeatures", () => {
  it("matches the shared Python/TypeScript pilot golden vectors", () => {
    expect(featureGolden.specVersion).toBe("1.0-pilot");
    for (const testCase of featureGolden.cases) {
      const hands: HandObservation[] = testCase.input.hands.map((item) => {
        if (item.handedness !== "Left" && item.handedness !== "Right") {
          throw new Error(`Invalid golden handedness in ${testCase.name}`);
        }
        return {
          handedness: item.handedness,
          score: item.score,
          landmarks: item.landmarks.map((coordinates) => {
            const [x, y, z] = coordinates;
            if (x === undefined || y === undefined || z === undefined) {
              throw new Error(`Invalid golden landmark in ${testCase.name}`);
            }
            return { x, y, z };
          }),
        };
      });
      const actual = extractFeatures({
        width: testCase.input.width,
        height: testCase.input.height,
        hands,
      });
      const expected = new Float32Array(featureGolden.vectorLength);
      for (const [index, value] of Object.entries(testCase.expectedNonZero)) {
        expected[Number(index)] = value;
      }

      expect(actual).not.toBeNull();
      expect(actual).toHaveLength(featureGolden.vectorLength);
      expect(
        Array.from(actual ?? []).every(
          (value, index) => Math.abs(value - (expected[index] ?? 0)) <= 1e-6,
        ),
      ).toBe(true);
    }
  });

  it("returns an exact 131-value zero vector when no hand is present", () => {
    const result = extractFeatures({ width: 640, height: 480, hands: [] });

    expect(result).toHaveLength(131);
    expect(result?.every((value) => value === 0)).toBe(true);
  });

  it("writes left and right hands into fixed slots with presence flags", () => {
    const result = extractFeatures({
      width: 640,
      height: 480,
      hands: [hand("Right", 0.6), hand("Left", 0.2)],
    });

    expect(result).toHaveLength(131);
    expect(result?.[126]).toBe(1);
    expect(result?.[127]).toBe(1);
    expect(result?.slice(128)).not.toEqual(new Float32Array([0, 0, 0]));
  });

  it("keeps an absent side zero-filled and sets only its presence flag", () => {
    const result = extractFeatures({ width: 640, height: 480, hands: [hand("Right")] });

    expect(result?.slice(0, 63).every((value) => value === 0)).toBe(true);
    expect(result?.[126]).toBe(0);
    expect(result?.[127]).toBe(1);
    expect(result?.slice(128).every((value) => value === 0)).toBe(true);
  });

  it("rejects degenerate, low-confidence, duplicate-handedness, and malformed frames", () => {
    const degenerate = hand("Left");
    const degeneratePoints = degenerate.landmarks.map((point) => ({ ...point }));
    const wrist = degeneratePoints[0];
    if (wrist) degeneratePoints[9] = { ...wrist };

    expect(extractFeatures({ width: 640, height: 480, hands: [degenerate] })).not.toBeNull();
    expect(
      extractFeatures({
        width: 640,
        height: 480,
        hands: [{ ...degenerate, landmarks: degeneratePoints }],
      }),
    ).toBeNull();
    expect(
      extractFeatures({ width: 640, height: 480, hands: [{ ...hand("Left"), score: 0.2 }] }),
    ).toBeNull();
    expect(
      extractFeatures({ width: 640, height: 480, hands: [hand("Left"), hand("Left", 0.6)] }),
    ).toBeNull();
    expect(extractFeatures({ width: 0, height: 480, hands: [] })).toBeNull();
  });
});
