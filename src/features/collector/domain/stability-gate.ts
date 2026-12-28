export interface StabilityGateConfig {
  stableMs: number;
  maxMeanDelta: number;
  rearmMeanDelta: number;
}

export type StabilityGateStatus = "waiting" | "stable" | "awaiting-change";

function meanAbsoluteDelta(left: Float32Array, right: Float32Array): number {
  if (left.length !== right.length || left.length === 0) return Number.POSITIVE_INFINITY;
  let total = 0;
  for (let index = 0; index < left.length; index += 1) {
    total += Math.abs((left[index] ?? 0) - (right[index] ?? 0));
  }
  return total / left.length;
}

export function createStabilityGate(config: StabilityGateConfig) {
  let previous: Float32Array | null = null;
  let stableSince: number | null = null;
  let captured: Float32Array | null = null;

  function reset(): void {
    previous = null;
    stableSince = null;
    captured = null;
  }

  function observe(features: Float32Array | null, at: number): StabilityGateStatus {
    if (
      !features ||
      features.length !== 131 ||
      !Number.isFinite(at) ||
      !features.every(Number.isFinite)
    ) {
      previous = null;
      stableSince = null;
      if (captured) {
        captured = null;
        return "waiting";
      }
      return "waiting";
    }

    if (captured) {
      if (meanAbsoluteDelta(captured, features) < config.rearmMeanDelta) {
        return "awaiting-change";
      }
      captured = null;
      previous = features.slice();
      stableSince = at;
      return "waiting";
    }

    if (!previous) {
      previous = features.slice();
      stableSince = at;
      return "waiting";
    }

    if (meanAbsoluteDelta(previous, features) > config.maxMeanDelta) {
      stableSince = at;
    }
    previous = features.slice();
    if (stableSince === null || at - stableSince < config.stableMs) return "waiting";
    return "stable";
  }

  function markCaptured(features: Float32Array): void {
    captured = features.slice();
    previous = null;
    stableSince = null;
  }

  return { observe, markCaptured, reset };
}

export const pilotStabilityConfig: StabilityGateConfig = {
  stableMs: 800,
  maxMeanDelta: 0.025,
  rearmMeanDelta: 0.06,
};
