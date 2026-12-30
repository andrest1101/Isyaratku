"use client";

import { useEffect, useSyncExternalStore } from "react";

import { useLearnStore } from "@/features/learn/data/learn-store";

/**
 * Rehidrasi store Learn setelah mount agar render server dan klien tidak
 * berbeda. Mengembalikan false sampai data lokal selesai dibaca.
 */
export function useLearnHydrated(): boolean {
  useEffect(() => {
    if (!useLearnStore.persist.hasHydrated()) {
      void useLearnStore.persist.rehydrate();
    }
  }, []);

  return useSyncExternalStore(
    (onChange) => useLearnStore.persist.onFinishHydration(() => onChange()),
    () => useLearnStore.persist.hasHydrated(),
    () => false,
  );
}
