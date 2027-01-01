import { Hand } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { siteConfig } from "@/config/site";
import { landingContent } from "@/content/id/landing";
import { BackToTop } from "@/features/landing/ui/back-to-top";

const content = landingContent.footer;
const [copyrightBefore = "", copyrightAfter = ""] = content.copyrightTemplate.split("{year}");
const year = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-bg pt-14 pb-10">
      <Reveal variant="fade">
        <Container className="flex flex-col gap-10">
          <div className="grid gap-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-start">
            <div className="flex flex-col items-start gap-4">
              <Link
                href="/"
                aria-label={siteConfig.name}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-control font-display text-xl font-extrabold tracking-tight text-fg"
              >
                <span
                  aria-hidden="true"
                  className="flex size-10 items-center justify-center rounded-control border-2 border-ink bg-signal text-on-signal shadow-[3px_3px_0_0_var(--ink)]"
                >
                  <Hand size={20} strokeWidth={2.25} />
                </span>
                <span>{siteConfig.name}</span>
              </Link>
              <p className="max-w-sm text-sm leading-relaxed text-fg-muted">{content.note}</p>
            </div>

            <nav aria-label={content.navAriaLabel} className="flex flex-col gap-3">
              <h2 className="font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
                {content.linksTitle}
              </h2>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-0.5">
                {content.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      prefetch={false}
                      className="inline-flex min-h-12 items-center text-sm text-fg-muted underline-offset-4 hover:text-fg hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex flex-col items-start gap-3 md:items-end">
              <ThemeToggle />
              <BackToTop label={content.backToTop} />
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-border pt-6 text-sm text-fg-muted md:flex-row md:items-center md:justify-between">
            <p>
              {copyrightBefore}
              {year}
              {copyrightAfter}
            </p>
          </div>
        </Container>
      </Reveal>
    </footer>
  );
}
