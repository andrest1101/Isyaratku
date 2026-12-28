"use client";

import type { ReactNode } from "react";

import { ToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * Provider Radix untuk halaman fitur (Toast + Tooltip). Tidak dipasang di
 * root layout agar halaman landing tidak memuat kode Radix Toast/Tooltip.
 */
export function FeatureProviders({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      <ToastProvider>{children}</ToastProvider>
    </TooltipProvider>
  );
}
