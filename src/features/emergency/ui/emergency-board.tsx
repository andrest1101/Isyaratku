"use client";

import { AlertTriangle, Maximize2, Phone, Plus, ShieldCheck, Trash2, Volume2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { emergencyConfig } from "@/config/emergency.config";
import { emergencyContent } from "@/content/id/emergency";
import { useEmergencyStore } from "@/features/emergency/data/emergency-store";
import { useEmergencyHydrated } from "@/features/emergency/hooks/use-emergency-hydrated";
import { useSpeech } from "@/features/translator/hooks/use-speech";
import { formatCopy } from "@/lib/format";

import { EmergencyReader } from "./emergency-reader";

const COPY = emergencyContent;

export function EmergencyBoard() {
  const hydrated = useEmergencyHydrated();
  const customPhrases = useEmergencyStore((state) => state.customPhrases);
  const addPhrase = useEmergencyStore((state) => state.addPhrase);
  const removePhrase = useEmergencyStore((state) => state.removePhrase);
  const { availability, speak } = useSpeech();

  const [activePhrase, setActivePhrase] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const hasCustom = customPhrases.length > 0;
  const limitReached = customPhrases.length >= emergencyConfig.customMaxCount;

  const handleQuickRead = (text: string): void => {
    const ok = speak(text);
    if (!ok) return;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const result = addPhrase(draft);
    if (!result.ok) {
      if (result.reason === "empty") {
        setFormError(COPY.custom.empty);
      } else if (result.reason === "too-long") {
        setFormError(formatCopy(COPY.custom.tooLong, { max: emergencyConfig.customMaxLength }));
      } else {
        setFormError(formatCopy(COPY.custom.limitReached, { max: emergencyConfig.customMaxCount }));
      }
      setStatus(null);
      return;
    }
    setDraft("");
    setFormError(null);
    setStatus(COPY.custom.savedStatus);
  };

  const handleDelete = (id: string): void => {
    removePhrase(id);
    setStatus(COPY.custom.deletedStatus);
  };

  return (
    <Container className="pt-28 pb-20 md:pt-32">
      <Reveal as="header" variant="slide-right" className="max-w-3xl">
        <p className="font-mono text-label font-medium tracking-[0.14em] text-fg-muted uppercase">
          {COPY.page.eyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-fg md:text-6xl">
          {COPY.page.title}
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-fg-muted">{COPY.page.subtitle}</p>
      </Reveal>

      <Reveal variant="fade" delay={0.05} className="mt-6 flex flex-wrap items-center gap-3">
        <p className="flex items-center gap-2 rounded-pill border border-border bg-surface-2 px-4 py-2 text-sm text-fg-muted">
          <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
          {COPY.page.note}
        </p>
      </Reveal>

      <Reveal
        as="section"
        variant="scale"
        delay={0.08}
        aria-labelledby="emergency-number-heading"
        className="mt-8 flex flex-col gap-4 rounded-panel border-2 border-ink bg-signal p-5 text-on-signal shadow-hard sm:flex-row sm:items-center sm:justify-between md:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-control border-2 border-ink bg-surface text-fg"
          >
            <Phone className="size-5" />
          </span>
          <div>
            <h2
              id="emergency-number-heading"
              className="font-mono text-label tracking-[0.14em] uppercase"
            >
              {COPY.page.numberLabel}
            </h2>
            <p className="font-display text-5xl font-extrabold tracking-tight">
              {COPY.page.numberValue}
            </p>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-on-signal/85">
              {COPY.page.numberNote}
            </p>
          </div>
        </div>
      </Reveal>

      <section className="mt-10" aria-labelledby="default-phrases-heading">
        <Reveal variant="slide-right">
          <h2
            id="default-phrases-heading"
            className="font-display text-2xl font-extrabold tracking-tight text-fg md:text-3xl"
          >
            {COPY.sections.defaultTitle}
          </h2>
        </Reveal>

        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {COPY.phrases.map((phrase, index) => (
            <Reveal
              as="li"
              key={phrase.id}
              variant="rise"
              delay={Math.min(index, 6) * 0.05}
              className="flex flex-col justify-between gap-4 rounded-panel border border-border bg-surface p-5 shadow-card transition-[border-color,transform,box-shadow] duration-300 ease-expo hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lift"
            >
              <p className="font-display text-xl leading-snug font-bold text-fg md:text-2xl">
                {phrase.text}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  magnetic={false}
                  onClick={() => setActivePhrase(phrase.text)}
                >
                  <Maximize2 aria-hidden="true" className="size-4" />
                  {COPY.actions.openFullscreen}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  magnetic={false}
                  disabled={availability === "unavailable"}
                  onClick={() => handleQuickRead(phrase.text)}
                >
                  <Volume2 aria-hidden="true" className="size-4" />
                  {COPY.actions.read}
                </Button>
              </div>
            </Reveal>
          ))}
        </ul>

        {availability === "unavailable" ? (
          <p className="mt-4 flex items-start gap-2 rounded-control border border-border bg-surface-2 px-4 py-3 text-sm text-fg-muted">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{COPY.reader.unsupported}</span>
          </p>
        ) : null}
      </section>

      <section className="mt-12" aria-labelledby="custom-phrases-heading">
        <Reveal variant="slide-right">
          <h2
            id="custom-phrases-heading"
            className="font-display text-2xl font-extrabold tracking-tight text-fg md:text-3xl"
          >
            {COPY.sections.customTitle}
          </h2>
        </Reveal>

        <Reveal variant="rise" delay={0.06}>
          <form
            onSubmit={handleSubmit}
            className="mt-4 rounded-panel border border-border bg-surface p-5 shadow-card"
            noValidate
          >
            <h3 className="font-display text-xl font-bold text-fg">{COPY.custom.formTitle}</h3>
            <label
              htmlFor="custom-phrase-input"
              className="mt-4 block font-mono text-label tracking-[0.14em] text-fg-muted uppercase"
            >
              {COPY.custom.inputLabel}
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex-1">
                <input
                  id="custom-phrase-input"
                  type="text"
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder={COPY.custom.placeholder}
                  disabled={!hydrated || limitReached}
                  aria-invalid={formError ? true : undefined}
                  aria-describedby="custom-phrase-help"
                  maxLength={emergencyConfig.customMaxLength}
                  className="min-h-12 w-full rounded-control border-2 border-border-strong bg-surface-2 px-3 text-base text-fg transition-[border-color,box-shadow] duration-200 placeholder:text-fg-muted hover:border-fg-muted focus-visible:border-signal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal disabled:opacity-60"
                />
                <p id="custom-phrase-help" className="mt-2 text-xs text-fg-muted">
                  {limitReached
                    ? formatCopy(COPY.custom.limitReached, { max: emergencyConfig.customMaxCount })
                    : formatCopy(COPY.custom.maxLengthNote, {
                        max: emergencyConfig.customMaxLength,
                      })}
                </p>
                {formError ? (
                  <p role="alert" className="mt-2 text-sm font-medium text-danger">
                    {formError}
                  </p>
                ) : null}
              </div>
              <Button type="submit" magnetic={false} disabled={!hydrated || limitReached}>
                <Plus aria-hidden="true" className="size-4" />
                {COPY.actions.add}
              </Button>
            </div>
          </form>
        </Reveal>

        <p aria-live="polite" className="mt-3 min-h-6 text-sm text-success">
          {status}
        </p>

        {!hydrated ? (
          <p className="mt-4 text-sm text-fg-muted">{COPY.sections.customEmpty}</p>
        ) : !hasCustom ? (
          <p className="mt-4 rounded-panel border border-dashed border-border bg-surface-2 p-6 text-center text-sm text-fg-muted">
            {COPY.sections.customEmpty}
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {customPhrases.map((phrase, index) => (
              <Reveal
                as="li"
                key={phrase.id}
                variant="rise"
                delay={Math.min(index, 6) * 0.05}
                className="flex flex-col justify-between gap-4 rounded-panel border border-border bg-surface p-5 shadow-card"
              >
                <p className="font-display text-xl leading-snug font-bold text-fg md:text-2xl">
                  {phrase.text}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    magnetic={false}
                    onClick={() => setActivePhrase(phrase.text)}
                  >
                    <Maximize2 aria-hidden="true" className="size-4" />
                    {COPY.actions.openFullscreen}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    magnetic={false}
                    disabled={availability === "unavailable"}
                    onClick={() => handleQuickRead(phrase.text)}
                  >
                    <Volume2 aria-hidden="true" className="size-4" />
                    {COPY.actions.read}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    magnetic={false}
                    aria-label={formatCopy(COPY.actions.deleteCustom, { phrase: phrase.text })}
                    onClick={() => handleDelete(phrase.id)}
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    {COPY.actions.delete}
                  </Button>
                </div>
              </Reveal>
            ))}
          </ul>
        )}
      </section>

      {activePhrase ? (
        <EmergencyReader phrase={activePhrase} onClose={() => setActivePhrase(null)} />
      ) : null}
    </Container>
  );
}
