"use client";

import { useEffect, useSyncExternalStore } from "react";

import { useEmergencyStore } from "@/features/emergency/data/emergency-store";

/** Rehidrasi frasa darurat buatan pengguna setelah mount. */
export function useEmergencyHydrated(): boolean {
  useEffect(() => {
    if (!useEmergencyStore.persist.hasHydrated()) {
      void useEmergencyStore.persist.rehydrate();
    }
  }, []);

  return useSyncExternalStore(
    (onChange) => useEmergencyStore.persist.onFinishHydration(() => onChange()),
    () => useEmergencyStore.persist.hasHydrated(),
    () => false,
  );
}
