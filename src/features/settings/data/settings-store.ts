"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { z } from "zod";

import { safeLocalStorage } from "@/lib/storage/safe-storage";

export const SETTINGS_STORAGE_KEY = "isyaratku-settings-v1";
export const SETTINGS_STORAGE_VERSION = 1;

export const textSizeIds = ["normal", "besar", "sangat-besar"] as const;
export const sensitivityIds = ["rendah", "sedang", "tinggi"] as const;

export type TextSize = (typeof textSizeIds)[number];
export type SettingsSensitivity = (typeof sensitivityIds)[number];

export interface AppSettings {
  reduceMotion: boolean;
  sound: boolean;
  textSize: TextSize;
  sensitivity: SettingsSensitivity;
  cameraDeviceId: string;
  mirror: boolean;
  autoSpace: boolean;
}

export const defaultSettings: AppSettings = {
  reduceMotion: false,
  sound: false,
  textSize: "normal",
  sensitivity: "sedang",
  cameraDeviceId: "",
  mirror: true,
  autoSpace: true,
};

export const appSettingsSchema = z.object({
  reduceMotion: z.boolean(),
  sound: z.boolean(),
  textSize: z.enum(textSizeIds),
  sensitivity: z.enum(sensitivityIds),
  cameraDeviceId: z.string(),
  mirror: z.boolean(),
  autoSpace: z.boolean(),
});

export function parseAppSettings(value: unknown): AppSettings {
  const parsed = appSettingsSchema.safeParse(value);
  if (!parsed.success) {
    return { ...defaultSettings };
  }
  return parsed.data;
}

interface SettingsStoreState {
  settings: AppSettings;
  update: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsStoreState>()(
  persist(
    (set) => ({
      settings: { ...defaultSettings },
      update: (patch) => {
        set((state) => ({
          settings: parseAppSettings({ ...state.settings, ...patch }),
        }));
      },
      resetSettings: () => {
        set({ settings: { ...defaultSettings } });
      },
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      version: SETTINGS_STORAGE_VERSION,
      storage: createJSONStorage(() => ({
        getItem: (name) => safeLocalStorage.getItem(name),
        setItem: (name, value) => {
          safeLocalStorage.setItem(name, value);
        },
        removeItem: (name) => {
          safeLocalStorage.removeItem(name);
        },
      })),
      partialize: (state) => ({ settings: state.settings }),
      merge: (persisted, current) => {
        if (typeof persisted === "object" && persisted !== null && "settings" in persisted) {
          return {
            ...current,
            settings: parseAppSettings((persisted as { settings?: unknown }).settings),
          };
        }
        return { ...current, settings: parseAppSettings(persisted) };
      },
      migrate: (persisted) => {
        if (typeof persisted === "object" && persisted !== null && "settings" in persisted) {
          return {
            settings: parseAppSettings((persisted as { settings?: unknown }).settings),
          };
        }
        return { settings: parseAppSettings(persisted) };
      },
      skipHydration: true,
    },
  ),
);
