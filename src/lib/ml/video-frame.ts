import type { LuminanceSource } from "@/features/camera/domain/light-detection";

/**
 * Mengambil satu frame video ke dalam `ImageData` untuk dihitung
 * luminansnya. Dipakai hanya untuk deteksi cahaya; frame tidak disimpan.
 */
export async function captureVideoFrame(video: HTMLVideoElement): Promise<LuminanceSource> {
  if (!video.videoWidth || !video.videoHeight) {
    throw new Error("Frame video belum tersedia.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Kanvas 2d tidak tersedia untuk deteksi cahaya.");
  }

  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);

  return {
    width: imageData.width,
    height: imageData.height,
    data: imageData.data,
  };
}
