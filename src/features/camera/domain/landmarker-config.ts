import { translatorConfig } from "@/config/translator.config";

export type HandLandmarkerDelegate = "GPU" | "CPU";

export interface HandLandmarkerTaskOptions {
  runningMode: "VIDEO";
  numHands: number;
  minHandDetectionConfidence: number;
  minHandPresenceConfidence: number;
  minTrackingConfidence: number;
}

export interface HandLandmarkerBaseOptions {
  modelAssetPath: string;
  delegate: HandLandmarkerDelegate;
}

export const MEDIAPIPE_MODEL_PATH = "/mediapipe/hand_landmarker.task";
export const MEDIAPIPE_WASM_DIR = "/mediapipe/wasm";

export function createHandLandmarkerTaskOptions(): HandLandmarkerTaskOptions {
  const config = translatorConfig.landmarker;

  return {
    runningMode: "VIDEO",
    numHands: config.numHands,
    minHandDetectionConfidence: config.minHandDetectionConfidence,
    minHandPresenceConfidence: config.minHandPresenceConfidence,
    minTrackingConfidence: config.minTrackingConfidence,
  };
}

export function createHandLandmarkerBaseOptions(
  delegate: HandLandmarkerDelegate,
): HandLandmarkerBaseOptions {
  return {
    modelAssetPath: MEDIAPIPE_MODEL_PATH,
    delegate,
  };
}

export function createHandLandmarkerDelegateCandidates(): HandLandmarkerDelegate[] {
  return ["GPU", "CPU"];
}
