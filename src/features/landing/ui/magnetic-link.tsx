"use client";

import { ArrowRight, type LucideIcon } from "lucide-react";
import { motion, useSpring } from "motion/react";
import Link from "next/link";
import type { ComponentPropsWithoutRef, PointerEvent as ReactPointerEvent } from "react";

import {
  buttonVariants,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/ui/button-variants";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

const MAX_MAGNET_OFFSET = 8;

interface MagneticLinkProps extends Omit<
  ComponentPropsWithoutRef<typeof Link>,
  "className" | "onPointerMove" | "onPointerLeave"
> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  magnetic?: boolean;
  withArrow?: boolean;
  icon?: LucideIcon;
  className?: string;
}

export function MagneticLink({
  variant = "primary",
  size = "md",
  magnetic = true,
  withArrow = false,
  icon: Icon,
  className,
  children,
  // Rute tujuan landing baru dibuat pada batch berikutnya; prefetch ke rute
  // yang belum ada memicu 404 di konsol. Aktifkan lagi setelah rute tersedia.
  prefetch = false,
  ...props
}: MagneticLinkProps) {
  const reducedMotion = usePrefersReducedMotion();
  const x = useSpring(0, motionTokens.spring.lively);
  const y = useSpring(0, motionTokens.spring.lively);
  const isMagnetic = variant === "primary" && magnetic && !reducedMotion;
  const shouldUseMotionStyle = variant === "primary" && magnetic;

  function handlePointerMove(event: ReactPointerEvent<HTMLSpanElement>) {
    if (!isMagnetic || event.pointerType !== "mouse") {
      return;
    }

    if (typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const relativeX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relativeY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

    x.set(Math.max(-1, Math.min(1, relativeX)) * MAX_MAGNET_OFFSET);
    y.set(Math.max(-1, Math.min(1, relativeY)) * MAX_MAGNET_OFFSET);
  }

  function handlePointerLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.span
      style={shouldUseMotionStyle ? { x, y } : undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="inline-flex"
    >
      <Link
        prefetch={prefetch}
        className={cn("group", buttonVariants({ variant, size }), className)}
        {...props}
      >
        {Icon ? <Icon aria-hidden="true" size={18} strokeWidth={2} /> : null}
        <span>{children}</span>
        {withArrow ? (
          <ArrowRight
            aria-hidden="true"
            size={18}
            strokeWidth={2.25}
            className="transition-transform duration-200 ease-expo group-hover:translate-x-1"
          />
        ) : null}
      </Link>
    </motion.span>
  );
}
