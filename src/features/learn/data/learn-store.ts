"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  completeLesson as completeLessonInDomain,
  getTodayKey,
} from "@/features/learn/domain/progress";
import {
  createInitialProgress,
  type LearnProgress,
  type LessonCompletionInput,
  type LessonCompletionOutcome,
} from "@/features/learn/domain/types";
import { safeLocalStorage } from "@/lib/storage/safe-storage";

import { parseLearnProgress } from "./learn-progress.schema";

export const LEARN_STORAGE_KEY = "isyaratku-learn-v1";
export const LEARN_STORAGE_VERSION = 1;

interface LearnStoreState {
  progress: LearnProgress;
  completeLesson: (input: LessonCompletionInput, todayKey?: string) => LessonCompletionOutcome;
  setLetterLearned: (slug: string, learned: boolean) => void;
  resetProgress: () => void;
}

function readProgressFromPersisted(persisted: unknown): LearnProgress {
  if (typeof persisted === "object" && persisted !== null && "progress" in persisted) {
    return parseLearnProgress((persisted as { progress?: unknown }).progress);
  }
  return parseLearnProgress(persisted);
}

export const useLearnStore = create<LearnStoreState>()(
  persist(
    (set, get) => ({
      progress: createInitialProgress(),
      completeLesson: (input, todayKey = getTodayKey()) => {
        const result = completeLessonInDomain(get().progress, input, todayKey);
        set({ progress: result.progress });
        return result.outcome;
      },
      setLetterLearned: (slug, learned) => {
        set((state) => {
          const exists = state.progress.learnedLetters.includes(slug);
          if ((learned && exists) || (!learned && !exists)) {
            return state;
          }
          return {
            progress: {
              ...state.progress,
              learnedLetters: learned
                ? [...state.progress.learnedLetters, slug]
                : state.progress.learnedLetters.filter((item) => item !== slug),
            },
          };
        });
      },
      resetProgress: () => {
        set({ progress: createInitialProgress() });
      },
    }),
    {
      name: LEARN_STORAGE_KEY,
      version: LEARN_STORAGE_VERSION,
      storage: createJSONStorage(() => ({
        getItem: (name) => safeLocalStorage.getItem(name),
        setItem: (name, value) => {
          safeLocalStorage.setItem(name, value);
        },
        removeItem: (name) => {
          safeLocalStorage.removeItem(name);
        },
      })),
      partialize: (state) => ({ progress: state.progress }),
      merge: (persisted, current) => ({
        ...current,
        progress: readProgressFromPersisted(persisted),
      }),
      migrate: (persisted, version) => {
        if (version < LEARN_STORAGE_VERSION) {
          return { progress: readProgressFromPersisted(persisted) };
        }
        return { progress: readProgressFromPersisted(persisted) };
      },
      skipHydration: true,
    },
  ),
);
