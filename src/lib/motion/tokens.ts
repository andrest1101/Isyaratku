export const motionEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const motionTokens = {
  duration: {
    fast: 0.18,
    normal: 0.55,
    slow: 1,
  },
  ease: motionEase,
  spring: {
    smooth: { stiffness: 120, damping: 18, mass: 0.8 },
    lively: { stiffness: 300, damping: 20, mass: 1 },
  },
  stagger: 0.06,
} as const;

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(1, Math.max(0, value));
}
