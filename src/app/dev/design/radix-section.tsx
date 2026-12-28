"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FeatureProviders } from "@/components/layout/feature-providers";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toast, ToastDescription, ToastTitle } from "@/components/ui/toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { designContent } from "@/content/id/design";

const { radix } = designContent;

export function RadixSection() {
  const [toastOpen, setToastOpen] = useState(false);
  const defaultTab = radix.tabs[0]?.value;

  return (
    <FeatureProviders>
      <section id="radix" className="scroll-mt-24 border-t border-border py-24 md:py-36">
        <Container className="flex flex-col gap-14">
          <SectionHeading
            eyebrow={radix.eyebrow}
            title={radix.title}
            description={radix.description}
          />

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <h3 className="font-display text-h3 text-fg">{radix.tabsTitle}</h3>
              <Tabs defaultValue={defaultTab}>
                <TabsList aria-label={radix.tabsTitle}>
                  {radix.tabs.map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value}>
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {radix.tabs.map((tab) => (
                  <TabsContent key={tab.value} value={tab.value}>
                    <h4 className="font-display text-xl font-bold text-fg">{tab.title}</h4>
                    <p className="mt-2 max-w-[58ch] text-base text-fg-muted">{tab.body}</p>
                  </TabsContent>
                ))}
              </Tabs>
            </div>

            <div className="flex flex-col gap-4">
              <h3 className="font-display text-h3 text-fg">{radix.accordionTitle}</h3>
              <div className="rounded-card border border-border bg-surface px-6">
                <Accordion type="single" collapsible defaultValue="faq-0">
                  {radix.faqs.map((faq, index) => (
                    <AccordionItem key={faq.question} value={`faq-${index}`}>
                      <AccordionTrigger>{faq.question}</AccordionTrigger>
                      <AccordionContent>{faq.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6">
              <h3 className="font-mono text-label text-fg-muted uppercase">{radix.dialogLabel}</h3>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="secondary">{radix.dialogTrigger}</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{radix.dialogTitle}</DialogTitle>
                    <DialogDescription>{radix.dialogBody}</DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="secondary">{radix.dialogLater}</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button variant="primary" magnetic={false}>
                        {radix.dialogAllow}
                      </Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6">
              <h3 className="font-mono text-label text-fg-muted uppercase">{radix.sheetLabel}</h3>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="secondary">{radix.sheetTrigger}</Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <SheetHeader>
                    <SheetTitle>{radix.sheetTitle}</SheetTitle>
                    <SheetDescription>{radix.sheetNote}</SheetDescription>
                  </SheetHeader>
                  <ul className="flex flex-col gap-2">
                    {radix.sheetLinks.map((link) => (
                      <li key={link}>
                        <SheetClose asChild>
                          <button
                            type="button"
                            className="flex min-h-12 w-full cursor-pointer items-center rounded-control border border-border bg-surface-2 px-4 text-left text-base font-medium text-fg hover:border-signal"
                          >
                            {link}
                          </button>
                        </SheetClose>
                      </li>
                    ))}
                  </ul>
                </SheetContent>
              </Sheet>
            </div>

            <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6">
              <h3 className="font-mono text-label text-fg-muted uppercase">{radix.tooltipLabel}</h3>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="secondary">{radix.tooltipTrigger}</Button>
                </TooltipTrigger>
                <TooltipContent side="top">{radix.tooltipBody}</TooltipContent>
              </Tooltip>
            </div>

            <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6">
              <h3 className="font-mono text-label text-fg-muted uppercase">{radix.toastLabel}</h3>
              <Button variant="secondary" onClick={() => setToastOpen(true)}>
                {radix.toastTrigger}
              </Button>
              <Toast
                open={toastOpen}
                onOpenChange={setToastOpen}
                tone="success"
                icon={CheckCircle2}
              >
                <ToastTitle>{radix.toastTitle}</ToastTitle>
                <ToastDescription>{radix.toastBody}</ToastDescription>
              </Toast>
            </div>
          </div>
        </Container>
      </section>
    </FeatureProviders>
  );
}
