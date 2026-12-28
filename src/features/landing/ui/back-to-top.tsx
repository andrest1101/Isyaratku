"use client";

import { ArrowUp } from "lucide-react";

import { scrollToTop } from "@/features/landing/ui/smooth-scroll";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";

interface BackToTopProps {
  label: string;
}

export function BackToTop({ label }: BackToTopProps) {
  const reduced = usePrefersReducedMotion();

  return (
    <button
      type="button"
      onClick={() => scrollToTop(reduced ? "auto" : "smooth")}
      className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-pill border border-border bg-surface px-4 text-sm font-medium text-fg hover:border-signal hover:bg-surface-2"
    >
      <ArrowUp aria-hidden="true" size={18} strokeWidth={2} />
      {label}
    </button>
  );
}
