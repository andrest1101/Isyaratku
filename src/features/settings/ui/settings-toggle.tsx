"use client";

import { cn } from "@/lib/utils";

export interface SettingsToggleProps {
  id: string;
  label: string;
  help?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

export function SettingsToggle({
  id,
  label,
  help,
  checked,
  disabled = false,
  onChange,
}: SettingsToggleProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="text-base font-medium text-fg">
          {label}
        </label>
        {help ? (
          <p id={`${id}-help`} className="mt-1 text-sm leading-relaxed text-fg-muted">
            {help}
          </p>
        ) : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={help ? `${id}-help` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-pill border-2 transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "border-ink bg-signal" : "border-border bg-surface-2",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block size-5 rounded-full border-2 border-ink bg-surface transition-transform",
            checked ? "translate-x-7" : "translate-x-1",
          )}
        />
      </button>
    </div>
  );
}
