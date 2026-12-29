import {
  sampleDimensions,
  type LuminanceSource,
} from "@/features/camera/domain/light-detection";

export const LUMINANCE_SAMPLE_MAX_DIMENSION = 64;

let samplerCanvas: HTMLCanvasElement | null = null;
let samplerContext: CanvasRenderingContext2D | null = null;

function getSamplerContext(): CanvasRenderingContext2D {
  if (samplerCanvas && samplerContext) {
    return samplerContext;
  }

  if (typeof document === "undefined") {
    throw new Error("Kanvas tidak tersedia untuk deteksi cahaya.");
  }

  samplerCanvas = document.createElement("canvas");
  const context = samplerCanvas.getContext("2d", { willReadFrequently: true });

  if (!context) {
    throw new Error("Kanvas 2d tidak tersedia untuk deteksi cahaya.");
  }

  samplerContext = context;
  return context;
}

/**
 * Mengambil sampel frame video beresolusi kecil (maks 64 px sisi terpanjang)
 * untuk dihitung luminansnya. Kanvas dipakai ulang agar tidak membuat elemen
 * baru tiap detik; frame tidak disimpan.
 */
export async function captureVideoFrame(
  video: HTMLVideoElement,
  maxDimension: number = LUMINANCE_SAMPLE_MAX_DIMENSION,
): Promise<LuminanceSource> {
  if (!video.videoWidth || !video.videoHeight) {
    throw new Error("Frame video belum tersedia.");
  }

  const context = getSamplerContext();
  const canvas = samplerCanvas;
  if (!canvas) {
    throw new Error("Kanvas tidak tersedia untuk deteksi cahaya.");
  }

  const target = sampleDimensions(video.videoWidth, video.videoHeight, maxDimension);
  if (target.width <= 0 || target.height <= 0) {
    throw new Error("Ukuran sampel frame tidak valid.");
  }

  if (canvas.width !== target.width || canvas.height !== target.height) {
    canvas.width = target.width;
    canvas.height = target.height;
  }

  context.drawImage(video, 0, 0, target.width, target.height);
  const imageData = context.getImageData(0, 0, target.width, target.height);

  return {
    width: imageData.width,
    height: imageData.height,
    data: imageData.data,
  };
}
