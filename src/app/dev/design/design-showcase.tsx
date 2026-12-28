import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

import { ScrollProgress } from "@/components/motion/scroll-progress";
import { SplitText } from "@/components/motion/split-text";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { HandConstellation } from "@/components/ui/hand-constellation";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { commonContent } from "@/content/id/common";
import { designContent } from "@/content/id/design";
import { siteContent } from "@/content/id/site";

import { ComponentsSection } from "./components-section";
import { ConstellationSection } from "./constellation-section";
import { MotionSection } from "./motion-section";
import { NoiseSection } from "./noise-section";
import { RadixSection } from "./radix-section";
import { TokensSection } from "./tokens-section";

const { header, hero, footer } = designContent;

export function DesignShowcase() {
  return (
    <>
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:rounded-control focus:bg-signal focus:px-4 focus:py-3 focus:font-semibold focus:text-on-signal"
      >
        {commonContent.skipToContent}
      </a>
      <ScrollProgress />

      <header className="sticky top-0 z-40 border-b border-border bg-bg">
        <Container className="flex min-h-16 items-center justify-between gap-4 py-2">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              aria-label={header.backHome}
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-pill border border-border bg-surface text-fg hover:border-signal"
            >
              <ArrowLeft aria-hidden="true" size={18} strokeWidth={1.75} />
            </Link>
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-display text-base leading-tight font-bold text-fg">
                {siteContent.name}
              </span>
              <span className="truncate font-mono text-label text-fg-muted uppercase">
                {header.label}
              </span>
            </div>
          </div>
          <ThemeToggle />
        </Container>
      </header>

      <main id="konten-utama">
        <section className="relative overflow-hidden py-16 md:py-24">
          <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="flex flex-col items-start gap-6">
              <p className="font-mono text-label text-signal-text uppercase">{hero.eyebrow}</p>
              <SplitText
                as="h1"
                by="word"
                text={hero.title}
                emphasis={hero.emphasis}
                className="font-display text-hero text-fg"
              />
              <p className="max-w-[62ch] text-base text-fg-muted md:text-lg">{hero.intro}</p>
              <div className="flex flex-wrap items-center gap-4">
                <a href="#komponen" className={buttonVariants({ variant: "primary", size: "lg" })}>
                  {hero.primaryCta}
                  <ArrowDown aria-hidden="true" size={18} strokeWidth={2} />
                </a>
                <a href="#gerak" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                  {hero.secondaryCta}
                  <ArrowRight aria-hidden="true" size={18} strokeWidth={1.75} />
                </a>
              </div>
            </div>

            <Card mode="spotlight" className="border-ink-soft bg-ink bg-noise">
              <div className="flex flex-col items-center gap-5 text-center">
                <HandConstellation label={hero.constellationLabel} className="max-w-60" />
                <p className="font-mono text-label text-signal uppercase">
                  {hero.constellationMeta}
                </p>
              </div>
            </Card>
          </Container>
        </section>

        <TokensSection />
        <ComponentsSection />
        <MotionSection />
        <ConstellationSection />
        <RadixSection />
        <NoiseSection />
      </main>

      <footer className="border-t border-border py-10">
        <Container className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="max-w-[62ch] text-sm text-fg-muted">{footer.note}</p>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center gap-2 rounded-control px-2 text-sm font-medium text-link hover:underline"
          >
            <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.75} />
            {header.backHome}
          </Link>
        </Container>
      </footer>
    </>
  );
}
