"use client";

import { useCallback, useEffect, useState } from "react";

interface UseStepAutoplayOptions {
  stepCount: number;
  intervalMs: number;
  playing: boolean;
}

interface UseStepAutoplayResult {
  activeStep: number;
  selectStep: (index: number) => void;
}

function clampStep(index: number, stepCount: number): number {
  if (!Number.isFinite(index) || stepCount <= 0) {
    return 0;
  }

  return Math.min(stepCount - 1, Math.max(0, Math.trunc(index)));
}

/**
 * Mengatur langkah aktif untuk konten yang berputar otomatis. Timer hanya
 * berjalan saat `playing` true dan selalu dimulai ulang setelah langkah
 * berganti atau dipilih manual.
 */
export function useStepAutoplay({
  stepCount,
  intervalMs,
  playing,
}: UseStepAutoplayOptions): UseStepAutoplayResult {
  const [activeStep, setActiveStep] = useState(0);
  const [selectionNonce, setSelectionNonce] = useState(0);

  const selectStep = useCallback(
    (index: number) => {
      setActiveStep(clampStep(index, stepCount));
      setSelectionNonce((nonce) => nonce + 1);
    },
    [stepCount],
  );

  useEffect(() => {
    if (!playing || stepCount <= 1 || intervalMs <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setActiveStep((current) => (current + 1) % stepCount);
    }, intervalMs);

    return () => window.clearTimeout(timer);
  }, [activeStep, intervalMs, playing, selectionNonce, stepCount]);

  return { activeStep, selectStep };
}
