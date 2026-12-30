import { ArrowRight, Home } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/ui/container";
import { commonContent } from "@/content/id/common";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";

export default function NotFound() {
  const copy = commonContent.notFound;

  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <Container className="flex flex-col items-start pt-32 pb-24 md:pt-40">
          <p className="font-mono text-label tracking-[0.14em] text-signal-text uppercase">404</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-extrabold tracking-tight text-fg md:text-6xl">
            {copy.title}
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-fg-muted">{copy.text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/"
              prefetch={false}
              className="inline-flex min-h-12 items-center gap-2 rounded-control border-2 border-ink bg-signal px-5 text-sm font-semibold text-on-signal shadow-hard transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              <Home aria-hidden="true" className="size-4" />
              {copy.home}
            </Link>
            <Link
              href="/translator"
              prefetch={false}
              className="inline-flex min-h-12 items-center gap-2 rounded-control border-2 border-border bg-transparent px-5 text-sm font-semibold text-fg hover:border-signal hover:bg-surface-2"
            >
              {copy.translator}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
