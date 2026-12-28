"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => undefined;
}

/**
 * Tahun dibaca di klien agar prerender statis tidak memanggil new Date().
 * Snapshot server null, lalu terisi setelah hidrasi tanpa hydration mismatch.
 */
export function CurrentYear() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => null,
  );

  return <span suppressHydrationWarning>{year ?? ""}</span>;
}
