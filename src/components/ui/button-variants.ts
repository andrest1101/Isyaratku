import { cva, type VariantProps } from "class-variance-authority";

export const buttonVariants = cva(
  "relative inline-flex cursor-pointer select-none items-center justify-center gap-2 rounded-control border-2 font-sans font-semibold leading-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "border-ink bg-signal text-on-signal shadow-hard active:translate-x-1 active:translate-y-1 active:shadow-none",
        secondary:
          "border-border-strong bg-transparent text-fg transition-colors hover:border-signal hover:bg-surface-2 active:translate-y-0.5",
        ghost: "border-transparent bg-transparent text-fg hover:bg-surface-2 active:opacity-80",
      },
      size: {
        sm: "min-h-12 px-4 text-sm",
        md: "min-h-12 px-6 text-base",
        lg: "min-h-14 px-8 text-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;
