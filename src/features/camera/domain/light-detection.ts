/**
 * Deteksi cahaya kurang berdasarkan luminans rata-rata dari frame.
 * Nilai ambang berasal dari `translatorConfig.lowLightLuminance`
 * (PRD Lampiran A: 0.18, di bawah ini tampilkan saran cahaya).
 */
export const LOW_LIGHT_LUMINANCE_THRESHOLD = translatorConfig.lowLightLuminance;

export interface LuminanceSource {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

function isValidSource(source: LuminanceSource): boolean {
  if (source.data.length === 0 || source.width <= 0 || source.height <= 0) {
    return false;
  }

  return source.data.length >= source.width * source.height * 4;
}

/**
 * Menghitung rata-rata luminans (0..1) dari satu frame.
 * Luminansi per piksel = 0.2126 R + 0.7152 G + 0.0722 B.
 */
export function averageLuminance(source: LuminanceSource): number {
  if (!isValidSource(source)) {
    return 0;
  }

  const pixelCount = source.width * source.height;
  let total = 0;

  for (let index = 0; index < pixelCount; index += 1) {
    const offset = index * 4;

    const red = source.data[offset] ?? 0;
    const green = source.data[offset + 1] ?? 0;
    const blue = source.data[offset + 2] ?? 0;

    total += 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }

  return total / (pixelCount * 255);
}

export function isLowLight(
  luminance: number,
  threshold: number = LOW_LIGHT_LUMINANCE_THRESHOLD,
): boolean {
  return luminance < threshold;
}
import { translatorConfig } from "@/config/translator.config";
