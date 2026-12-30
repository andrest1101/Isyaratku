/**
 * Umpan balik multisensori untuk Learn Mode. Semua fungsi aman dipanggil di
 * browser maupun test (jsdom): kegagalan API tidak pernah melempar error.
 */

export function isReducedMotionActive(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  if (document.documentElement.dataset.reduceMotion === "true") {
    return true;
  }
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function vibrate(pattern: number | number[]): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Getaran opsional; abaikan bila perangkat menolak.
  }
}

export function playSuccessTone(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    const AudioContextClass =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(880, context.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.24);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.25);
    oscillator.addEventListener("ended", () => {
      void context.close().catch(() => {});
    });
  } catch {
    // Suara opsional; abaikan bila audio tidak diizinkan.
  }
}

function readCssColor(variable: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  const value = window.getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value.length > 0 ? value : null;
}

export async function fireConfetti(): Promise<void> {
  if (typeof window === "undefined" || isReducedMotionActive()) {
    return;
  }
  try {
    const confettiModule = await import("canvas-confetti");
    const signal = readCssColor("--signal");
    const onInk = readCssColor("--on-ink");
    confettiModule.default({
      particleCount: 72,
      spread: 58,
      startVelocity: 34,
      ticks: 140,
      origin: { y: 0.62 },
      colors: signal ? (onInk ? [signal, onInk] : [signal]) : undefined,
      disableForReducedMotion: true,
    });
  } catch {
    // Konfeti hias; abaikan bila modul atau canvas tidak tersedia.
  }
}

export interface SuccessFeedbackOptions {
  sound: boolean;
  confetti?: boolean;
}

export function triggerSuccessFeedback({ sound, confetti = true }: SuccessFeedbackOptions): void {
  vibrate(18);
  if (sound) {
    playSuccessTone();
  }
  if (confetti) {
    void fireConfetti();
  }
}
