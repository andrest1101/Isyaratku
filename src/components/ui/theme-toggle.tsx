"use client";

import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { commonContent } from "@/content/id/common";
import { applyThemeChange } from "@/lib/theme/theme-transition";

const themeOptions = ["system", "light", "dark"] as const;
type ThemeOption = (typeof themeOptions)[number];

const themeIcons: Record<ThemeOption, LucideIcon> = {
  system: Monitor,
  light: Sun,
  dark: Moon,
};

const themeLabels: Record<ThemeOption, string> = {
  system: commonContent.theme.system,
  light: commonContent.theme.light,
  dark: commonContent.theme.dark,
};

function subscribeToMount() {
  return () => undefined;
}

function normalizeTheme(theme: string | undefined): ThemeOption {
  return theme === "light" || theme === "dark" ? theme : "system";
}

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    () => true,
    () => false,
  );

  if (!mounted) {
    return (
      <button
        type="button"
        disabled
        aria-label={commonContent.theme.label}
        className={
          compact
            ? "inline-flex size-12 items-center justify-center rounded-pill border border-border-strong bg-surface text-fg opacity-70"
            : "inline-flex min-h-12 items-center gap-2 rounded-pill border border-border-strong bg-surface px-4 text-sm font-medium text-fg opacity-70"
        }
      >
        <Monitor aria-hidden="true" size={18} strokeWidth={1.75} />
        {compact ? null : <span>{commonContent.theme.label}</span>}
      </button>
    );
  }

  const currentTheme = normalizeTheme(theme);
  const nextTheme =
    themeOptions[(themeOptions.indexOf(currentTheme) + 1) % themeOptions.length] ?? "system";
  const CurrentIcon = themeIcons[currentTheme];
  const currentLabel = themeLabels[currentTheme];

  return (
    <button
      type="button"
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        applyThemeChange(setTheme, nextTheme, {
          x: event.clientX || rect.left + rect.width / 2,
          y: event.clientY || rect.top + rect.height / 2,
        });
      }}
      aria-label={`${commonContent.theme.label}: ${currentLabel}. ${commonContent.theme.changeHint}`}
      className={
        compact
          ? "inline-flex size-12 cursor-pointer items-center justify-center rounded-pill border border-border-strong bg-surface text-fg transition-colors hover:border-signal hover:bg-surface-2"
          : "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-pill border border-border-strong bg-surface px-4 text-sm font-medium text-fg transition-colors hover:border-signal hover:bg-surface-2"
      }
    >
      <CurrentIcon aria-hidden="true" size={18} strokeWidth={1.75} />
      {compact ? null : <span>{currentLabel}</span>}
    </button>
  );
}
