/**
 * Konfigurasi translator (nilai awal, dituning di Batch 5 berdasarkan
 * evaluasi). Sumber: PRD Lampiran A. Batch 4 hanya memakai bagian
 * `landmarker`, `maxInferenceFps`, dan `lowLightLuminance`.
 */
export const translatorConfig = {
  signSystem: defaultSignSystem,
  landmarker: {
    numHands: 2,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
    runningMode: "VIDEO",
  },
  maxInferenceFps: 30,
  smoothingWindow: 7,
  minConfidence: 0.85,
  stableMs: 600,
  repeatHoldMs: 1200,
  noHandSpaceMs: 1500,
  lowLightLuminance: 0.18,
  presets: {
    rendah: { minConfidence: 0.92, stableMs: 800 },
    sedang: { minConfidence: 0.85, stableMs: 600 },
    tinggi: { minConfidence: 0.75, stableMs: 400 },
  },
} as const;

export type TranslatorConfig = typeof translatorConfig;
import { defaultSignSystem } from "@/config/sign-systems";
