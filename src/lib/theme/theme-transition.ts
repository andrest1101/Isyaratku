type ThemeSetter = (theme: string) => void;

interface ThemeOrigin {
  x: number;
  y: number;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => { ready: Promise<void> };
};

const FALLBACK_TRANSITION_MS = 360;

function shouldReduceMotion(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return true;
  }

  const prefersReduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return prefersReduced || document.documentElement.dataset.reduceMotion === "true";
}

/**
 * Mengganti tema dengan transisi halus: circular reveal lewat View Transitions
 * bila browser mendukung, atau transisi warna CSS sebagai fallback. Preferensi
 * kurangi gerak selalu melewati animasi.
 */
export function applyThemeChange(
  setTheme: ThemeSetter,
  nextTheme: string,
  origin?: ThemeOrigin,
): void {
  if (shouldReduceMotion()) {
    setTheme(nextTheme);
    return;
  }

  const root = document.documentElement;
  const viewDocument = document as ViewTransitionDocument;

  if (typeof viewDocument.startViewTransition === "function") {
    const transition = viewDocument.startViewTransition(() => {
      setTheme(nextTheme);
      return new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => resolve());
        });
      });
    });

    if (origin && typeof root.animate === "function") {
      void transition.ready
        .then(() => {
          const maxX = Math.max(origin.x, window.innerWidth - origin.x);
          const maxY = Math.max(origin.y, window.innerHeight - origin.y);
          const radius = Math.hypot(maxX, maxY);

          root.animate(
            {
              clipPath: [
                `circle(0px at ${origin.x}px ${origin.y}px)`,
                `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
              ],
            },
            {
              duration: 460,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            } as KeyframeAnimationOptions,
          );
        })
        .catch(() => undefined);
    }

    return;
  }

  root.classList.add("theme-transition");
  setTheme(nextTheme);
  window.setTimeout(() => root.classList.remove("theme-transition"), FALLBACK_TRANSITION_MS);
}
