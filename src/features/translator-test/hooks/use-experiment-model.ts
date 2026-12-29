"use client";

import { useEffect, useState } from "react";

import {
  loadExperimentModel,
  type LoadedExperimentModel,
} from "@/features/translator-test/data/experiment-model";

export function useExperimentModel() {
  const [model, setModel] = useState<LoadedExperimentModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let loaded: LoadedExperimentModel | null = null;

    void loadExperimentModel()
      .then((result) => {
        loaded = result;
        if (cancelled) {
          result.model.dispose();
          return;
        }
        setModel(result);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setFailed(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
      loaded?.model.dispose();
    };
  }, []);

  return { model, loading, failed };
}
