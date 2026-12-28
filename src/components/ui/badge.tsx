import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex min-h-7 items-center gap-1.5 rounded-pill border px-3 py-1 font-mono text-label font-medium uppercase",
  {
    variants: {
      tone: {
        neutral: "border-border bg-surface-2 text-fg [&_svg]:text-fg-muted",
        signal: "border-signal bg-signal text-on-signal",
        success: "border-success/50 bg-success/15 text-fg [&_svg]:text-success",
        danger: "border-danger/50 bg-danger/15 text-fg [&_svg]:text-danger",
        ink: "border-ink-soft bg-ink text-on-ink",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  },
);

type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;

interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  tone?: BadgeTone;
  icon?: LucideIcon;
}

export function Badge({ tone, icon: Icon, className, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props}>
      {Icon ? <Icon aria-hidden="true" size={14} strokeWidth={1.75} /> : null}
      {children}
    </span>
  );
}

export { badgeVariants, type BadgeTone };
