"use client";

import { Check, Monitor, Moon, Sun, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type ThemeChoice = "light" | "dark" | "system";

export interface ThemeOption {
  value: ThemeChoice;
  label: string;
}

interface ThemeChoiceGroupProps {
  legend: string;
  help?: string;
  name: string;
  value: ThemeChoice;
  options: readonly ThemeOption[];
  disabled?: boolean;
  onChange: (value: ThemeChoice) => void;
}

const ICONS: Record<ThemeChoice, LucideIcon> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

const PREVIEW_THEME_CLASS: Record<ThemeChoice, string> = {
  light: "light",
  dark: "dark",
  system: "",
};

function MiniPreview({ mode }: { mode: ThemeChoice }) {
  return (
    <div className={cn("h-full w-full bg-bg p-2", PREVIEW_THEME_CLASS[mode])}>
      <div className="flex h-full flex-col gap-1.5 rounded-[0.4rem] border border-border bg-surface p-2">
        <div className="flex items-center justify-between gap-2">
          <span className="h-1.5 w-7 rounded-pill bg-fg/75" />
          <span className="size-2 rounded-pill bg-signal" />
        </div>
        <span className="h-1.5 w-4/5 rounded-pill bg-fg/55" />
        <span className="h-1.5 w-3/5 rounded-pill bg-fg-muted/60" />
        <div className="mt-auto flex gap-1">
          <span className="h-3.5 flex-1 rounded-[0.25rem] border border-border bg-surface-2" />
          <span className="h-3.5 flex-1 rounded-[0.25rem] border border-border bg-surface-2" />
        </div>
      </div>
    </div>
  );
}

function ThemePreview({ option }: { option: ThemeChoice }) {
  if (option === "system") {
    return (
      <div
        aria-hidden="true"
        className="grid h-20 grid-cols-2 overflow-hidden rounded-control border border-border"
      >
        <div className="light bg-bg p-1.5">
          <div className="flex h-full flex-col gap-1.5 rounded-[0.35rem] border border-border bg-surface p-1.5">
            <span className="h-1.5 w-6 rounded-pill bg-fg/70" />
            <span className="h-1.5 w-4/5 rounded-pill bg-fg/45" />
            <span className="mt-auto h-3 rounded-[0.25rem] bg-surface-2" />
          </div>
        </div>
        <div className="dark bg-bg p-1.5">
          <div className="flex h-full flex-col gap-1.5 rounded-[0.35rem] border border-border bg-surface p-1.5">
            <span className="h-1.5 w-6 rounded-pill bg-fg/75" />
            <span className="h-1.5 w-4/5 rounded-pill bg-fg/45" />
            <span className="mt-auto h-3 rounded-[0.25rem] bg-surface-2" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="h-20 overflow-hidden rounded-control border border-border">
      <MiniPreview mode={option} />
    </div>
  );
}

export function ThemeChoiceGroup({
  legend,
  help,
  name,
  value,
  options,
  disabled = false,
  onChange,
}: ThemeChoiceGroupProps) {
  return (
    <fieldset className="grid gap-2 border-0 p-0">
      <legend className="text-base font-medium text-fg">{legend}</legend>
      {help ? <p className="text-sm leading-relaxed text-fg-muted">{help}</p> : null}
      <div className="mt-1 grid gap-3 sm:grid-cols-3">
        {options.map((option) => {
          const id = `${name}-${option.value}`;
          const selected = option.value === value;
          const Icon = ICONS[option.value];

          return (
            <label
              key={option.value}
              htmlFor={id}
              className={cn(
                "group relative flex cursor-pointer flex-col gap-2.5 rounded-card border-2 p-2.5 text-sm font-semibold transition-[border-color,background-color,box-shadow,transform] duration-300 ease-expo focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-signal",
                selected
                  ? "border-signal bg-surface text-fg shadow-card"
                  : "border-border bg-surface-2/70 text-fg-muted hover:-translate-y-0.5 hover:border-border-strong hover:text-fg",
                disabled && "cursor-not-allowed opacity-60 hover:translate-y-0",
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
              <ThemePreview option={option.value} />
              <span className="flex items-center justify-between gap-2 px-0.5">
                <span className="inline-flex items-center gap-2">
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {option.label}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-pill border-2 transition-colors",
                    selected
                      ? "border-ink bg-signal text-on-signal"
                      : "border-border bg-surface text-transparent",
                  )}
                >
                  <Check className="size-3" strokeWidth={3} />
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
