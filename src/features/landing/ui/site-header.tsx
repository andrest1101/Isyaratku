"use client";

import { Hand, Menu } from "lucide-react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

import { Container } from "@/components/ui/container";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { siteConfig } from "@/config/site";
import { landingContent } from "@/content/id/landing";
import { isActiveNavHref } from "@/features/landing/domain/landing";
import { MagneticLink } from "@/features/landing/ui/magnetic-link";
import { SiteNav } from "@/features/landing/ui/site-nav";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

const ELEVATE_AFTER = 8;
const HIDE_AFTER = 96;
const SCROLL_DELTA = 6;

const content = landingContent.nav;

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const reducedMotion = usePrefersReducedMotion();
  const [hidden, setHidden] = useState(false);
  const [elevated, setElevated] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const lastScrollRef = useRef(0);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = lastScrollRef.current;
    lastScrollRef.current = latest;
    setElevated(latest > ELEVATE_AFTER);

    if (reducedMotion || menuOpen || navMenuOpen || latest < HIDE_AFTER) {
      setHidden(false);
      return;
    }

    const delta = latest - previous;
    if (delta > SCROLL_DELTA) {
      setHidden(true);
    } else if (delta < -SCROLL_DELTA) {
      setHidden(false);
    }
  });

  return (
    <motion.header
      data-elevated={elevated ? "true" : "false"}
      animate={{ y: hidden ? "-105%" : "0%" }}
      transition={{ duration: 0.32, ease: motionTokens.ease }}
      onFocusCapture={() => setHidden(false)}
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-300",
        elevated
          ? "border-border/70 bg-bg/85 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      <Container className="flex h-20 items-center justify-between gap-3">
        <Link
          href="/"
          aria-label={siteConfig.name}
          onClick={() => setMenuOpen(false)}
          className="group flex min-h-12 shrink-0 items-center gap-2.5 rounded-control font-display text-xl font-extrabold tracking-tight text-fg"
        >
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-control border-2 border-ink bg-signal text-on-signal shadow-[3px_3px_0_0_var(--ink)] transition-transform duration-200 ease-expo group-hover:-rotate-6"
          >
            <Hand size={20} strokeWidth={2.25} />
          </span>
          <span>{siteConfig.name}</span>
        </Link>

        <SiteNav pathname={pathname} onMenuOpenChange={setNavMenuOpen} />

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle compact />
            <MagneticLink href={content.cta.href} size="sm" magnetic={false}>
              {content.cta.label}
            </MagneticLink>
          </div>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label={content.menuLabel}
                className="inline-flex size-12 cursor-pointer items-center justify-center rounded-control border-2 border-border bg-surface text-fg hover:border-signal lg:hidden"
              >
                <Menu aria-hidden="true" size={22} strokeWidth={2} />
              </button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>{content.menuTitle}</SheetTitle>
                <SheetDescription>{content.menuDescription}</SheetDescription>
              </SheetHeader>

              <nav aria-label={content.mobileAriaLabel} className="flex flex-col gap-5">
                {content.entries.map((entry) => {
                  if (!("items" in entry)) {
                    const active = isActiveNavHref(pathname, entry.href);

                    return (
                      <SheetClose asChild key={entry.id}>
                        <Link
                          href={entry.href}
                          prefetch={false}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex min-h-12 items-center justify-between rounded-control border-2 px-4 text-base font-medium",
                            active
                              ? "border-signal bg-surface-2 text-fg"
                              : "border-transparent text-fg-muted hover:border-border hover:text-fg",
                          )}
                        >
                          {entry.label}
                        </Link>
                      </SheetClose>
                    );
                  }

                  return (
                    <div key={entry.id} className="flex flex-col gap-1.5">
                      <p className="px-1 font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
                        {entry.label}
                      </p>
                      <div className="flex flex-col gap-1">
                        {entry.items.map((item) => {
                          const active = isActiveNavHref(pathname, item.href);

                          return (
                            <SheetClose asChild key={item.href}>
                              <Link
                                href={item.href}
                                prefetch={false}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                  "flex min-h-12 items-center justify-between rounded-control border-2 px-4 text-base font-medium",
                                  active
                                    ? "border-signal bg-surface-2 text-fg"
                                    : "border-transparent text-fg-muted hover:border-border hover:text-fg",
                                )}
                              >
                                {item.label}
                              </Link>
                            </SheetClose>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </nav>

              <div className="mt-auto flex flex-col gap-3 border-t border-border pt-6">
                <SheetClose asChild>
                  <Link
                    href={content.cta.href}
                    prefetch={false}
                    className="inline-flex min-h-12 items-center justify-center rounded-control border-2 border-ink bg-signal px-6 text-base font-semibold text-on-signal shadow-hard active:translate-x-1 active:translate-y-1 active:shadow-none"
                  >
                    {content.cta.label}
                  </Link>
                </SheetClose>
                <ThemeToggle />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </motion.header>
  );
}
