"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  ChevronDown,
  Compass,
  Gamepad2,
  GraduationCap,
  Info,
  Keyboard,
  MessagesSquare,
  Settings,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { landingContent } from "@/content/id/landing";
import { isActiveNavHref } from "@/features/landing/domain/landing";
import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

const content = landingContent.nav;
type NavEntry = (typeof content.entries)[number];
type NavMenuEntry = Extract<NavEntry, { items: unknown }>;

const OPEN_DELAY_MS = 60;
const CLOSE_DELAY_MS = 140;

const MENU_ICONS: Record<string, LucideIcon> = {
  "/learn": GraduationCap,
  "/dictionary": BookOpen,
  "/text-to-sign": Keyboard,
  "/game": Gamepad2,
  "/conversation": MessagesSquare,
  "/guide": Compass,
  "/about": Info,
  "/privacy": ShieldCheck,
  "/settings": Settings,
};

function hasMenuItems(entry: NavEntry): entry is NavMenuEntry {
  return "items" in entry;
}

interface SiteNavProps {
  pathname: string;
  onMenuOpenChange?: (open: boolean) => void;
}

export function SiteNav({ pathname, onMenuOpenChange }: SiteNavProps) {
  const reducedMotion = usePrefersReducedMotion();
  const baseId = useId();
  const [openId, setOpenId] = useState<string | null>(null);
  const navRef = useRef<HTMLUListElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const clearTimer = useCallback(() => {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
  }, []);

  const closeMenu = useCallback(() => {
    clearTimer();
    setOpenId(null);
  }, [clearTimer]);

  useEffect(() => {
    onMenuOpenChange?.(openId !== null);
  }, [openId, onMenuOpenChange]);

  useEffect(() => {
    window.addEventListener("popstate", closeMenu);
    return () => window.removeEventListener("popstate", closeMenu);
  }, [closeMenu]);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  useEffect(() => {
    if (!openId) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) {
        closeMenu();
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openId, closeMenu]);

  const scheduleOpen = (id: string) => {
    clearTimer();
    timerRef.current = window.setTimeout(() => setOpenId(id), OPEN_DELAY_MS);
  };

  const scheduleClose = () => {
    clearTimer();
    timerRef.current = window.setTimeout(() => setOpenId(null), CLOSE_DELAY_MS);
  };

  const focusFirstItem = (id: string) => {
    window.requestAnimationFrame(() => {
      panelRefs.current[id]?.querySelector<HTMLAnchorElement>("a")?.focus();
    });
  };

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>, entry: NavMenuEntry) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      triggerRefs.current[entry.id]?.focus();
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    const links = Array.from(
      panelRefs.current[entry.id]?.querySelectorAll<HTMLAnchorElement>("a") ?? [],
    );

    if (links.length === 0) {
      return;
    }

    event.preventDefault();
    const currentIndex = links.indexOf(document.activeElement as HTMLAnchorElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = (currentIndex + step + links.length) % links.length;
    links[nextIndex]?.focus();
  };

  return (
    <nav aria-label={content.ariaLabel} className="hidden items-center gap-0.5 lg:flex">
      <ul ref={navRef} className="flex items-center gap-0.5">
        {content.entries.map((entry) => {
          if (!hasMenuItems(entry)) {
            const active = isActiveNavHref(pathname, entry.href);

            return (
              <li key={entry.id}>
                <Link
                  href={entry.href}
                  prefetch={false}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex min-h-12 items-center rounded-control px-3 text-sm font-medium transition-colors hover:bg-signal hover:text-on-signal",
                    active ? "text-fg" : "text-fg-muted",
                  )}
                >
                  {entry.label}
                  {active ? (
                    <motion.span
                      layoutId="nav-active-indicator"
                      transition={{ duration: 0.3, ease: motionTokens.ease }}
                      className="absolute inset-x-3 bottom-0 h-0.5 rounded-pill bg-signal group-hover:bg-on-signal"
                    />
                  ) : null}
                </Link>
              </li>
            );
          }

          const open = openId === entry.id;
          const active = entry.items.some((item) => isActiveNavHref(pathname, item.href));
          const panelId = `${baseId}-${entry.id}-panel`;
          const wide = entry.items.length > 4;

          return (
            <li
              key={entry.id}
              className="relative"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") {
                  scheduleOpen(entry.id);
                }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") {
                  scheduleClose();
                }
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  closeMenu();
                }
              }}
            >
              <button
                ref={(node) => {
                  triggerRefs.current[entry.id] = node;
                }}
                type="button"
                aria-expanded={open}
                aria-controls={open ? panelId : undefined}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  clearTimer();
                  setOpenId((current) => (current === entry.id ? null : entry.id));
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    clearTimer();
                    setOpenId(entry.id);
                    focusFirstItem(entry.id);
                  } else if (event.key === "Escape") {
                    closeMenu();
                  }
                }}
                className={cn(
                  "group relative flex min-h-12 cursor-pointer items-center gap-1 rounded-control px-3 text-sm font-medium transition-colors hover:bg-signal hover:text-on-signal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal",
                  open ? "bg-signal text-on-signal" : active ? "text-fg" : "text-fg-muted",
                )}
              >
                {entry.label}
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "size-4 transition-transform duration-200 ease-expo",
                    open && "rotate-180",
                  )}
                  strokeWidth={2}
                />
                {active ? (
                  <motion.span
                    layoutId="nav-active-indicator"
                    transition={{ duration: 0.3, ease: motionTokens.ease }}
                    className={cn(
                      "absolute inset-x-3 bottom-0 h-0.5 rounded-pill",
                      open ? "bg-on-signal" : "bg-signal group-hover:bg-on-signal",
                    )}
                  />
                ) : null}
              </button>

              <AnimatePresence>
                {open ? (
                  <motion.div
                    ref={(node) => {
                      panelRefs.current[entry.id] = node;
                    }}
                    id={panelId}
                    initial={reducedMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4, scale: 0.98 }}
                    transition={
                      reducedMotion ? { duration: 0 } : { duration: 0.18, ease: motionTokens.ease }
                    }
                    onKeyDown={(event) => handlePanelKeyDown(event, entry)}
                    className="absolute top-full left-0 z-50 pt-2"
                  >
                    <ul
                      className={cn(
                        "grid gap-1 rounded-card border border-border bg-surface/95 p-2 shadow-card backdrop-blur-xl",
                        wide ? "w-[25rem] grid-cols-2" : "w-60",
                      )}
                    >
                      {entry.items.map((item) => {
                        const itemActive = isActiveNavHref(pathname, item.href);
                        const Icon = MENU_ICONS[item.href] ?? BookOpen;

                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              prefetch={false}
                              aria-current={itemActive ? "page" : undefined}
                              onClick={closeMenu}
                              className={cn(
                                "group flex min-h-12 items-center gap-3 rounded-control px-2.5 py-2 text-sm font-medium transition-colors hover:bg-signal hover:text-on-signal focus-visible:bg-signal focus-visible:text-on-signal",
                                itemActive ? "bg-surface-2 text-fg" : "text-fg-muted",
                              )}
                            >
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "flex size-9 shrink-0 items-center justify-center rounded-control border transition-[background-color,border-color,color] duration-200 ease-expo group-hover:border-on-signal/30 group-hover:bg-on-signal/10 group-hover:text-on-signal group-focus-visible:border-on-signal/30 group-focus-visible:bg-on-signal/10 group-focus-visible:text-on-signal",
                                  itemActive
                                    ? "border-signal/60 bg-signal/15 text-signal-text"
                                    : "border-border bg-surface-2/50 text-fg-muted",
                                )}
                              >
                                <Icon className="size-4" strokeWidth={2} />
                              </span>
                              <span className="leading-snug">{item.label}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
