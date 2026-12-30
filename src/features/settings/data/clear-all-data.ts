"use client";

import {
  EMERGENCY_STORAGE_KEY,
  useEmergencyStore,
} from "@/features/emergency/data/emergency-store";
import { LEARN_STORAGE_KEY, useLearnStore } from "@/features/learn/data/learn-store";
import {
  SETTINGS_STORAGE_KEY,
  defaultSettings,
  useSettingsStore,
} from "@/features/settings/data/settings-store";
import { safeLocalStorage } from "@/lib/storage/safe-storage";

const THEME_STORAGE_KEY = "theme";

/**
 * Menghapus seluruh data lokal IsyaratKu: progres belajar, pengaturan,
 * frasa darurat buatan, dan preferensi tema. Tidak menyentuh data lain.
 */
export function clearAllLocalData(): void {
  useLearnStore.getState().resetProgress();
  useEmergencyStore.getState().resetPhrases();
  useSettingsStore.setState({ settings: { ...defaultSettings } });

  for (const key of [
    LEARN_STORAGE_KEY,
    EMERGENCY_STORAGE_KEY,
    SETTINGS_STORAGE_KEY,
    THEME_STORAGE_KEY,
  ]) {
    safeLocalStorage.removeItem(key);
  }
}
