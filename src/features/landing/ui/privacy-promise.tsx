"use client";

import {
  ArrowRight,
  Camera,
  Lock,
  MessageSquareText,
  Monitor,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { landingContent } from "@/content/id/landing";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

const content = landingContent.privacy;
const NODE_ICONS: LucideIcon[] = [Camera, Monitor, MessageSquareText];

function DiagramNode({
  icon: Icon,
  label,
  highlight,
}: {
  icon: LucideIcon;
  label: string;
  highlight: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2.5 text-center">
      <span
        className={cn(
          "flex size-14 items-center justify-center rounded-card border-2 border-ink shadow-hard md:size-16",
          highlight ? "bg-signal text-on-signal" : "bg-bg text-fg",
        )}
      >
        <Icon aria-hidden="true" size={24} strokeWidth={1.9} />
      </span>
      <span className="text-sm font-medium text-fg md:text-base">{label}</span>
    </div>
  );
}

function DrawnArrow({ label, delay }: { label: string; delay: number }) {
  return (
    <div className="flex w-8 flex-col items-center gap-1.5 pt-4 md:w-24 md:pt-5">
      <svg
        viewBox="0 0 88 24"
        aria-hidden="true"
        focusable="false"
        className="h-6 w-full overflow-visible"
      >
        <motion.path
          d="M 4 12 H 74"
          fill="none"
          strokeWidth={2.5}
          strokeLinecap="round"
          pathLength={1}
          className="stroke-signal-text"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.5, ease: motionTokens.ease, delay }}
        />
        <motion.path
          d="M 65 5 L 76 12 L 65 19"
          fill="none"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className="stroke-signal-text"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.3, ease: motionTokens.ease, delay: delay + 0.4 }}
        />
      </svg>
      <span className="hidden text-center font-mono text-[0.65rem] leading-tight tracking-[0.06em] text-fg-muted uppercase md:block">
        {label}
      </span>
    </div>
  );
}

function renderNode(index: number): ReactNode {
  const node = content.nodes[index];
  const Icon = NODE_ICONS[index] ?? Camera;

  if (!node) {
    return null;
  }

  return (
    <Reveal variant="scale" delay={0.06 + index * 0.2} className="min-w-0">
      <DiagramNode icon={Icon} label={node.label} highlight={index === 0} />
    </Reveal>
  );
}

export function PrivacyPromise() {
  return (
    <section
      id="privasi"
      aria-labelledby="privasi-title"
      className="relative border-y border-border bg-surface-2/60 py-20 md:py-28"
    >
      <Container className="flex flex-col items-center">
        <SectionHeading
          id="privasi-title"
          eyebrow={content.eyebrow}
          title={content.title}
          description={content.body}
          align="center"
          reveal
          className="w-full"
        />

        <Reveal variant="rise" delay={0.2}>
          <Link
            href={content.link.href}
            prefetch={false}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-control text-base font-semibold text-link underline decoration-2 underline-offset-4 hover:decoration-signal"
          >
            {content.link.label}
            <ArrowRight aria-hidden="true" size={18} strokeWidth={2.25} />
          </Link>
        </Reveal>

        <Reveal
          variant="scale"
          delay={0.12}
          className="relative mt-12 w-full max-w-4xl rounded-panel border-2 border-dashed border-border bg-surface p-5 pb-7 md:p-8 md:pb-9"
        >
          <div
            role="img"
            aria-label={content.diagramLabel}
            className="relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-1 md:gap-4"
          >
            {renderNode(0)}
            <DrawnArrow label={content.arrowLabels[0] ?? ""} delay={0.25} />
            {renderNode(1)}
            <DrawnArrow label={content.arrowLabels[1] ?? ""} delay={0.75} />
            {renderNode(2)}
          </div>

          <div className="absolute inset-x-0 -bottom-5 flex justify-center">
            <motion.div
              initial={{ scale: 0.85, y: 8 }}
              whileInView={{ scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ type: "spring", stiffness: 220, damping: 16, delay: 0.95 }}
              className="inline-flex min-h-10 items-center gap-2 rounded-pill border-2 border-ink bg-signal px-4 py-2 text-sm font-semibold text-on-signal shadow-hard"
            >
              <Lock aria-hidden="true" size={16} strokeWidth={2.25} />
              {content.lockLabel}
            </motion.div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
