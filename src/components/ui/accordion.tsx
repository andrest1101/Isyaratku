"use client";

import { Plus } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

const Accordion = AccordionPrimitive.Root;

function AccordionItem({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item className={cn("border-b border-border", className)} {...props} />;
}

function AccordionTrigger({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        className={cn(
          "group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 rounded-control py-4 text-left font-sans text-base font-semibold text-fg transition-colors hover:text-link",
          className,
        )}
        {...props}
      >
        <span>{children}</span>
        <Plus
          aria-hidden="true"
          size={20}
          strokeWidth={1.75}
          className="shrink-0 text-fg-muted transition-transform duration-200 ease-expo group-data-[state=open]:rotate-45"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      className="overflow-hidden text-base text-fg-muted data-[state=closed]:animate-[accordion-up_200ms_ease-in] data-[state=open]:animate-[accordion-down_260ms_var(--ease-expo)]"
      {...props}
    >
      <div className={cn("max-w-[62ch] pr-8 pb-5", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
