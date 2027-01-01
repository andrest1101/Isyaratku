"use client";

import {
  ArrowRight,
  BookOpen,
  Camera,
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
import { motion, useInView } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { landingContent } from "@/content/id/landing";
import { lettersContent } from "@/content/id/letters";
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
const demoLetters = demoWord.flatMap((letter) => {
  const entry = lettersContent.find((item) => item.letter === letter);
  return entry ? [{ letter, entry }] : [];
});
const alphabetSample = Array.from(landingContent.marquee.alphabet).slice(0, 9);
const learnSteps = landingContent.learnPreview.steps;
const privacyNodes = landingContent.privacy.nodes;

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
          "flex size-12 items-center justify-center rounded-control border-2 transition-transform duration-300 ease-expo group-hover:scale-105 group-hover:-rotate-3",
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
          "pt-1 font-mono text-label tracking-[0.14em]",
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
  const frameRef = useRef<HTMLDivElement>(null);
  const frameInView = useInView(frameRef, { amount: 0.2 });
  const [active, setActive] = useState(0);
  const activeIndex = reducedMotion || demoLetters.length === 0 ? 0 : active % demoLetters.length;
  const activeDemo = demoLetters[activeIndex];

  useEffect(() => {
    if (reducedMotion || !frameInView || demoLetters.length <= 1) {
      return;
    }

    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % demoLetters.length);
    }, 2200);

    return () => window.clearInterval(id);
  }, [reducedMotion, frameInView]);

  return (
    <Card
      mode="tilt"
      className="group flex h-full flex-col border-2 border-ink bg-ink p-5 text-on-ink hover:border-ink-soft md:p-8 dark:border-ink-soft"
    >
      <CardHeader icon={Hand} index={index} tone="ink" />

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-[36ch]">
          <h3 className="font-display text-h3 font-extrabold text-on-ink md:text-4xl">
            {item.title}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-on-ink/75 md:text-lg">{item.body}</p>
        </div>
        <Link
          href={landingContent.nav.cta.href}
          prefetch={false}
          className="inline-flex min-h-11 items-center gap-2 rounded-control text-sm font-semibold text-signal underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
        >
          {landingContent.nav.cta.label}
          <ArrowRight
            aria-hidden="true"
            size={16}
            strokeWidth={2.25}
            className="transition-transform duration-200 ease-expo group-hover:translate-x-1"
          />
        </Link>
      </div>

      <div
        ref={frameRef}
        role="img"
        aria-label={content.labels.translatorDemo}
        className="relative mt-6 flex min-h-[13.5rem] flex-1 flex-col overflow-hidden rounded-card border border-ink-soft bg-ink-deep p-4 md:min-h-[15rem] md:p-5"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-noise" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in srgb, var(--on-ink) 16%, transparent) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 size-5 border-t-2 border-l-2 border-signal"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 size-5 border-t-2 border-r-2 border-signal"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 size-5 border-b-2 border-l-2 border-signal"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 size-5 border-r-2 border-b-2 border-signal"
        />

        <div className="relative flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-pill border border-ink-soft bg-ink/80 px-3 py-1 font-mono text-[0.65rem] tracking-[0.12em] text-on-ink uppercase">
            <Camera aria-hidden="true" size={13} className="text-signal" />
            {landingContent.howItWorks.visual.cameraLabel}
          </span>
          <span aria-hidden="true" className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-pill bg-signal" />
            <span className="size-1.5 rounded-pill bg-signal/60" />
            <span className="size-1.5 rounded-pill bg-signal/30" />
          </span>
        </div>

        <div className="relative flex flex-1 items-center justify-center py-3">
          <span
            data-decorative="true"
            aria-hidden="true"
            className="absolute inset-x-8 top-1/2 h-px animate-decorative-pulse bg-signal/60"
          />
          <div className="relative size-36 overflow-hidden rounded-card border-2 border-ink-soft bg-surface shadow-[0_10px_30px_-12px_var(--on-ink)] md:size-44">
            {demoLetters.map((demo, letterIndex) => (
              <Image
                key={demo.letter}
                src={demo.entry.imageSrc}
                alt=""
                width={256}
                height={256}
                sizes="(min-width: 768px) 176px, 144px"
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-expo",
                  letterIndex === activeIndex ? "scale-100 opacity-100" : "scale-105 opacity-0",
                )}
              />
            ))}
            {activeDemo ? (
              <span
                aria-hidden="true"
                className="absolute right-2.5 bottom-2.5 inline-flex size-9 items-center justify-center rounded-pill border-2 border-ink bg-signal font-display text-base font-extrabold text-on-signal shadow-hard"
              >
                {activeDemo.letter}
              </span>
            ) : null}
          </div>
        </div>

        <div className="relative flex items-center justify-between gap-3 border-t border-ink-soft pt-3">
          <div className="flex items-center gap-2">
            {demoWord.map((letter, letterIndex) => (
              <span
                key={`${letter}-${letterIndex}`}
                className={cn(
                  "flex size-10 items-center justify-center rounded-control border-2 font-display text-lg font-extrabold transition-[transform,background-color,border-color,color] duration-300 ease-expo md:size-11 md:text-xl",
                  letterIndex === activeIndex
                    ? "-translate-y-1 border-signal bg-signal text-on-signal"
                    : "border-ink-soft bg-ink-soft text-on-ink/70",
                )}
              >
                {letter}
              </span>
            ))}
          </div>
          <span
            aria-hidden="true"
            className="hidden font-mono text-[0.65rem] tracking-[0.12em] text-on-ink/50 uppercase sm:block"
          >
            {String(activeIndex + 1).padStart(2, "0")} / {String(demoWord.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </Card>
  );
}

