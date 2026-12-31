"use client";

import {
  ArrowRight,
  BookOpen,
  Check,
  GraduationCap,
  Hand,
  Keyboard,
  Lock,
  RotateCw,
  ShieldCheck,
  Siren,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { landingContent } from "@/content/id/landing";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

export type FeatureCardId = (typeof landingContent.features.items)[number]["id"];

export interface FeatureCardItem {
  id: FeatureCardId;
  title: string;
  body: string;
  note?: string | undefined;
}

interface FeatureCardProps {
  item: FeatureCardItem;
  index: string;
}

const content = landingContent.features;
const demoWord = Array.from(landingContent.howItWorks.visual.resultWord);
const alphabetSample = Array.from(landingContent.marquee.alphabet).slice(0, 9);
const learnSteps = landingContent.learnPreview.steps;

function CardHeader({
  icon: Icon,
  index,
  tone = "surface",
}: {
  icon: LucideIcon;
  index: string;
  tone?: "surface" | "signal" | "ink";
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-control border-2",
          tone === "signal" &&
            "border-ink bg-signal text-on-signal shadow-[3px_3px_0_0_var(--ink)]",
          tone === "ink" && "border-ink-soft bg-ink-soft text-signal",
          tone === "surface" && "border-border bg-surface-2 text-fg",
        )}
      >
        <Icon aria-hidden="true" size={22} strokeWidth={1.9} />
      </span>
      <span
        className={cn(
          "font-mono text-label tracking-[0.14em]",
          tone === "ink" ? "text-on-ink/60" : "text-fg-muted",
        )}
      >
        {index}
      </span>
    </div>
  );
}

export function TranslatorCard({ item, index }: FeatureCardProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % demoWord.length);
    }, 1500);

    return () => window.clearInterval(id);
  }, [reducedMotion]);

  return (
    <Card
      mode="tilt"
      className="flex h-full flex-col justify-between border-2 border-ink bg-ink p-6 text-on-ink hover:border-ink-soft md:p-8 dark:border-ink-soft"
    >
      <CardHeader icon={Hand} index={index} tone="ink" />
      <div className="mt-8">
        <h3 className="font-display text-h3 font-extrabold text-on-ink md:text-4xl">
          {item.title}
        </h3>
        <p className="mt-3 max-w-[38ch] text-base leading-relaxed text-on-ink/75 md:text-lg">
          {item.body}
        </p>
      </div>
      <div
        role="img"
        aria-label={content.labels.translatorDemo}
        className="mt-8 flex items-center gap-2"
      >
        {demoWord.map((letter, letterIndex) => (
          <span
            key={`${letter}-${letterIndex}`}
            className={cn(
              "flex size-11 items-center justify-center rounded-control border-2 font-display text-xl font-extrabold transition-colors duration-300 md:size-12 md:text-2xl",
              letterIndex === active
                ? "border-signal bg-signal text-on-signal"
                : "border-ink-soft bg-ink-soft text-on-ink/70",
            )}
          >
            {letter}
          </span>
        ))}
      </div>
    </Card>
  );
}

export function LearnCard({ item, index }: FeatureCardProps) {
  return (
    <Card
      mode="tilt"
      className="flex h-full flex-col justify-between border-2 p-6 hover:border-border-strong"
    >
      <CardHeader icon={GraduationCap} index={index} tone="signal" />
      <div className="mt-6">
        <h3 className="font-display text-h3 font-extrabold text-fg">{item.title}</h3>
        <p className="mt-2 text-base leading-relaxed text-fg-muted">{item.body}</p>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2" aria-hidden="true">
        {learnSteps.map((step, stepIndex) => (
          <span
            key={step}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-medium",
              stepIndex === 0
                ? "border-success/50 bg-success/15 text-fg"
                : "border-border bg-surface-2 text-fg-muted",
            )}
          >
            {stepIndex === 0 ? (
              <Check aria-hidden="true" size={13} strokeWidth={2.2} className="text-success" />
            ) : (
              <span aria-hidden="true" className="size-1.5 rounded-pill bg-fg-muted" />
            )}
            {step}
          </span>
        ))}
      </div>
    </Card>
  );
}

