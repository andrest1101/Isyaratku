import { AlertTriangle, ArrowRight, Lightbulb } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";
import { guideContent } from "@/content/id/guide";
import { validateSiteContent } from "@/content/validate";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";

validateSiteContent();

export const metadata: Metadata = {
  title: `${guideContent.metaTitle} | ${siteConfig.name}`,
  description: guideContent.metaDescription,
  alternates: { canonical: "/guide" },
};

export default function GuidePage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <Container className="pt-28 pb-20 md:pt-32">
          <Reveal>
            <header className="max-w-3xl">
              <p className="font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
                {guideContent.eyebrow}
              </p>
              <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-fg md:text-6xl">
                {guideContent.title}
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-fg-muted">
                {guideContent.subtitle}
              </p>
            </header>
          </Reveal>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {guideContent.tips.map((tip, index) => (
              <li key={tip.title} className="h-full">
                <Reveal delay={index * 0.06} className="h-full">
                  <div className="h-full rounded-panel border border-border bg-surface p-5 shadow-card transition-[border-color,transform,box-shadow] duration-300 ease-expo hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lift md:p-6">
                    <span
                      aria-hidden="true"
                      className="flex size-11 items-center justify-center rounded-control border-2 border-ink bg-signal font-mono text-sm font-bold text-on-signal"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h2 className="mt-4 font-display text-xl font-bold text-fg">{tip.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-fg-muted">{tip.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>

          <Reveal
            delay={0.1}
            className="mt-10 flex flex-col gap-4 rounded-panel border-2 border-ink bg-signal p-5 text-on-signal shadow-hard sm:flex-row sm:items-start md:p-6"
          >
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-control border-2 border-ink bg-surface text-fg"
            >
              <AlertTriangle className="size-5" />
            </span>
            <div>
              <h2 id="guide-reminder" className="font-display text-2xl font-extrabold">
                {guideContent.reminderTitle}
              </h2>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-on-signal/90">
                {guideContent.reminderText}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.14} className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={guideContent.cta.href}
              prefetch={false}
              className="inline-flex min-h-12 items-center gap-2 rounded-control border-2 border-ink bg-signal px-6 text-base font-semibold text-on-signal shadow-hard transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              <Lightbulb aria-hidden="true" className="size-4" />
              {guideContent.cta.label}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </Reveal>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
