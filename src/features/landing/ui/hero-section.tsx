import { ShieldCheck } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { Container } from "@/components/ui/container";
import { landingContent } from "@/content/id/landing";
import { HeroConstellation } from "@/features/landing/ui/hero-constellation";
import { MagneticLink } from "@/features/landing/ui/magnetic-link";
import { ScrollHint } from "@/features/landing/ui/scroll-hint";

const content = landingContent.hero;

export function HeroSection() {
  return (
    <section
      id="beranda"
      aria-labelledby="hero-title"
      className="relative overflow-hidden pt-28 pb-16 md:pt-36 md:pb-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
          maskImage: "linear-gradient(to bottom, black, transparent 78%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] size-[28rem] rounded-pill opacity-70 spotlight-glow"
      />

      <Container className="relative">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
          <Reveal className="flex flex-col items-start gap-7">
            <p className="inline-flex items-center gap-3 font-mono text-label font-medium tracking-[0.18em] text-fg-muted uppercase">
              <span aria-hidden="true" className="relative flex size-2.5">
                <span
                  data-decorative="true"
                  className="absolute inline-flex size-full animate-decorative-pulse rounded-pill bg-signal"
                />
                <span className="relative inline-flex size-2.5 rounded-pill bg-signal" />
              </span>
              {content.eyebrow}
            </p>

            <h1
              id="hero-title"
              className="font-display text-[clamp(2.75rem,6.2vw,5.5rem)] leading-[0.95] font-extrabold tracking-[-0.035em] text-fg"
            >
              <SplitText as="span" text={content.titleLead} className="block" delay={0.04} />
              <SplitText
                as="span"
                text={content.titleEmphasis}
                delay={0.18}
                className="block pb-2 text-signal-text italic"
              />
            </h1>

            <p className="max-w-[46ch] text-lg leading-relaxed text-fg-muted md:text-xl">
              {content.subtitle}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <MagneticLink href={content.primaryCta.href} size="lg" withArrow>
                {content.primaryCta.label}
              </MagneticLink>
              <MagneticLink
                href={content.secondaryCta.href}
                variant="secondary"
                size="lg"
                magnetic={false}
              >
                {content.secondaryCta.label}
              </MagneticLink>
            </div>

            <p className="flex items-start gap-2.5 text-sm text-fg-muted">
              <ShieldCheck
                aria-hidden="true"
                size={18}
                strokeWidth={2}
                className="mt-0.5 shrink-0 text-success"
              />
              <span>{content.privacyNote}</span>
            </p>
          </Reveal>

          <Reveal variant="slide-left" delay={0.12} className="w-full">
            <HeroConstellation />
          </Reveal>
        </div>

        <div className="mt-14 hidden md:block">
          <ScrollHint label={content.scrollHint} />
        </div>
      </Container>
    </section>
  );
}
