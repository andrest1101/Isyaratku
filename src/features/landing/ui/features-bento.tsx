"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { landingContent } from "@/content/id/landing";
import {
  DictionaryCard,
  EmergencyCard,
  LearnCard,
  PrivacyCard,
  TextToSignCard,
  TranslatorCard,
  type FeatureCardId,
  type FeatureCardItem,
} from "@/features/landing/ui/feature-cards";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

const content = landingContent.features;
const itemsById = new Map<FeatureCardId, FeatureCardItem>(
  content.items.map((item) => [item.id, item]),
);

interface CellConfig {
  id: FeatureCardId;
  cell: string;
  from: { opacity: number; x?: number; y?: number; scale?: number; rotate?: number };
  duration: number;
  render: (item: FeatureCardItem, index: string) => ReactNode;
}

const cells: CellConfig[] = [
  {
    id: "translator",
    cell: "md:col-span-2 lg:col-span-7 lg:row-span-2",
    from: { opacity: 0, x: -40, rotate: -1 },
    duration: 0.7,
    render: (item, index) => <TranslatorCard item={item} index={index} />,
  },
  {
    id: "learn",
    cell: "lg:col-span-5",
    from: { opacity: 0, y: 34, rotate: 1 },
    duration: 0.6,
    render: (item, index) => <LearnCard item={item} index={index} />,
  },
  {
    id: "privacy",
    cell: "lg:col-span-5",
    from: { opacity: 0, x: 32, scale: 0.97 },
    duration: 0.55,
    render: (item, index) => <PrivacyCard item={item} index={index} />,
  },
  {
    id: "dictionary",
    cell: "lg:col-span-4",
    from: { opacity: 0, y: -26, rotate: 0.8 },
    duration: 0.6,
    render: (item, index) => <DictionaryCard item={item} index={index} />,
  },
  {
    id: "emergency",
    cell: "lg:col-span-4",
    from: { opacity: 0, y: 30 },
    duration: 0.55,
    render: (item, index) => <EmergencyCard item={item} index={index} />,
  },
  {
    id: "text-to-sign",
    cell: "md:col-span-2 lg:col-span-4",
    from: { opacity: 0, x: -28, scale: 0.95 },
    duration: 0.65,
    render: (item, index) => <TextToSignCard item={item} index={index} />,
  },
];

export function FeaturesBento() {
  const appReduced = usePrefersReducedMotion();
  const reduced = appReduced;

  return (
    <section
      id="fitur"
      aria-labelledby="fitur-title"
      className="relative border-y border-border bg-surface-2/60 py-20 md:py-28"
    >
      <Container>
        <Reveal>
          <SectionHeading
            id="fitur-title"
            eyebrow={content.eyebrow}
            title={content.title}
            description={content.description}
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:auto-rows-[minmax(16.5rem,auto)] lg:grid-cols-12 lg:gap-5">
          {cells.map((cell, cellIndex) => {
            const item = itemsById.get(cell.id);

            if (!item) {
              return null;
            }

            const number = String(
              content.items.findIndex((entry) => entry.id === cell.id) + 1,
            ).padStart(2, "0");

            return (
              <motion.div
                key={cell.id}
                initial={reduced ? false : cell.from}
                whileInView={reduced ? undefined : { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: cell.duration,
                  ease: motionTokens.ease,
                  delay: cellIndex * 0.06,
                }}
                className={cn("h-full", cell.cell)}
              >
                {cell.render(item, number)}
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
