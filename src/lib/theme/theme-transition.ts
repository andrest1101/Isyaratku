import { flushSync } from "react-dom";

import { resolveReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";

type ThemeSetter = (theme: string) => void;
type ResolvedTheme = "light" | "dark";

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

const FALLBACK_TRANSITION_MS = 520;
const REVEAL_DURATION_MS = 650;
const REVEAL_FADE_MS = 260;
const REVEAL_EASING = "cubic-bezier(0.16, 1, 0.3, 1)";

let fallbackTimer: number | undefined;
let activeOverlay: HTMLDivElement | null = null;

function shouldReduceMotion(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return true;
  }

  return resolveReducedMotion();
}

function resolveResolvedTheme(theme: string): ResolvedTheme {
  if (theme === "dark" || theme === "light") {
    return theme;
  }

  return typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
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

function revealRadius(point: ThemeOrigin): number {
  const maxX = Math.max(point.x, window.innerWidth - point.x);
  const maxY = Math.max(point.y, window.innerHeight - point.y);
  return Math.hypot(maxX, maxY);
}

function clearFallbackTimer(): void {
  if (fallbackTimer !== undefined && typeof window !== "undefined") {
    window.clearTimeout(fallbackTimer);
    fallbackTimer = undefined;
  }
}

function removeActiveOverlay(): void {
  if (activeOverlay) {
    activeOverlay.remove();
    activeOverlay = null;
  }
}

function playFallbackReveal(resolvedTheme: ResolvedTheme, point: ThemeOrigin): void {
  if (typeof document === "undefined" || typeof document.body === "undefined") {
    return;
  }

  removeActiveOverlay();

  const overlay = document.createElement("div");
  overlay.className = "theme-reveal-overlay";
  overlay.dataset.theme = resolvedTheme;
  overlay.style.setProperty("--theme-origin-x", `${point.x}px`);
  overlay.style.setProperty("--theme-origin-y", `${point.y}px`);
  overlay.style.transformOrigin = `${point.x}px ${point.y}px`;
  overlay.setAttribute("aria-hidden", "true");
  document.body.appendChild(overlay);
  activeOverlay = overlay;

  if (typeof overlay.animate !== "function") {
    overlay.remove();
    activeOverlay = null;
    return;
  }

  try {
    const reveal = overlay.animate(
      [
        { opacity: 0, transform: "scale(0.55)" },
        { opacity: 1, transform: "scale(1.02)", offset: 0.42 },
        { opacity: 0, transform: "scale(1.14)" },
      ],
      {
        duration: REVEAL_DURATION_MS + REVEAL_FADE_MS,
        easing: REVEAL_EASING,
        fill: "both",
      },
    );

    void reveal.finished
      .catch(() => undefined)
      .then(() => {
        if (activeOverlay === overlay) {
          overlay.remove();
          activeOverlay = null;
        }
      });
  } catch {
    overlay.remove();
    activeOverlay = null;
  }
}

/**
 * Mengganti tema dengan transisi hidup: circular reveal View Transitions
 * (dengan lapisan lama yang sedikit mengecil) bila browser mendukung, atau
 * ripple overlay + transisi warna CSS sebagai fallback. Preferensi kurangi
 * gerak dan data-reduce-motion selalu melewati animasi.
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
  const radius = revealRadius(point);

  if (typeof viewDocument.startViewTransition === "function") {
    try {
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

          root.animate(
            {
              clipPath: [
                `circle(0px at ${point.x}px ${point.y}px)`,
                `circle(${radius}px at ${point.x}px ${point.y}px)`,
              ],
            },
            {
              duration: REVEAL_DURATION_MS,
              easing: REVEAL_EASING,
              pseudoElement: "::view-transition-new(root)",
            } as KeyframeAnimationOptions,
          );

          root.animate(
            {
              opacity: [1, 0.5],
              transform: ["scale(1)", "scale(1.025)"],
            },
            {
              duration: REVEAL_DURATION_MS,
              easing: REVEAL_EASING,
              fill: "both",
              pseudoElement: "::view-transition-old(root)",
            } as KeyframeAnimationOptions,
          );
        })
        .catch(() => undefined);

      void transition.finished.catch(() => undefined);
      return;
    } catch {
      // Jatuh ke fallback di bawah bila View Transitions gagal dimulai.
    }
  }

  clearFallbackTimer();
  root.classList.add("theme-transition");
  // Paksa browser menghitung gaya lama sebelum kelas tema berganti agar
  // transisi warna benar-benar berjalan pada fallback.
  void root.offsetWidth;
  setTheme(nextTheme);
  playFallbackReveal(resolveResolvedTheme(nextTheme), point);
  fallbackTimer = window.setTimeout(() => {
    root.classList.remove("theme-transition");
    fallbackTimer = undefined;
  }, FALLBACK_TRANSITION_MS);
}
