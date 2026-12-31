"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

export type SpeechAvailability = "checking" | "available" | "unavailable";

function detectSpeechSupport(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance === "function"
  );
}

function subscribeNoop(): () => void {
  return () => {};
}

function getClientAvailability(): SpeechAvailability {
  return detectSpeechSupport() ? "available" : "unavailable";
}

function getServerAvailability(): SpeechAvailability {
  return "checking";
}

/**
 * TTS memakai `speechSynthesis` bila tersedia. Tidak ada audio otomatis;
 * pengguna harus menekan tombol Baca. Bila tidak didukung, UI menampilkan
 * fallback visual dan teks tetap terbaca di layar.
 */
export function useSpeech(): {
  availability: SpeechAvailability;
  speak: (text: string) => boolean;
  stop: () => void;
} {
  const detected = useSyncExternalStore(
    subscribeNoop,
    getClientAvailability,
    getServerAvailability,
  );
  const [forcedUnavailable, setForcedUnavailable] = useState(false);
  const availability: SpeechAvailability = forcedUnavailable ? "unavailable" : detected;

  useEffect(() => {
    return () => {
      if (detectSpeechSupport()) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Pembersihan suara tidak boleh mengganggu unmount.
        }
      }
    };
  }, []);

  const speak = useCallback((text: string): boolean => {
    if (!detectSpeechSupport()) {
      setForcedUnavailable(true);
      return false;
    }
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      return false;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(trimmed);
      utterance.lang = "id-ID";
      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      setForcedUnavailable(true);
      return false;
    }
  }, []);

  const stop = useCallback((): void => {
    if (!detectSpeechSupport()) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Penghentian suara opsional; abaikan bila API menolak.
    }
  }, []);

  return { availability, speak, stop };
}
