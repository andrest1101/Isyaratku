"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  addCustomPhrase,
  createCustomPhraseId,
  parseCustomPhrases,
  removeCustomPhrase,
  type AddCustomPhraseResult,
  type CustomPhrase,
} from "@/features/emergency/domain/custom-phrases";
import { safeLocalStorage } from "@/lib/storage/safe-storage";

export const EMERGENCY_STORAGE_KEY = "isyaratku-emergency-v1";
export const EMERGENCY_STORAGE_VERSION = 1;

interface EmergencyStoreState {
  customPhrases: CustomPhrase[];
  addPhrase: (text: string) => AddCustomPhraseResult;
  removePhrase: (id: string) => void;
  resetPhrases: () => void;
}

function readPhrases(persisted: unknown): CustomPhrase[] {
  if (typeof persisted === "object" && persisted !== null && "customPhrases" in persisted) {
    return parseCustomPhrases((persisted as { customPhrases?: unknown }).customPhrases);
  }
  return parseCustomPhrases(persisted);
}

export const useEmergencyStore = create<EmergencyStoreState>()(
  persist(
    (set, get) => ({
      customPhrases: [],
      addPhrase: (text) => {
        const existing = get().customPhrases;
        const result = addCustomPhrase(existing, text, createCustomPhraseId(existing));
        if (result.ok) {
          set({ customPhrases: result.phrases });
        }
        return result;
      },
      removePhrase: (id) => {
        set((state) => ({ customPhrases: removeCustomPhrase(state.customPhrases, id) }));
      },
      resetPhrases: () => {
        set({ customPhrases: [] });
      },
    }),
    {
      name: EMERGENCY_STORAGE_KEY,
      version: EMERGENCY_STORAGE_VERSION,
      storage: createJSONStorage(() => ({
        getItem: (name) => safeLocalStorage.getItem(name),
        setItem: (name, value) => {
          safeLocalStorage.setItem(name, value);
        },
        removeItem: (name) => {
          safeLocalStorage.removeItem(name);
        },
      })),
      partialize: (state) => ({ customPhrases: state.customPhrases }),
      merge: (persisted, current) => ({
        ...current,
        customPhrases: readPhrases(persisted),
      }),
      migrate: (persisted) => ({ customPhrases: readPhrases(persisted) }),
      skipHydration: true,
    },
  ),
);
