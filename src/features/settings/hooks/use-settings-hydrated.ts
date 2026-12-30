"use client";

import { useEffect, useSyncExternalStore } from "react";

import { useSettingsStore } from "@/features/settings/data/settings-store";

/**
 * Rehidrasi store pengaturan setelah mount agar render server dan klien
 * tidak berbeda. Mengembalikan false sampai data lokal selesai dibaca.
 */
export function useSettingsHydrated(): boolean {
  useEffect(() => {
    if (!useSettingsStore.persist.hasHydrated()) {
      void useSettingsStore.persist.rehydrate();
    }
  }, []);

  return useSyncExternalStore(
    (onChange) => useSettingsStore.persist.onFinishHydration(() => onChange()),
    () => useSettingsStore.persist.hasHydrated(),
    () => false,
  );
}
