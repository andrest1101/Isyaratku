"use client";

import { cn } from "@/lib/utils";

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
}

export interface SettingsChoiceGroupProps<T extends string> {
  legend: string;
  help?: string;
  name: string;
  value: T;
  options: readonly ChoiceOption<T>[];
  disabled?: boolean;
  onChange: (value: T) => void;
}

export function SettingsChoiceGroup<T extends string>({
  legend,
  help,
  name,
  value,
  options,
  disabled = false,
  onChange,
}: SettingsChoiceGroupProps<T>) {
  return (
    <fieldset className="grid gap-2 border-0 p-0">
      <legend className="text-base font-medium text-fg">{legend}</legend>
      {help ? <p className="text-sm leading-relaxed text-fg-muted">{help}</p> : null}
      <div className="mt-1 flex flex-wrap gap-2">
        {options.map((option) => {
          const id = `${name}-${option.value}`;
          const selected = option.value === value;
          return (
            <label
              key={option.value}
              htmlFor={id}
              className={cn(
                "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-control border-2 px-4 text-sm font-semibold transition-colors focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-signal",
                selected
                  ? "border-ink bg-ink text-on-ink"
                  : "border-border bg-surface-2 text-fg hover:border-signal",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              <input
                id={id}
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                disabled={disabled}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
