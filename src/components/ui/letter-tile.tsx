import { cva, type VariantProps } from "class-variance-authority";
import { Check, Lock } from "lucide-react";

import { cn } from "@/lib/utils";

type LetterTileStatus = "default" | "learned" | "locked" | "active";
type LetterTileSize = "sm" | "md" | "lg";

const letterTileVariants = cva(
  "relative flex aspect-[3/4] w-full select-none flex-col rounded-card border-2 font-display font-extrabold leading-none text-fg shadow-card transition-transform duration-200 ease-expo",
  {
    variants: {
      status: {
        default: "border-border border-t-[6px] border-t-fg/25 bg-surface",
        learned: "border-success/60 border-t-[6px] border-t-success bg-surface",
        locked: "border-border border-t-[6px] border-t-border bg-surface opacity-60",
        active: "border-signal border-t-[6px] border-t-signal bg-surface",
      },
      size: {
        sm: "text-2xl",
        md: "text-5xl",
        lg: "text-7xl",
      },
      interactive: {
        true: "motion-safe:hover:[transform:perspective(700px)_rotateX(6deg)_rotateY(-4deg)_translateY(-2px)]",
        false: "",
      },
    },
    defaultVariants: {
      status: "default",
      size: "md",
      interactive: true,
    },
  },
);

interface LetterTileProps extends VariantProps<typeof letterTileVariants> {
  letter: string;
  status?: LetterTileStatus;
  size?: LetterTileSize;
  statusLabel?: string;
  ariaLabel?: string;
  className?: string;
}

export function LetterTile({
  letter,
  status = "default",
  size,
  statusLabel,
  ariaLabel,
  className,
}: LetterTileProps) {
  const accessibleLabel = ariaLabel ?? (statusLabel ? `${letter}, ${statusLabel}` : undefined);
  const isInteractive = status !== "locked";

  return (
    <div
      role={accessibleLabel ? "img" : undefined}
      aria-label={accessibleLabel}
      className={cn(letterTileVariants({ status, size, interactive: isInteractive }), className)}
    >
      <span className="relative flex h-4 w-full shrink-0 items-center justify-end px-1">
        {status === "learned" ? (
          <span aria-hidden="true" className="flex size-4 items-center justify-center text-success">
            <Check size={13} strokeWidth={2.5} />
          </span>
        ) : null}
        {status === "locked" ? (
          <span
            aria-hidden="true"
            className="flex size-4 items-center justify-center text-fg-muted"
          >
            <Lock size={12} strokeWidth={1.9} />
          </span>
        ) : null}
      </span>
      <span
        aria-hidden={accessibleLabel ? "true" : undefined}
        className="flex min-h-0 flex-1 items-center justify-center"
      >
        {letter}
      </span>
      {status === "active" ? (
        <span
          aria-hidden="true"
          className="absolute inset-x-4 bottom-2 h-1 rounded-pill bg-signal"
        />
      ) : null}
    </div>
  );
}

export { letterTileVariants, type LetterTileProps, type LetterTileSize, type LetterTileStatus };
