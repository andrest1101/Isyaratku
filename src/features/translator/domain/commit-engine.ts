import { translatorConfig } from "@/config/translator.config";

export type Sensitivity = "rendah" | "sedang" | "tinggi";

export interface CommitConfig {
  smoothingWindow: number;
  minConfidence: number;
  stableMs: number;
  repeatHoldMs: number;
  noHandSpaceMs: number;
  autoSpace?: boolean;
}

export interface Prediction {
  label: string;
  confidence: number;
}

export interface CommitEvent {
  type: "letter" | "space";
  value: string;
  at: number;
}

export function sensitivityConfig(sensitivity: Sensitivity, autoSpace = true): CommitConfig {
  const preset = translatorConfig.presets[sensitivity];
  return {
    smoothingWindow: translatorConfig.smoothingWindow,
    minConfidence: preset.minConfidence,
    stableMs: preset.stableMs,
    repeatHoldMs: translatorConfig.repeatHoldMs,
    noHandSpaceMs: translatorConfig.noHandSpaceMs,
    autoSpace,
  };
}

export function createCommitEngine(config: CommitConfig) {
  const window: Prediction[] = [];
  let candidate: string | null = null;
  let candidateSince = 0;
  let lastCommitted: string | null = null;
  let lastCommittedAt = Number.NEGATIVE_INFINITY;
  let repeatReleased = true;
  let noHandSince: number | null = null;
  let autoSpaceCommitted = false;

  function reset(): void {
    window.length = 0;
    candidate = null;
    candidateSince = 0;
    lastCommitted = null;
    lastCommittedAt = Number.NEGATIVE_INFINITY;
    repeatReleased = true;
    noHandSince = null;
    autoSpaceCommitted = false;
  }

  function push(prediction: Prediction | null, at: number): CommitEvent[] {
    const events: CommitEvent[] = [];
    if (!Number.isFinite(at)) return events;

    if (!prediction || prediction.label === "netral") {
      window.length = 0;
      candidate = null;
      repeatReleased = true;
      if (prediction === null) {
        noHandSince ??= at;
        if (
          config.autoSpace !== false &&
          lastCommitted !== null &&
          !autoSpaceCommitted &&
          at - noHandSince >= config.noHandSpaceMs
        ) {
          events.push({ type: "space", value: " ", at });
          autoSpaceCommitted = true;
          lastCommitted = null;
        }
      }
      if (prediction?.label === "netral") noHandSince = null;
      return events;
    }

    noHandSince = null;
    autoSpaceCommitted = false;
    if (!Number.isFinite(prediction.confidence) || prediction.confidence < 0) return events;

    window.push(prediction);
    if (window.length > config.smoothingWindow) window.shift();
    if (window.length < config.smoothingWindow) return events;

    const counts = new Map<string, number>();
    for (const item of window) counts.set(item.label, (counts.get(item.label) ?? 0) + 1);
    let majorityLabel: string | null = null;
    let majorityCount = 0;
    for (const [label, count] of counts) {
      if (count > majorityCount) {
        majorityLabel = label;
        majorityCount = count;
      }
    }
    if (!majorityLabel || majorityCount <= window.length / 2) {
      candidate = null;
      return events;
    }

    const matching = window.filter((item) => item.label === majorityLabel);
    const meanConfidence =
      matching.reduce((sum, item) => sum + item.confidence, 0) / matching.length;
    if (meanConfidence < config.minConfidence) {
      candidate = null;
      return events;
    }

    if (candidate !== majorityLabel) {
      candidate = majorityLabel;
      candidateSince = at;
      return events;
    }

    if (at - candidateSince < config.stableMs) return events;
    const isSameLetter = lastCommitted === majorityLabel;
    if (isSameLetter && !repeatReleased && at - lastCommittedAt < config.repeatHoldMs) {
      return events;
    }

    events.push({ type: "letter", value: majorityLabel, at });
    lastCommitted = majorityLabel;
    lastCommittedAt = at;
    repeatReleased = false;
    candidate = null;
    window.length = 0;
    return events;
  }

  return { push, reset };
}
