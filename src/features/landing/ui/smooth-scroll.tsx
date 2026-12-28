"use client";

import type Lenis from "lenis";
import { useEffect, type ReactNode } from "react";

import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";

let activeLenis: Lenis | null = null;

/**
 * Kembali ke atas memakai Lenis bila aktif; bila tidak (reduced motion),
 * pakai scroll bawaan browser.
 */
export function scrollToTop(behavior: "smooth" | "auto" = "smooth"): void {
  if (activeLenis) {
    activeLenis.scrollTo(0, { duration: 0.9 });
    return;
  }

  window.scrollTo({ top: 0, behavior });
}

/**
 * Scroll halus hanya untuk halaman marketing. Dimuat dinamis agar Lenis
 * tidak masuk bundel awal, dan tidak pernah aktif saat reduced motion.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    let cancelled = false;
    let lenis: Lenis | null = null;
    let frameId = 0;

    void import("lenis")
      .then(({ default: LenisClass }) => {
        if (cancelled) {
          return;
        }

        lenis = new LenisClass({
          lerp: 0.1,
          smoothWheel: true,
          anchors: true,
          autoRaf: false,
        });
        activeLenis = lenis;

        const raf = (time: number) => {
          lenis?.raf(time);
          frameId = window.requestAnimationFrame(raf);
        };
        frameId = window.requestAnimationFrame(raf);
      })
      .catch(() => {
        // Scroll bawaan browser tetap berfungsi bila Lenis gagal dimuat.
      });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      lenis?.destroy();
    };
  }, [reducedMotion]);

  return <>{children}</>;
}
