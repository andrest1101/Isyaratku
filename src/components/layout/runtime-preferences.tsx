"use client";

import { useEffect } from "react";

import { useSettingsStore } from "@/features/settings/data/settings-store";

/**
 * Menerapkan preferensi tampilan (kurangi animasi, ukuran teks hasil) ke
 * elemen `<html>` dan melakukan rehidrasi pengaturan setelah mount.
 */
export function RuntimePreferences() {
  const reduceMotion = useSettingsStore((state) => state.settings.reduceMotion);
  const textSize = useSettingsStore((state) => state.settings.textSize);

  useEffect(() => {
    if (!useSettingsStore.persist.hasHydrated()) {
      void useSettingsStore.persist.rehydrate();
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    // Selalu pasang atribut agar keputusan aplikasi ("Kurangi animasi")
    // menentukan gerak, juga ketika bernilai false.
    root.dataset.reduceMotion = reduceMotion ? "true" : "false";
  }, [reduceMotion]);

  useEffect(() => {
    const root = document.documentElement;
    if (textSize === "normal") {
      delete root.dataset.textSize;
    } else {
      root.dataset.textSize = textSize;
    }
  }, [textSize]);

  return null;
}
