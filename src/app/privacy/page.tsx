import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";
import { privacyContent } from "@/content/id/privacy";
import { validateSiteContent } from "@/content/validate";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";

validateSiteContent();

export const metadata: Metadata = {
  title: `${privacyContent.metaTitle} | ${siteConfig.name}`,
  description: privacyContent.metaDescription,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <Container className="pt-28 pb-20 md:pt-32">
          <Reveal>
            <header className="max-w-3xl">
              <p className="font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
                {privacyContent.eyebrow}
              </p>
              <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-fg md:text-6xl">
                {privacyContent.title}
              </h1>
              <p className="mt-4 max-w-xl text-xl leading-relaxed font-medium text-fg">
                {privacyContent.lead}
              </p>
            </header>
          </Reveal>

          <Reveal
            delay={0.08}
            className="mt-8 max-w-3xl rounded-panel border border-border bg-surface p-5 shadow-card md:p-6"
          >
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-fg">
              <ShieldCheck aria-hidden="true" className="size-5 text-success" />
              {privacyContent.title}
            </h2>
            <ul className="mt-4 grid gap-3">
              {privacyContent.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-base leading-relaxed text-fg"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-success/15 text-success"
                  >
                    <Check className="size-4" strokeWidth={2.25} />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href={privacyContent.settingsCta.href}
                prefetch={false}
                className="inline-flex min-h-12 items-center gap-2 rounded-control border-2 border-ink bg-signal px-5 text-sm font-semibold text-on-signal shadow-hard transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                {privacyContent.settingsCta.label}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>

            <p className="mt-5 border-t border-border pt-4 text-sm leading-relaxed text-fg-muted">
              {privacyContent.contactNote}
            </p>
          </Reveal>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
