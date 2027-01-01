"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia(QUERY);
  mediaQuery.addEventListener("change", onStoreChange);

  const root = document.documentElement;
  const observer = new MutationObserver(onStoreChange);
  observer.observe(root, { attributes: true, attributeFilter: ["data-reduce-motion"] });

  return () => {
    mediaQuery.removeEventListener("change", onStoreChange);
    observer.disconnect();
  };
}

/**
 * Menentukan apakah gerak harus dimatikan. Preferensi aplikasi
 * ("Kurangi animasi" di Pengaturan) menentukan bila atribut
 * `data-reduce-motion` sudah dipasang; sebelum itu, fallback ke
 * prefers-reduced-motion dari sistem.
 */
export function resolveReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  const attr = document.documentElement.dataset.reduceMotion;
  if (attr !== undefined) {
    return attr === "true";
  }

  try {
    return typeof window.matchMedia === "function" && window.matchMedia(QUERY).matches;
  } catch {
    return false;
  }
}

function getSnapshot() {
  return resolveReducedMotion();
}

function getServerSnapshot() {
  return false;
}

/**
 * Snapshot server selalu false agar HTML server dan klien pertama sama,
 * lalu berubah setelah hidrasi bila pengguna memilih reduce motion lewat
 * preferensi sistem maupun pengaturan aplikasi (`data-reduce-motion`).
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
