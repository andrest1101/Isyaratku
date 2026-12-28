"use client";

import { X, type LucideIcon } from "lucide-react";
import { Toast as ToastPrimitive } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

import { commonContent } from "@/content/id/common";
import { cn } from "@/lib/utils";

type ToastTone = "neutral" | "success" | "danger";

function ToastProvider({
  children,
  ...props
}: ComponentPropsWithoutRef<typeof ToastPrimitive.Provider>) {
  return (
    <ToastPrimitive.Provider swipeDirection="right" {...props}>
      {children}
      <ToastPrimitive.Viewport className="fixed right-0 bottom-0 z-[70] flex w-full max-w-sm flex-col gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]" />
    </ToastPrimitive.Provider>
  );
}

interface ToastProps extends ComponentPropsWithoutRef<typeof ToastPrimitive.Root> {
  tone?: ToastTone;
  icon?: LucideIcon;
}

function Toast({ className, tone = "neutral", icon: Icon, children, ...props }: ToastProps) {
  return (
    <ToastPrimitive.Root
      className={cn(
        "relative flex w-full items-start gap-3 rounded-card border-2 border-ink bg-surface p-4 text-fg shadow-lift data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right-full data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-full",
        tone === "success" && "border-success",
        tone === "danger" && "border-danger",
        className,
      )}
      {...props}
    >
      {Icon ? (
        <Icon
          aria-hidden="true"
          size={20}
          strokeWidth={1.75}
          className={cn(
            "mt-0.5 shrink-0",
            tone === "success" && "text-success",
            tone === "danger" && "text-danger",
          )}
        />
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
      <ToastPrimitive.Close
        aria-label={commonContent.close}
        className="inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-pill border border-border bg-surface-2 text-fg hover:border-signal"
      >
        <X aria-hidden="true" size={18} strokeWidth={1.75} />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

function ToastTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof ToastPrimitive.Title>) {
  return (
    <ToastPrimitive.Title className={cn("text-base font-semibold text-fg", className)} {...props} />
  );
}

function ToastDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof ToastPrimitive.Description>) {
  return (
    <ToastPrimitive.Description
      className={cn("text-sm leading-relaxed text-fg-muted", className)}
      {...props}
    />
  );
}

function ToastAction({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof ToastPrimitive.Action>) {
  return (
    <ToastPrimitive.Action
      className={cn(
        "mt-2 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-control border-2 border-ink bg-signal px-4 text-sm font-semibold text-on-signal hover:opacity-90",
        className,
      )}
      {...props}
    />
  );
}

export {
  Toast,
  ToastAction,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  type ToastProps,
  type ToastTone,
};
