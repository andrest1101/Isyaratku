"use client";

import { useEffect } from "react";

const SW_CACHE_PREFIX = "isyaratku-";

/**
 * Mengelola service worker:
 * - Pada build produksi, daftarkan `/sw.js` (PWA/offline).
 * - Pada mode pengembangan, batalkan pendaftaran SW lama dan bersihkan cache
 *   aplikasi. SW produksi yang pernah terdaftar di origin yang sama memakai
 *   strategi cache-first untuk `/_next/static`, sehingga tanpa pembersihan ini
 *   browser dapat terus menjalankan chunk lama saat `pnpm dev`.
 * Kegagalan apa pun diabaikan agar tidak mengganggu UI.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    if (process.env.NODE_ENV !== "production") {
      let cancelled = false;

      const cleanup = async (): Promise<void> => {
        try {
          const registrations = await navigator.serviceWorker.getRegistrations();
          if (cancelled) {
            return;
          }
          await Promise.all(registrations.map((registration) => registration.unregister()));

          if (typeof caches !== "undefined") {
            const keys = await caches.keys();
            await Promise.all(
              keys
                .filter((key) => key.startsWith(SW_CACHE_PREFIX))
                .map((key) => caches.delete(key)),
            );
          }
        } catch {
          // Pembersihan best-effort; mode dev tetap berjalan tanpa ini.
        }
      };

      void cleanup();

      return () => {
        cancelled = true;
      };
    }

    const register = (): void => {
      void navigator.serviceWorker.register("/sw.js").catch(() => {
        // PWA opsional; aplikasi tetap berjalan tanpa service worker.
      });
    };

    if (document.readyState === "complete") {
      register();
      return;
    }

    window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
