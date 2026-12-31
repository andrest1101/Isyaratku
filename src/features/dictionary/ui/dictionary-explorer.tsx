"use client";

import { Check, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { dictionaryContent } from "@/content/id/dictionary";
import type { LetterEntry } from "@/content/id/letters.schema";
import { useLearnStore } from "@/features/learn/data/learn-store";
import { useLearnHydrated } from "@/features/learn/hooks/use-learn-hydrated";
import { formatCopy } from "@/lib/format";
import { cn } from "@/lib/utils";

type FilterId = "all" | "learned" | "notLearned";

const COPY = dictionaryContent;

function LetterCard({ entry, learned }: { entry: LetterEntry; learned: boolean }) {
  const viewLabel = formatCopy(COPY.card.viewDetail, { letter: entry.letter });
  return (
    <Link
      href={`/dictionary/${entry.slug}`}
      prefetch={false}
      className="group relative flex h-full flex-col overflow-hidden rounded-panel border-2 border-border bg-surface shadow-card transition-[transform,border-color,box-shadow] duration-300 ease-expo hover:-translate-y-1.5 hover:border-signal hover:shadow-lift focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 spotlight-glow group-hover:opacity-100"
      />
      <div className="relative aspect-square w-full overflow-hidden bg-surface-2">
        {entry.status === "ready" ? (
          <Image
            src={entry.imageSrc}
            alt={entry.imageAlt}
            fill
            unoptimized
            sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 45vw"
            className="object-cover transition-transform duration-[420ms] ease-expo group-hover:translate-x-0.5 group-hover:scale-[1.06] group-hover:-rotate-1"
          />
        ) : (
          <div className="flex size-full items-center justify-center font-display text-5xl font-extrabold text-fg-muted transition-transform duration-[420ms] ease-expo group-hover:scale-[1.06]">
            {entry.letter}
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-ink/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 border-t border-border p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-2xl font-extrabold text-fg">{entry.letter}</span>
          {learned ? (
            <Badge tone="success" icon={Check} className="min-h-6 px-2 text-[0.65rem]">
              {COPY.card.learnedBadge}
            </Badge>
          ) : (
            <Badge tone="neutral" className="min-h-6 px-2 text-[0.65rem]">
              {COPY.card.notLearnedBadge}
            </Badge>
          )}
        </div>
        {entry.dynamic ? (
          <Badge tone="signal" className="min-h-6 w-fit px-2 text-[0.65rem]">
            {COPY.card.dynamicBadge}
          </Badge>
        ) : null}
      </div>
      <span className="sr-only">{viewLabel}</span>
    </Link>
  );
}

export function DictionaryExplorer({ letters }: { letters: readonly LetterEntry[] }) {
  const hydrated = useLearnHydrated();
  const learnedLetters = useLearnStore((state) => state.progress.learnedLetters);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");

  const learnedSet = useMemo(() => new Set(learnedLetters), [learnedLetters]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return letters.filter((entry) => {
      const matchesQuery =
        normalized.length === 0 ||
        entry.letter.toLowerCase().includes(normalized) ||
        entry.slug.includes(normalized);
      if (!matchesQuery) return false;
      const isLearned = learnedSet.has(entry.slug);
      if (filter === "learned") return isLearned;
      if (filter === "notLearned") return !isLearned;
      return true;
    });
  }, [filter, learnedSet, letters, query]);

  const learnedCount = letters.filter((entry) => learnedSet.has(entry.slug)).length;

  const filterOptions: { id: FilterId; label: string }[] = [
    { id: "all", label: COPY.filters.all },
    { id: "learned", label: COPY.filters.learned },
    { id: "notLearned", label: COPY.filters.notLearned },
  ];

  return (
    <Container className="pt-28 pb-20 md:pt-32">
      <header className="max-w-3xl">
        <Reveal>
          <p className="font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
            {COPY.page.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-fg md:text-6xl">
            {COPY.page.title}
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-fg-muted">
            {COPY.page.subtitle}
          </p>
        </Reveal>
      </header>

      <div className="mt-8 flex flex-col gap-4 rounded-panel border border-border bg-surface p-4 shadow-card md:flex-row md:items-end md:justify-between md:p-5">
        <div className="w-full md:max-w-sm">
          <label
            htmlFor="dictionary-search"
            className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase"
          >
            {COPY.search.label}
          </label>
          <div className="group/search relative mt-2">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted transition-colors group-focus-within/search:text-signal"
            />
            <input
              id="dictionary-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={COPY.search.placeholder}
              autoComplete="off"
              className="min-h-12 w-full rounded-control border-2 border-border-strong bg-surface-2 pr-11 pl-9 text-base text-fg transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-fg-muted hover:border-fg-muted focus-visible:border-signal focus-visible:bg-surface focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
            />
            {query.length > 0 ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={COPY.search.clear}
                className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-control text-fg-muted hover:bg-surface hover:text-fg focus-visible:outline-3 focus-visible:outline-signal"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div>
          <p
            id="dictionary-filter-label"
            className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase"
          >
            {COPY.filters.label}
          </p>
          <div
            role="group"
            aria-labelledby="dictionary-filter-label"
            className="relative mt-2 grid w-full grid-cols-3 rounded-control border-2 border-border-strong bg-surface-2 p-1 md:w-auto"
          >
            <span
              aria-hidden="true"
              style={{
                transform: `translateX(${filterOptions.findIndex((option) => option.id === filter) * 100}%)`,
              }}
              className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-[0.6rem] bg-ink shadow-card transition-transform duration-300 ease-expo"
            />
            {filterOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={filter === option.id}
                onClick={() => setFilter(option.id)}
                className={cn(
                  "relative z-10 min-h-10 rounded-[0.6rem] px-2 text-xs font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal sm:px-3 sm:text-sm",
                  filter === option.id ? "text-on-ink" : "text-fg-muted hover:text-fg",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-fg-muted">
        <p aria-live="polite">{formatCopy(COPY.page.countLabel, { count: filtered.length })}</p>
        <p>
          {hydrated
            ? formatCopy(COPY.progress.learnedCount, {
                learned: learnedCount,
                total: letters.length,
              })
            : COPY.page.subtitle}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-panel border border-border bg-surface-2 p-8 text-center">
          <p className="font-display text-xl font-bold text-fg">{COPY.empty}</p>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((entry, index) => (
            <li key={entry.slug}>
              <Reveal delay={Math.min(index, 8) * 0.04} className="h-full">
                <LetterCard entry={entry} learned={hydrated && learnedSet.has(entry.slug)} />
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
