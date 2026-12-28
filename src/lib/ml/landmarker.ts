import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";

import {
  MEDIAPIPE_MODEL_PATH,
  MEDIAPIPE_WASM_DIR,
  createHandLandmarkerBaseOptions,
  createHandLandmarkerDelegateCandidates,
  createHandLandmarkerTaskOptions,
  type HandLandmarkerDelegate,
} from "@/features/camera/domain/landmarker-config";

/**
 * Ringkas perilaku `HandLandmarker` yang dipakai pipeline Batch 4.
 * `HandLandmarkerResult` adalah type-only import dari paket MediaPipe
 * dan tidak menambah paket ke bundle awal.
 */
export interface LandmarkerLike {
  detectForVideo(
    video: HTMLVideoElement,
    timestamp: number,
  ): HandLandmarkerResult;
  close(): void;
}

export interface HandLandmarkerLoad {
  landmarker: LandmarkerLike;
  dispose: () => void;
}

export type ModelLoadProgress = (percent: number | null) => void;

async function fetchModelBuffer(onProgress?: ModelLoadProgress): Promise<Uint8Array> {
  const response = await fetch(MEDIAPIPE_MODEL_PATH);
  if (!response.ok) {
    throw new Error("Berkas model tidak dapat dimuat.");
  }

  const contentLength = Number(response.headers.get("content-length"));
  onProgress?.(
    Number.isFinite(contentLength) && contentLength > 0 ? 0 : null,
  );
  const reader = response.body?.getReader();
  if (!reader) {
    const bytes = new Uint8Array(await response.arrayBuffer());
    return bytes;
  }

  const chunks: Uint8Array[] = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;

    chunks.push(value);
    received += value.byteLength;
    if (Number.isFinite(contentLength) && contentLength > 0) {
      onProgress?.(Math.min(99, Math.floor((received / contentLength) * 100)));
    }
  }

  const result = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return result;
}

export async function loadHandLandmarker(
  delegatePreference?: HandLandmarkerDelegate,
  onProgress?: ModelLoadProgress,
): Promise<HandLandmarkerLoad> {
  const vision = await import("@mediapipe/tasks-vision");
  const { FilesetResolver, HandLandmarker } = vision;

  const modelAssetBuffer = await fetchModelBuffer(onProgress);
  const taskOptions = createHandLandmarkerTaskOptions();
  const fileset = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_DIR);
  const delegates = delegatePreference
    ? [delegatePreference]
    : createHandLandmarkerDelegateCandidates();

  let lastError: unknown = null;

  for (const delegate of delegates) {
    try {
      const baseOptions = createHandLandmarkerBaseOptions(delegate);
      const landmarker = await HandLandmarker.createFromOptions(fileset, {
        ...taskOptions,
        baseOptions: {
          delegate: baseOptions.delegate,
          modelAssetBuffer,
        },
      });
      onProgress?.(100);

      return {
        landmarker,
        dispose: () => landmarker.close(),
      };
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError instanceof Error) {
    throw lastError;
  }

  throw new Error("Model HandLandmarker gagal dimuat.");
}
