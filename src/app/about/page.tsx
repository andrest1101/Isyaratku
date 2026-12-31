import { Info, ShieldCheck, UserRound, Wrench } from "lucide-react";
import type { Metadata } from "next";

import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";
import { aboutContent } from "@/content/id/about";
import { validateSiteContent } from "@/content/validate";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";

validateSiteContent();

export const metadata: Metadata = {
  title: `${aboutContent.metaTitle} | ${siteConfig.name}`,
  description: aboutContent.metaDescription,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <Container className="pt-28 pb-20 md:pt-32">
          <Reveal>
            <header className="max-w-3xl">
              <p className="font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
                {aboutContent.eyebrow}
              </p>
              <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-fg md:text-6xl">
                {aboutContent.title}
              </h1>
            </header>
          </Reveal>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:items-start">
            <div className="grid gap-6">
              <Reveal className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6">
                {aboutContent.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-3 text-base leading-relaxed text-fg first:mt-0">
                    {paragraph}
                  </p>
                ))}
              </Reveal>

              <Reveal
                delay={0.06}
                className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
              >
                <h2
                  id="about-limitations"
                  className="flex items-center gap-2 font-display text-2xl font-bold text-fg"
                >
                  <ShieldCheck aria-hidden="true" className="size-5 text-success" />
                  {aboutContent.limitationsTitle}
                </h2>
                <ul className="mt-4 grid gap-3">
                  {aboutContent.limitations.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-base leading-relaxed text-fg"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-signal"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal
                delay={0.1}
                className="rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
              >
                <h2
                  id="about-technical"
                  className="flex items-center gap-2 font-display text-2xl font-bold text-fg"
                >
                  <Wrench aria-hidden="true" className="size-5 text-signal-text" />
                  {aboutContent.technicalTitle}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-fg-muted">
                  {aboutContent.technicalText}
                </p>
                <p className="mt-3 flex items-start gap-2 rounded-control border border-border bg-surface-2 px-4 py-3 text-sm leading-relaxed text-fg-muted">
                  <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span>{aboutContent.technicalPending}</span>
                </p>
              </Reveal>
            </div>

            <aside className="grid gap-5">
              <Reveal
                variant="scale"
                delay={0.08}
                className="rounded-panel border-2 border-ink bg-signal p-5 text-on-signal shadow-hard md:p-6"
              >
                <span
                  aria-hidden="true"
                  className="flex size-11 items-center justify-center rounded-control border-2 border-ink bg-surface text-fg"
                >
                  <UserRound className="size-5" />
                </span>
                <h2 className="mt-4 font-mono text-label tracking-[0.14em] uppercase">
                  {aboutContent.creatorTitle}
                </h2>
                <p className="mt-1 font-display text-2xl font-extrabold">
                  {aboutContent.creatorName}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-on-signal/90">
                  {aboutContent.creatorText}
                </p>
              </Reveal>

              <Reveal
                variant="scale"
                delay={0.14}
                className="rounded-panel border border-border bg-surface p-5 shadow-card"
              >
                <h2 className="font-display text-xl font-bold text-fg">
                  {aboutContent.ethicsTitle}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                  {aboutContent.ethicsText}
                </p>
              </Reveal>
            </aside>
          </div>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
