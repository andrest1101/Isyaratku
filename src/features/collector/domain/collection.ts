import {
  extractFeatures,
  type FeatureInput,
  type HandObservation,
} from "@/features/translator/domain/extract-features";

export const COLLECTION_SCHEMA_VERSION = "1.0-pilot" as const;
export const CONSENT_DRAFT_VERSION = "consent-draft-1" as const;

const LETTER_LABELS = Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index));
export const CANDIDATE_LABELS = [...LETTER_LABELS, "netral"] as const;
export type CandidateLabel = (typeof CANDIDATE_LABELS)[number];

export const SESSION_ID_PATTERN = /^[a-z0-9][a-z0-9-]{3,63}$/;

export function isValidSessionId(value: string): boolean {
  return SESSION_ID_PATTERN.test(value);
}

/**
 * Membuat ID sesi pengumpulan yang samaran dan unik per sesi rekam.
 */
export function createSessionId(
  timestamp: number = Date.now(),
  random: () => number = Math.random,
): string {
  const timePart = Math.max(0, Math.floor(Number.isFinite(timestamp) ? timestamp : 0)).toString(36);
  const randomValue = Math.floor(Math.min(0.999999, Math.max(0, random())) * 0xffffffff);
  const randomPart = randomValue.toString(36).padStart(6, "0");
  return `sesi-${timePart}-${randomPart}`;
}

export interface CollectionSampleInput extends FeatureInput {
  id: string;
  sessionId: string;
  label: CandidateLabel;
  signerId: string;
  capturedAt: string;
  lightCondition: "terang" | "sedang" | "redup" | "belum-dinilai";
  distanceCondition: "dekat" | "sedang" | "jauh" | "belum-dinilai";
  backgroundCondition: "polos" | "ramai" | "belum-dinilai";
}

export interface CollectionSample {
  id: string;
  schemaVersion: typeof COLLECTION_SCHEMA_VERSION;
  sessionId: string;
  label: CandidateLabel;
  labelStatus: "needs_owner_content";
  signerId: string;
  capturedAt: string;
  frame: { width: number; height: number };
  hands: readonly HandObservation[];
  features: number[];
  conditions: {
    light: CollectionSampleInput["lightCondition"];
    distance: CollectionSampleInput["distanceCondition"];
    background: CollectionSampleInput["backgroundCondition"];
  };
}

export interface CollectionExport {
  schemaVersion: typeof COLLECTION_SCHEMA_VERSION;
  signSystem: "bisindo";
  consentDraftVersion: typeof CONSENT_DRAFT_VERSION;
  trainingAllowed: false;
  samples: readonly CollectionSample[];
}

export type CollectionResult =
  | { ok: true; sample: CollectionSample }
  | {
      ok: false;
      reason: "invalid-signer" | "invalid-session" | "invalid-time" | "invalid-features";
    };

export function createCollectionSample(input: CollectionSampleInput): CollectionResult {
  if (!/^[a-zA-Z0-9_-]{2,40}$/.test(input.signerId)) {
    return { ok: false, reason: "invalid-signer" };
  }
  if (!isValidSessionId(input.sessionId)) {
    return { ok: false, reason: "invalid-session" };
  }
  if (!Number.isFinite(Date.parse(input.capturedAt))) {
    return { ok: false, reason: "invalid-time" };
  }

  const features = extractFeatures(input);
  if (!features) return { ok: false, reason: "invalid-features" };

  return {
    ok: true,
    sample: {
      id: input.id,
      schemaVersion: COLLECTION_SCHEMA_VERSION,
      sessionId: input.sessionId,
      label: input.label,
      labelStatus: "needs_owner_content",
      signerId: input.signerId,
      capturedAt: input.capturedAt,
      frame: { width: input.width, height: input.height },
      hands: input.hands,
      features: Array.from(features),
      conditions: {
        light: input.lightCondition,
        distance: input.distanceCondition,
        background: input.backgroundCondition,
      },
    },
  };
}

export function summarizeSamples(
  samples: readonly CollectionSample[],
): Map<CandidateLabel, number> {
  const counts = new Map<CandidateLabel, number>(CANDIDATE_LABELS.map((label) => [label, 0]));
  for (const sample of samples) counts.set(sample.label, (counts.get(sample.label) ?? 0) + 1);
  return counts;
}

export function makeCollectionExport(samples: readonly CollectionSample[]): CollectionExport {
  return {
    schemaVersion: COLLECTION_SCHEMA_VERSION,
    signSystem: "bisindo",
    consentDraftVersion: CONSENT_DRAFT_VERSION,
    trainingAllowed: false,
    samples,
  };
}
