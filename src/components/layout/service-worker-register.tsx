"use client";

import { useEffect } from "react";

/**
 * Mendaftarkan service worker hanya di build produksi agar cache tidak
 * mengganggu pengembangan. Kegagalan registrasi diabaikan tanpa mengganggu UI.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      return;
    }
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      return;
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
