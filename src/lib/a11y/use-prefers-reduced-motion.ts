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

function getSnapshot() {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.matchMedia(QUERY).matches || document.documentElement.dataset.reduceMotion === "true"
  );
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
