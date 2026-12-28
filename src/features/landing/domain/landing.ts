import { clampProgress } from "@/lib/motion/tokens";

/**
 * Tautan "/" hanya aktif persis di beranda; rute lain aktif untuk
 * dirinya sendiri dan turunannya (mis. /learn dan /learn/abjad).
 */
export function isActiveNavHref(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Memetakan progres scroll 0..1 ke indeks langkah 0..stepCount-1.
 * Nilai di luar jangkauan atau tidak valid jatuh ke langkah pertama.
 */
export function resolveActiveStep(progress: number, stepCount: number): number {
  if (!Number.isFinite(progress) || stepCount <= 0) {
    return 0;
  }

  const clamped = clampProgress(progress);
  const index = Math.floor(clamped * stepCount);

  return Math.min(stepCount - 1, Math.max(0, index));
}

/**
 * Memetakan rentang [start, end] ke 0..1 dengan hasil terpotong.
 */
export function mapProgressRange(progress: number, start: number, end: number): number {
  if (!Number.isFinite(progress) || end <= start) {
    return 0;
  }

  return clampProgress((progress - start) / (end - start));
}
