"use client";

import { motion, useSpring } from "motion/react";
import {
  forwardRef,
  useRef,
  type ComponentPropsWithoutRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import {
  buttonVariants,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/ui/button-variants";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

interface ButtonProps extends Omit<ComponentPropsWithoutRef<typeof motion.button>, "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  magnetic?: boolean;
  children?: ReactNode;
}

const MAX_MAGNET_OFFSET = 8;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant = "primary",
    size = "md",
    magnetic = true,
    children,
    onPointerMove,
    onPointerLeave,
    disabled,
    ...props
  },
  ref,
) {
  const reducedMotion = usePrefersReducedMotion();
  const pointerRef = useRef({ x: 0, y: 0 });
  const x = useSpring(0, motionTokens.spring.lively);
  const y = useSpring(0, motionTokens.spring.lively);
  const isMagnetic = variant === "primary" && magnetic && !reducedMotion && !disabled;
  const shouldUseMotionStyle = variant === "primary" && magnetic;

  function handlePointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    onPointerMove?.(event);

    if (!isMagnetic || event.pointerType !== "mouse") {
      return;
    }

    if (typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const relativeX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relativeY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

    pointerRef.current = {
      x: Math.max(-1, Math.min(1, relativeX)) * MAX_MAGNET_OFFSET,
      y: Math.max(-1, Math.min(1, relativeY)) * MAX_MAGNET_OFFSET,
    };
    x.set(pointerRef.current.x);
    y.set(pointerRef.current.y);
  }

  function handlePointerLeave(event: ReactPointerEvent<HTMLButtonElement>) {
    onPointerLeave?.(event);
    pointerRef.current = { x: 0, y: 0 };
    x.set(0);
    y.set(0);
  }

  return (
    <motion.button
      ref={ref}
      type="button"
      disabled={disabled}
      style={shouldUseMotionStyle ? { x, y } : undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </motion.button>
  );
});

export type { ButtonSize, ButtonVariant };
