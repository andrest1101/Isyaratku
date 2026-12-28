"use client";

import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Hand,
  Info,
  MousePointer2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, type CardMode } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { LetterTile, type LetterTileStatus } from "@/components/ui/letter-tile";
import { SectionHeading } from "@/components/ui/section-heading";
import { designContent } from "@/content/id/design";

const { components, motion } = designContent;

type BadgeIconKey = (typeof components.badges)[number]["icon"];

const badgeIcons: Record<BadgeIconKey, LucideIcon> = {
  info: Info,
  check: CheckCircle2,
  alert: AlertCircle,
  hand: Hand,
};

const cardIcons: Record<CardMode, LucideIcon> = {
  static: FileText,
  tilt: MousePointer2,
  spotlight: Sparkles,
};

const letterStatuses: readonly LetterTileStatus[] = ["default", "learned", "locked", "active"];

function statusLabelFor(status: LetterTileStatus): string {
  return components.tileStatuses[status];
}

export function ComponentsSection() {
  const [selectedChip, setSelectedChip] = useState(0);
  const alphabet = motion.alphabet;

  return (
    <section id="komponen" className="scroll-mt-24 border-t border-border py-24 md:py-36">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow={components.eyebrow}
          title={components.title}
          description={components.description}
        />

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <h3 className="font-display text-h3 text-fg">{components.buttonsTitle}</h3>
              <p className="max-w-[62ch] text-base text-fg-muted">{components.buttonsHint}</p>
            </div>
            <div className="flex flex-wrap items-center gap-4 rounded-card border border-border bg-surface p-6">
              <Button variant="primary" magnetic={true}>
                {components.primaryButton}
              </Button>
              <Button variant="secondary">{components.secondaryButton}</Button>
              <Button variant="ghost">{components.ghostButton}</Button>
              <Button variant="primary" disabled>
                {components.disabledButton}
              </Button>
            </div>

            <div className="flex flex-col gap-4">
              <h3 className="font-display text-h3 text-fg">{components.badgesTitle}</h3>
              <div className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-surface p-6">
                {components.badges.map((badge) => {
                  const Icon = badgeIcons[badge.icon];
                  return (
                    <Badge key={badge.label} tone={badge.tone} icon={Icon}>
                      {badge.label}
                    </Badge>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-h3 text-fg">{components.chipsTitle}</h3>
                <p className="max-w-[62ch] text-base text-fg-muted">{components.chipsHint}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-surface p-6">
                {components.chips.map((chip, index) => (
                  <Chip
                    key={chip}
                    selected={selectedChip === index}
                    onClick={() => setSelectedChip(index)}
                  >
                    {chip}
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-5">
              <h3 className="font-display text-h3 text-fg">{components.cardsTitle}</h3>
              <div className="grid gap-4">
                {components.cards.map((card) => {
                  const Icon = cardIcons[card.mode];
                  return (
                    <Card key={card.mode} mode={card.mode}>
                      <div className="flex items-start justify-between gap-4">
                        <span className="flex size-11 items-center justify-center rounded-control border border-border bg-surface-2 text-fg">
                          <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
                        </span>
                        <span className="font-mono text-label text-fg-muted uppercase">
                          {card.modeLabel} · {card.index}
                        </span>
                      </div>
                      <h4 className="mt-5 font-display text-xl font-bold text-fg">{card.title}</h4>
                      <p className="mt-2 max-w-[52ch] text-base text-fg-muted">{card.body}</p>
                    </Card>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-h3 text-fg">{components.tilesTitle}</h3>
                <p className="max-w-[62ch] text-base text-fg-muted">{components.tilesHint}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 rounded-card border border-border bg-surface p-6 sm:grid-cols-4">
                {letterStatuses.map((status, index) => {
                  const letter = alphabet.charAt(index);
                  return (
                    <div key={status} className="flex flex-col items-center gap-3">
                      <LetterTile
                        letter={letter}
                        status={status}
                        size="md"
                        ariaLabel={`${letter}, ${statusLabelFor(status)}`}
                      />
                      <span className="text-center text-sm text-fg-muted">
                        {statusLabelFor(status)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