export function LearnCard({ item, index }: FeatureCardProps) {
  return (
    <Card
      mode="tilt"
      className="group flex h-full flex-col border-2 p-5 hover:border-border-strong md:p-6"
    >
      <CardHeader icon={GraduationCap} index={index} tone="signal" />

      <div className="mt-5">
        <h3 className="font-display text-h3 font-extrabold text-fg">{item.title}</h3>
        <p className="mt-2 text-base leading-relaxed text-fg-muted">{item.body}</p>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5" aria-hidden="true">
        {learnSteps.map((step, stepIndex) => (
          <span
            key={step}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-medium transition-transform duration-300 ease-expo group-hover:-translate-y-0.5",
              stepIndex === 0
                ? "border-success/50 bg-success/15 text-fg"
                : "border-border bg-surface-2 text-fg-muted",
            )}
            style={{ transitionDelay: `${stepIndex * 55}ms` }}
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
      className="group relative h-full min-h-[18.5rem] transition-transform duration-300 ease-expo [perspective:1200px] hover:-translate-y-1 lg:min-h-[17rem]"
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
          className="absolute inset-0 flex flex-col justify-between rounded-card border border-border bg-surface p-5 pb-16 shadow-card [backface-visibility:hidden] md:p-6 md:pb-16"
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
          className="absolute inset-0 flex flex-col justify-between rounded-card border-2 border-signal bg-ink p-5 pb-16 text-on-ink shadow-card [backface-visibility:hidden] md:p-6 md:pb-16"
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
                  "flex h-10 items-center justify-center rounded-control border-2 font-display text-lg font-extrabold transition-transform duration-300 ease-expo group-hover:-translate-y-0.5",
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
    <Card
      mode="tilt"
      className="group flex h-full flex-col border-border p-5 hover:border-border-strong md:p-6"
    >
      <CardHeader icon={Siren} index={index} />

      <div className="mt-5">
        <h3 className="font-display text-h3 font-extrabold text-fg">{item.title}</h3>
        <p className="mt-2 text-base leading-relaxed text-fg-muted">{item.body}</p>
      </div>

      <div className="mt-auto pt-5">
        <div className="rounded-control border border-border bg-surface-2 p-3">
          <p className="font-mono text-[0.65rem] tracking-[0.12em] text-fg-muted uppercase">
            {landingContent.emergency.cardLabel}
          </p>
          <p className="mt-1.5 font-display text-xl leading-tight font-extrabold text-fg">
            {landingContent.emergency.phrase}
          </p>
        </div>
        <p className="mt-3 inline-flex items-center gap-2 font-mono text-label tracking-[0.12em] text-fg-muted uppercase">
          <span aria-hidden="true" className="h-px w-6 bg-fg-muted" />
          {landingContent.emergency.backBadge}
        </p>
      </div>
    </Card>
  );
}

export function PrivacyCard({ item, index }: FeatureCardProps) {
  return (
    <Card
      mode="tilt"
      className="group flex h-full flex-col border-border p-5 hover:border-success md:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="flex size-12 items-center justify-center rounded-control border-2 border-success/50 bg-success/15 text-success transition-transform duration-300 ease-expo group-hover:scale-110 group-hover:-rotate-6">
          <ShieldCheck aria-hidden="true" size={22} strokeWidth={1.9} />
        </span>
        <span className="pt-1 font-mono text-label tracking-[0.14em] text-fg-muted">{index}</span>
      </div>

      <div className="mt-5">
        <h3 className="font-display text-h3 font-extrabold text-fg">{item.title}</h3>
        <p className="mt-2 text-base leading-relaxed text-fg-muted">{item.body}</p>
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-center gap-2" aria-hidden="true">
          {privacyNodes.map((node, nodeIndex) => (
            <div key={node.id} className="flex min-w-0 flex-1 items-center gap-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-pill border border-success/50 bg-success/15 font-mono text-[0.6rem] font-semibold text-success">
                {nodeIndex + 1}
              </span>
              <span className="truncate text-xs font-medium text-fg-muted">{node.label}</span>
              {nodeIndex < privacyNodes.length - 1 ? (
                <span className="h-px min-w-2 flex-1 bg-border" />
              ) : null}
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-end">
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
    <Card
      mode="tilt"
      className="group flex h-full flex-col border-border p-5 hover:border-signal md:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="flex size-12 items-center justify-center rounded-control border-2 border-border bg-surface-2 text-fg transition-transform duration-300 ease-expo group-hover:scale-105 group-hover:-rotate-3">
          <Keyboard aria-hidden="true" size={22} strokeWidth={1.9} />
        </span>
        <Badge tone="signal" icon={Sparkles} className="normal-case">
          {item.note ?? content.comingSoonLabel}
        </Badge>
      </div>

      <div className="mt-5">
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
        className="mt-auto inline-flex min-h-12 items-center gap-2 self-start rounded-control pt-3 text-sm font-semibold text-fg underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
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