export function DictionaryCard({ item, index }: FeatureCardProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const flipped = pinned || hovered;

  return (
    <div
      className="group relative h-full min-h-[19rem] transition-transform duration-300 ease-expo [perspective:1200px] hover:-translate-y-1"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.6, ease: motionTokens.ease }}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        <div
          role="group"
          aria-hidden={flipped ? "true" : undefined}
          aria-label={content.labels.dictionaryFront}
          className="absolute inset-0 flex flex-col justify-between rounded-card border border-border bg-surface p-6 pb-16 shadow-card [backface-visibility:hidden]"
        >
          <CardHeader icon={BookOpen} index={index} />
          <div>
            <h3 className="font-display text-h3 font-extrabold text-fg">{item.title}</h3>
            <p className="mt-2 text-base leading-relaxed text-fg-muted">{item.body}</p>
          </div>
        </div>

        <div
          role="group"
          aria-hidden={flipped ? undefined : "true"}
          aria-label={content.labels.dictionaryBack}
          style={{ transform: "rotateY(180deg)" }}
          className="absolute inset-0 flex flex-col justify-between rounded-card border-2 border-signal bg-ink p-6 pb-16 text-on-ink shadow-card [backface-visibility:hidden]"
        >
          <p className="font-mono text-label tracking-[0.14em] text-signal uppercase">
            {item.title}
          </p>
          <div
            className="grid grid-cols-3 gap-2"
            role="img"
            aria-label={content.labels.dictionaryBack}
          >
            {alphabetSample.map((letter, letterIndex) => (
              <span
                key={letter}
                style={{ transitionDelay: `${letterIndex * 35}ms` }}
                className={cn(
                  "flex h-11 items-center justify-center rounded-control border-2 font-display text-xl font-extrabold transition-transform duration-300 ease-expo group-hover:-translate-y-0.5",
                  letterIndex === 0
                    ? "border-signal bg-signal text-on-signal"
                    : "border-ink-soft bg-ink-soft text-on-ink",
                )}
              >
                {letter}
              </span>
            ))}
          </div>
        </div>
      </motion.div>

      <div className="absolute inset-x-3 bottom-3 z-20 flex items-center justify-between gap-2">
        <Link
          href="/dictionary"
          prefetch={false}
          className="inline-flex min-h-12 items-center gap-2 rounded-pill border-2 border-border-strong bg-surface px-4 text-sm font-semibold text-fg shadow-card transition-colors hover:border-signal hover:bg-surface-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
        >
          {content.labels.openDictionary}
          <ArrowRight
            aria-hidden="true"
            size={16}
            strokeWidth={2.25}
            className="transition-transform duration-200 ease-expo group-hover:translate-x-1"
          />
        </Link>
        <button
          type="button"
          onClick={() => setPinned((current) => !current)}
          aria-label={content.labels.dictionaryFlip}
          aria-pressed={pinned}
          className="inline-flex size-12 cursor-pointer items-center justify-center rounded-pill border-2 border-border-strong bg-surface text-fg shadow-card transition-colors hover:border-signal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
        >
          <RotateCw
            aria-hidden="true"
            size={18}
            strokeWidth={2}
            className={cn("transition-transform duration-300", flipped && "rotate-180")}
          />
        </button>
      </div>
    </div>
  );
}

export function EmergencyCard({ item, index }: FeatureCardProps) {
  return (
    <Card mode="tilt" className="group h-full border-border p-6 hover:-translate-y-0.5">
      <CardHeader icon={Siren} index={index} />
      <div className="mt-6">
        <h3 className="font-display text-h3 font-extrabold text-fg">{item.title}</h3>
        <p className="mt-2 text-base leading-relaxed text-fg-muted">{item.body}</p>
      </div>
      <p className="mt-5 inline-flex items-center gap-2 font-mono text-label tracking-[0.12em] text-fg-muted uppercase">
        <span aria-hidden="true" className="h-px w-6 bg-fg-muted" />
        {landingContent.emergency.backBadge}
      </p>
    </Card>
  );
}

export function PrivacyCard({ item, index }: FeatureCardProps) {
  return (
    <Card mode="tilt" className="group h-full border-border p-6 hover:border-success">
      <div className="flex h-full flex-col justify-between gap-6">
        <div>
          <span className="flex size-12 items-center justify-center rounded-control border-2 border-success/50 bg-success/15 text-success transition-transform duration-300 ease-expo group-hover:scale-110 group-hover:-rotate-6">
            <ShieldCheck aria-hidden="true" size={22} strokeWidth={1.9} />
          </span>
          <div className="mt-6">
            <h3 className="font-display text-h3 font-extrabold text-fg">{item.title}</h3>
            <p className="mt-2 text-base leading-relaxed text-fg-muted">{item.body}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-label tracking-[0.14em] text-fg-muted">{index}</span>
          <span className="inline-flex min-h-8 items-center gap-2 rounded-pill border border-success/50 bg-success/15 px-3 py-1.5 font-mono text-label tracking-[0.1em] text-fg uppercase">
            <Lock aria-hidden="true" size={13} strokeWidth={2} className="text-success" />
            {landingContent.privacy.lockLabel}
          </span>
        </div>
      </div>
    </Card>
  );
}

export function TextToSignCard({ item, index }: FeatureCardProps) {
  return (
    <Card mode="tilt" className="group h-full border-border p-6 hover:border-signal">
      <div className="flex items-start justify-between gap-4">
        <span className="flex size-12 items-center justify-center rounded-control border-2 border-border bg-surface-2 text-fg">
          <Keyboard aria-hidden="true" size={22} strokeWidth={1.9} />
        </span>
        <Badge tone="signal" icon={Sparkles} className="normal-case">
          {item.note ?? content.comingSoonLabel}
        </Badge>
      </div>
      <div className="mt-6">
        <h3 className="font-display text-h3 font-extrabold text-fg">{item.title}</h3>
        <p className="mt-2 text-base leading-relaxed text-fg-muted">{item.body}</p>
      </div>
      <div
        role="img"
        aria-label={content.labels.textToSignDemo}
        className="mt-5 flex items-center gap-1.5"
      >
        {demoWord.map((letter, letterIndex) => (
          <span
            key={`${letter}-${letterIndex}`}
            style={{ transitionDelay: `${letterIndex * 90}ms` }}
            className="flex size-9 items-center justify-center rounded-control border-2 border-border bg-surface-2 font-display text-lg font-extrabold text-fg opacity-40 transition-all duration-300 ease-expo group-hover:-translate-y-0.5 group-hover:border-signal group-hover:bg-signal group-hover:text-on-signal group-hover:opacity-100"
          >
            {letter}
          </span>
        ))}
        <span aria-hidden="true" className="ml-2 font-mono text-label text-fg-muted">
          {index}
        </span>
      </div>
      <Link
        href="/text-to-sign"
        prefetch={false}
        className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-control text-sm font-semibold text-fg underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
      >
        {content.labels.openTextToSign}
        <ArrowRight
          aria-hidden="true"
          size={16}
          strokeWidth={2.25}
          className="transition-transform duration-200 ease-expo group-hover:translate-x-1"
        />
      </Link>
    </Card>
  );
}
