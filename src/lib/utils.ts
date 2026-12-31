import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["hero", "h2", "h3", "result", "label"],
      color: [
        "bg",
        "surface",
        "surface-2",
        "border",
        "border-strong",
        "fg",
        "fg-muted",
        "ink",
        "ink-deep",
        "ink-soft",
        "signal",
        "on-signal",
        "signal-text",
        "success",
        "danger",
        "link",
        "on-ink",
      ],
      radius: ["control", "card", "panel", "pill"],
      shadow: ["hard", "card", "lift"],
      spacing: ["gutter", "section", "section-lg"],
      ease: ["expo"],
    },
    classGroups: {
      "bg-image": ["bg-noise"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
