"use client";

import { WifiOff } from "lucide-react";
import { motion } from "motion/react";
import { useSyncExternalStore } from "react";

import { commonContent } from "@/content/id/common";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";

function subscribeOnline(callback: () => void): () => void {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot(): boolean {
  return navigator.onLine;
}

function getServerOnlineSnapshot(): boolean {
  return true;
}

/**
 * Indikator offline yang jujur: hanya menyatakan "sebagian fitur tetap bisa
 * dipakai", tanpa menjanjikan seluruh aplikasi berjalan offline.
 */
export function OfflineIndicator() {
  const online = useSyncExternalStore(subscribeOnline, getOnlineSnapshot, getServerOnlineSnapshot);
  const reducedMotion = usePrefersReducedMotion();

  if (online) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      <motion.p
        role="status"
        aria-live="polite"
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.28, ease: motionTokens.ease }}
        className="pointer-events-auto flex max-w-md items-start gap-2 rounded-card border-2 border-ink bg-signal px-4 py-3 text-sm font-semibold text-on-signal shadow-hard"
      >
        <WifiOff aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
        <span>{commonContent.offline}</span>
      </motion.p>
    </div>
  );
}
