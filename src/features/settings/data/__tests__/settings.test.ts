import { beforeEach, describe, expect, it } from "vitest";

import { useEmergencyStore } from "@/features/emergency/data/emergency-store";
import { useLearnStore } from "@/features/learn/data/learn-store";
import { clearAllLocalData } from "@/features/settings/data/clear-all-data";
import {
  defaultSettings,
  parseAppSettings,
  useSettingsStore,
} from "@/features/settings/data/settings-store";

describe("settings storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useLearnStore.getState().resetProgress();
    useEmergencyStore.getState().resetPhrases();
    useSettingsStore.getState().resetSettings();
  });

  it("falls back to defaults for corrupt settings", () => {
    expect(parseAppSettings(null)).toEqual(defaultSettings);
    expect(parseAppSettings({ sound: "ya" })).toEqual(defaultSettings);
    expect(parseAppSettings({ ...defaultSettings, textSize: "raksasa" })).toEqual(defaultSettings);
  });

  it("accepts partial persisted settings only when the full shape is valid", () => {
    const parsed = parseAppSettings({
      ...defaultSettings,
      reduceMotion: true,
      sound: true,
      textSize: "besar",
      sensitivity: "tinggi",
      mirror: false,
    });
    expect(parsed).toMatchObject({
      reduceMotion: true,
      sound: true,
      textSize: "besar",
      sensitivity: "tinggi",
      mirror: false,
    });
    expect(parseAppSettings({ ...defaultSettings, extra: "abaikan" })).toMatchObject(
      defaultSettings,
    );
  });

  it("updates settings deterministically and resets them", () => {
    useSettingsStore.getState().update({ sound: true, textSize: "sangat-besar" });
    expect(useSettingsStore.getState().settings).toMatchObject({
      sound: true,
      textSize: "sangat-besar",
      sensitivity: "sedang",
    });

    useSettingsStore.getState().resetSettings();
    expect(useSettingsStore.getState().settings).toEqual(defaultSettings);
  });

  it("clears every local IsyaratKu key and resets all stores", () => {
    useLearnStore.getState().setLetterLearned("a", true);
    useEmergencyStore.getState().addPhrase("Frasa darurat");
    useSettingsStore.getState().update({ sound: true });
    window.localStorage.setItem("isyaratku-learn-v1", "{}");
    window.localStorage.setItem("isyaratku-settings-v1", "{}");
    window.localStorage.setItem("isyaratku-emergency-v1", "{}");
    window.localStorage.setItem("theme", "dark");
    window.localStorage.setItem("kunci-lain", "tetap");

    clearAllLocalData();

    expect(useLearnStore.getState().progress.learnedLetters).toEqual([]);
    expect(useEmergencyStore.getState().customPhrases).toEqual([]);
    expect(useSettingsStore.getState().settings).toEqual(defaultSettings);
    expect(window.localStorage.getItem("isyaratku-learn-v1")).toBeNull();
    expect(window.localStorage.getItem("isyaratku-settings-v1")).toBeNull();
    expect(window.localStorage.getItem("isyaratku-emergency-v1")).toBeNull();
    expect(window.localStorage.getItem("theme")).toBeNull();
    expect(window.localStorage.getItem("kunci-lain")).toBe("tetap");
  });
});
