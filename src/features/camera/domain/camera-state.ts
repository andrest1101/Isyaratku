/**
 * State kamera sesuai `CONTENT.md` §D.3. Satu teks per state, masing-masing
 * berasal dari konten yang didefinisikan di `src/content/id/camera.ts`.
 */
export type CameraState =
  | "izin-belum"
  | "memuat-model"
  | "siap"
  | "tidak-ada-tangan"
  | "cahaya-kurang"
  | "ditolak"
  | "tidak-ada-kamera"
  | "dipakai-lain"
  | "tidak-aman"
  | "error";

export const initialCameraState: CameraState = "izin-belum";

export function cameraStateFromEnvironment(isSecureContext: boolean): CameraState {
  return isSecureContext ? "izin-belum" : "tidak-aman";
}

export function cameraStateFromError(error: unknown): CameraState {
  if (!(error instanceof DOMException)) {
    return "error";
  }

  switch (error.name) {
    case "NotAllowedError":
    case "SecurityError":
      return "ditolak";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "tidak-ada-kamera";
    case "NotReadableError":
    case "TrackStartError":
      return "dipakai-lain";
    default:
      return "error";
  }
}
