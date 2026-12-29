import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";

import type { HandObservation } from "@/features/translator/domain/extract-features";

/**
 * Mengubah hasil `HandLandmarker` menjadi observasi tangan yang aman untuk
 * ekstraksi fitur. Mengembalikan `null` bila hasil ambigu/tidak lengkap.
 */
export function toHandObservations(result: HandLandmarkerResult): HandObservation[] | null {
  if (result.landmarks.length > 2 || result.handedness.length !== result.landmarks.length) {
    return null;
  }

  const observations: HandObservation[] = [];
  for (let index = 0; index < result.landmarks.length; index += 1) {
    const category = result.handedness[index]?.[0];
    const landmarks = result.landmarks[index];
    if (
      !category ||
      !landmarks ||
      (category.categoryName !== "Left" && category.categoryName !== "Right")
    ) {
      return null;
    }
    observations.push({
      handedness: category.categoryName,
      score: category.score,
      landmarks: landmarks.map(({ x, y, z }) => ({ x, y, z })),
    });
  }
  return observations;
}
