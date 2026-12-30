"use client";

import { RotateCcw, RotateCw, Volume2, VolumeX, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { emergencyContent } from "@/content/id/emergency";
import { useSpeech } from "@/features/translator/hooks/use-speech";

const COPY = emergencyContent;

export interface EmergencyReaderProps {
  phrase: string;
  onClose: () => void;
}

export function EmergencyReader({ phrase, onClose }: EmergencyReaderProps) {
  const { availability, speak } = useSpeech();
  const [flipped, setFlipped] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const stopReading = useCallback((): void => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Menghentikan suara tidak boleh mengganggu penutupan pembaca.
      }
    }
    setSpeaking(false);
  }, []);

  const handleRead = useCallback((): void => {
    if (speaking) {
      stopReading();
      return;
    }
    const ok = speak(phrase);
    setSpeaking(ok);
  }, [phrase, speak, speaking, stopReading]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Pembersihan suara saat unmount.
        }
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        stopReading();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, stopReading]);

  const closeReader = (): void => {
    stopReading();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={COPY.reader.title}
      className="fixed inset-0 z-50 flex flex-col bg-bg text-fg"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 md:px-6">
        <div>
          <p className="font-mono text-label tracking-[0.14em] text-fg-muted uppercase">
            {COPY.reader.title}
          </p>
          <p className="text-sm text-fg-muted" aria-live="polite">
            {speaking ? COPY.reader.speakingStatus : COPY.reader.hint}
          </p>
        </div>
        <Button variant="secondary" size="md" magnetic={false} onClick={closeReader}>
          <X aria-hidden="true" className="size-4" />
          {COPY.actions.close}
        </Button>
      </div>

      <div className="flex flex-1 items-center justify-center overflow-y-auto px-5 py-8 md:px-10">
        <p
          className="mx-auto max-w-5xl text-center font-display text-4xl leading-tight font-extrabold tracking-tight text-fg transition-transform duration-300 md:text-6xl lg:text-7xl"
          style={flipped ? { transform: "rotate(180deg)" } : undefined}
        >
          {phrase}
        </p>
      </div>

      {flipped ? (
        <p className="px-4 pb-2 text-center text-sm text-fg-muted" aria-live="polite">
          {COPY.reader.flippedHint}
        </p>
      ) : null}

      {availability === "unavailable" ? (
        <p className="mx-4 mb-3 rounded-control border border-border bg-surface-2 px-4 py-3 text-center text-sm text-fg-muted md:mx-auto md:max-w-xl">
          {COPY.reader.unsupported}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border bg-surface px-4 py-4 md:px-6">
        <Button
          variant="primary"
          magnetic={false}
          onClick={handleRead}
          disabled={availability === "unavailable"}
        >
          {speaking ? (
            <VolumeX aria-hidden="true" className="size-4" />
          ) : (
            <Volume2 aria-hidden="true" className="size-4" />
          )}
          {speaking ? COPY.actions.stopRead : COPY.actions.read}
        </Button>
        <Button
          variant="secondary"
          magnetic={false}
          onClick={() => setFlipped((current) => !current)}
          aria-pressed={flipped}
        >
          {flipped ? (
            <RotateCcw aria-hidden="true" className="size-4" />
          ) : (
            <RotateCw aria-hidden="true" className="size-4" />
          )}
          {flipped ? COPY.actions.unflip : COPY.actions.flip}
        </Button>
      </div>
    </div>
  );
}
