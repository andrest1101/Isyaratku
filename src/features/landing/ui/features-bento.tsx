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
import { cn } from "@/lib/utils";

const content = landingContent.features;
const itemsById = new Map<FeatureCardId, FeatureCardItem>(
  content.items.map((item) => [item.id, item]),
);

function numberFor(id: FeatureCardId): string {
  return String(content.items.findIndex((entry) => entry.id === id) + 1).padStart(2, "0");
}

function getItem(id: FeatureCardId): FeatureCardItem | undefined {
  return itemsById.get(id);
}

interface FeatureSlotProps {
  id: FeatureCardId;
  className?: string;
  render: (item: FeatureCardItem, index: string) => ReactNode;
}

function FeatureSlot({ id, className, render }: FeatureSlotProps) {
  const item = getItem(id);

  if (!item) {
    return null;
  }

  return <div className={cn("min-w-0", className)}>{render(item, numberFor(id))}</div>;
}

export function FeaturesBento() {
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

        <div className="mt-12 flex flex-col gap-5">
          <div className="grid items-stretch gap-5 lg:grid-cols-12">
            <FeatureSlot
              id="translator"
              className="lg:col-span-7"
              render={(item, index) => <TranslatorCard item={item} index={index} />}
            />

            <div className="grid min-w-0 gap-5 md:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <FeatureSlot
                id="learn"
                render={(item, index) => <LearnCard item={item} index={index} />}
              />
              <FeatureSlot
                id="privacy"
                render={(item, index) => <PrivacyCard item={item} index={index} />}
              />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <FeatureSlot
              id="dictionary"
              render={(item, index) => <DictionaryCard item={item} index={index} />}
            />
            <FeatureSlot
              id="emergency"
              render={(item, index) => <EmergencyCard item={item} index={index} />}
            />
            <FeatureSlot
              id="text-to-sign"
              className="md:col-span-2 lg:col-span-1"
              render={(item, index) => <TextToSignCard item={item} index={index} />}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
