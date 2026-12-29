"use client";

import { useCallback, useEffect, useState } from "react";

import { loadProductionClassifier, type ProductionClassifier } from "@/lib/ml/classifier";
import type { ClassifierMeta } from "@/lib/ml/classifier-meta";

export type ModelClassifierState =
  | { status: "loading" }
  | { status: "ready"; classifier: ProductionClassifier; meta: ClassifierMeta }
  | { status: "unavailable" }
  | { status: "error" };

export interface ModelClassifierController {
  model: ModelClassifierState;
  retry: () => void;
}

/**
 * Memuat classifier produksi sekali saat halaman dibuka. Tidak ada fallback ke
 * model pilot: jika `meta.json` tidak ada, state menjadi `unavailable`.
 */
export function useModelClassifier(): ModelClassifierController {
  const [attempt, setAttempt] = useState(0);
  const [model, setModel] = useState<ModelClassifierState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    let loaded: ProductionClassifier | null = null;

    void loadProductionClassifier()
      .then((result) => {
        if (cancelled) {
          if (result.status === "ready") {
            result.classifier.dispose();
          }
          return;
        }
        if (result.status === "ready") {
          loaded = result.classifier;
          setModel({ status: "ready", classifier: result.classifier, meta: result.meta });
        } else {
          setModel({ status: result.status });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setModel({ status: "error" });
        }
      });

    return () => {
      cancelled = true;
      loaded?.dispose();
      loaded = null;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setModel({ status: "loading" });
    setAttempt((current) => current + 1);
  }, []);

  return { model, retry };
}
