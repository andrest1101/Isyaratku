import { describe, expect, it } from "vitest";

import {
  cameraStateFromEnvironment,
  cameraStateFromError,
  initialCameraState,
} from "@/features/camera/domain/camera-state";
import {
  averageLuminance,
  isLowLight,
  LOW_LIGHT_LUMINANCE_THRESHOLD,
} from "@/features/camera/domain/light-detection";
import {
  createHandLandmarkerBaseOptions,
  createHandLandmarkerDelegateCandidates,
  createHandLandmarkerTaskOptions,
  MEDIAPIPE_MODEL_PATH,
  MEDIAPIPE_WASM_DIR,
} from "@/features/camera/domain/landmarker-config";

describe("camera state mapping", () => {
  it("starts at permission-not-yet and checks secure context", () => {
    expect(initialCameraState).toBe("izin-belum");
    expect(cameraStateFromEnvironment(true)).toBe("izin-belum");
    expect(cameraStateFromEnvironment(false)).toBe("tidak-aman");
  });

  it.each([
    ["NotAllowedError", "ditolak"],
    ["SecurityError", "ditolak"],
    ["NotFoundError", "tidak-ada-kamera"],
    ["DevicesNotFoundError", "tidak-ada-kamera"],
    ["NotReadableError", "dipakai-lain"],
    ["TrackStartError", "dipakai-lain"],
    ["AbortError", "error"],
  ])("maps %s to %s", (name, state) => {
    expect(cameraStateFromError(new DOMException("Camera error", name))).toBe(state);
  });

  it("maps non-DOM errors to the generic state", () => {
    expect(cameraStateFromError(new Error("internal detail"))).toBe("error");
    expect(cameraStateFromError(null)).toBe("error");
  });
});

describe("low light detection", () => {
  it("returns normalized relative luminance for RGB pixels", () => {
    const white = { width: 1, height: 1, data: new Uint8ClampedArray([255, 255, 255, 255]) };
    const black = { width: 1, height: 1, data: new Uint8ClampedArray([0, 0, 0, 255]) };

    expect(averageLuminance(white)).toBeCloseTo(1, 5);
    expect(averageLuminance(black)).toBe(0);
  });

  it("uses PRD threshold and safely handles invalid frames", () => {
    const dim = { width: 1, height: 1, data: new Uint8ClampedArray([30, 30, 30, 255]) };
    const bright = { width: 1, height: 1, data: new Uint8ClampedArray([100, 100, 100, 255]) };

    expect(LOW_LIGHT_LUMINANCE_THRESHOLD).toBe(0.18);
    expect(isLowLight(averageLuminance(dim))).toBe(true);
    expect(isLowLight(averageLuminance(bright))).toBe(false);
    expect(averageLuminance({ width: 0, height: 1, data: new Uint8ClampedArray() })).toBe(0);
  });
});

describe("landmarker configuration", () => {
  it("uses the frozen PRD task settings and self-hosted asset paths", () => {
    expect(createHandLandmarkerTaskOptions()).toEqual({
      runningMode: "VIDEO",
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
    expect(createHandLandmarkerBaseOptions("CPU")).toEqual({
      modelAssetPath: MEDIAPIPE_MODEL_PATH,
      delegate: "CPU",
    });
    expect(MEDIAPIPE_WASM_DIR).toBe("/mediapipe/wasm");
  });

  it("tries GPU first and then CPU", () => {
    expect(createHandLandmarkerDelegateCandidates()).toEqual(["GPU", "CPU"]);
  });
});
