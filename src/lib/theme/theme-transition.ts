import { flushSync } from "react-dom";

type ThemeSetter = (theme: string) => void;

export interface ThemeOrigin {
  x: number;
  y: number;
}

interface ViewTransitionHandle {
  ready: Promise<void>;
  finished: Promise<void>;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => ViewTransitionHandle;
};

const FALLBACK_TRANSITION_MS = 420;
const REVEAL_DURATION_MS = 540;

let fallbackTimer: number | undefined;

function shouldReduceMotion(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return true;
  }

  const prefersReduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return prefersReduced || document.documentElement.dataset.reduceMotion === "true";
}

function resolveOrigin(origin?: ThemeOrigin): ThemeOrigin {
  if (
    origin &&
    Number.isFinite(origin.x) &&
    Number.isFinite(origin.y) &&
    (origin.x !== 0 || origin.y !== 0)
  ) {
    return origin;
  }

  return {
    x: typeof window === "undefined" ? 0 : window.innerWidth / 2,
    y: typeof window === "undefined" ? 0 : window.innerHeight / 2,
  };
}

function clearFallbackTimer(): void {
  if (fallbackTimer !== undefined && typeof window !== "undefined") {
    window.clearTimeout(fallbackTimer);
    fallbackTimer = undefined;
  }
}

/**
 * Mengganti tema dengan transisi halus: circular reveal lewat View Transitions
 * bila browser mendukung, atau transisi warna CSS sebagai fallback. Preferensi
 * kurangi gerak dan data-reduce-motion selalu melewati animasi.
 */
export function applyThemeChange(
  setTheme: ThemeSetter,
  nextTheme: string,
  origin?: ThemeOrigin,
): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    setTheme(nextTheme);
    return;
  }

  if (shouldReduceMotion()) {
    setTheme(nextTheme);
    return;
  }

  const root = document.documentElement;
  const viewDocument = document as ViewTransitionDocument;
  const point = resolveOrigin(origin);

  if (typeof viewDocument.startViewTransition === "function") {
    const transition = viewDocument.startViewTransition(() => {
      // flushSync memastikan efek next-themes sudah mengganti kelas tema di
      // DOM sebelum snapshot tema baru diambil, tanpa menunggu frame (yang
      // justru ditahan browser selama transisi).
      flushSync(() => setTheme(nextTheme));
    });

    void transition.ready
      .then(() => {
        if (typeof root.animate !== "function") {
          return;
        }

        const maxX = Math.max(point.x, window.innerWidth - point.x);
        const maxY = Math.max(point.y, window.innerHeight - point.y);
        const radius = Math.hypot(maxX, maxY);

        root.animate(
          {
            clipPath: [
              `circle(0px at ${point.x}px ${point.y}px)`,
              `circle(${radius}px at ${point.x}px ${point.y}px)`,
            ],
          },
          {
            duration: REVEAL_DURATION_MS,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          } as KeyframeAnimationOptions,
        );
      })
      .catch(() => undefined);

    return;
  }

  clearFallbackTimer();
  root.classList.add("theme-transition");
  // Paksa browser menghitung gaya lama sebelum kelas tema berganti agar
  // transisi warna benar-benar berjalan pada fallback non-View-Transitions.
  void root.offsetWidth;
  setTheme(nextTheme);
  fallbackTimer = window.setTimeout(() => {
    root.classList.remove("theme-transition");
    fallbackTimer = undefined;
  }, FALLBACK_TRANSITION_MS);
}
