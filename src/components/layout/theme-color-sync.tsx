"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

import { pwaConfig } from "@/config/pwa.config";

/**
 * Mengembalikan warna `theme-color` untuk tema yang sudah teresolusi.
 * `null` berarti biarkan meta berbasis media query menentukan sendiri.
 */
export function resolveThemeColor(resolvedTheme: string | undefined): string | null {
  if (resolvedTheme === "dark") {
    return pwaConfig.themeColor.dark;
  }

  if (resolvedTheme === "light") {
    return pwaConfig.themeColor.light;
  }

  return null;
}

export function applyThemeColor(color: string): void {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.content = color;
  });
}

/**
 * Menyelaraskan bilah browser/OS dengan tema aktif, termasuk saat pengguna
 * memilih tema yang berbeda dari preferensi sistem.
 */
export function ThemeColorSync() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const color = resolveThemeColor(resolvedTheme);
    if (color) {
      applyThemeColor(color);
    }
  }, [resolvedTheme]);

  return null;
}
