"use client";

import { Check, type LucideIcon } from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

interface ChipProps extends Omit<ComponentPropsWithoutRef<"button">, "type"> {
  selected?: boolean;
  icon?: LucideIcon;
}

export function Chip({ selected = false, icon: Icon, className, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-pill border-2 px-4 text-sm font-medium text-fg disabled:pointer-events-none disabled:opacity-50",
        selected
          ? "border-signal bg-surface shadow-[inset_0_0_0_1px_var(--signal)]"
          : "border-border-strong bg-surface-2 text-fg-muted hover:border-fg-muted hover:text-fg",
        className,
      )}
      {...props}
    >
      {Icon ? <Icon aria-hidden="true" size={18} strokeWidth={1.75} /> : null}
      {children}
      {selected ? <Check aria-hidden="true" size={16} strokeWidth={2} /> : null}
    </button>
  );
}
