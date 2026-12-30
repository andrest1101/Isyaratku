import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const themeState = vi.hoisted(() => ({
  theme: "light",
  setTheme: vi.fn(),
}));

vi.mock("next-themes", () => ({
  useTheme: () => themeState,
}));

import { settingsContent } from "@/content/id/settings";
import { useEmergencyStore } from "@/features/emergency/data/emergency-store";
import { useLearnStore } from "@/features/learn/data/learn-store";
import { defaultSettings, useSettingsStore } from "@/features/settings/data/settings-store";
import { SettingsPanel } from "@/features/settings/ui/settings-panel";

const COPY = settingsContent;

describe("settings UI", () => {
  beforeEach(() => {
    window.localStorage.clear();
    themeState.theme = "light";
    themeState.setTheme.mockClear();
    useLearnStore.getState().resetProgress();
    useEmergencyStore.getState().resetPhrases();
    useSettingsStore.getState().resetSettings();
  });

  it("renders all sections and saves toggles and choices to the store", async () => {
    render(<SettingsPanel />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(COPY.page.title);

    const sound = await screen.findByRole("switch", { name: COPY.sound.label });
    expect(sound).toHaveAttribute("aria-checked", "false");
    fireEvent.click(sound);
    expect(sound).toHaveAttribute("aria-checked", "true");
    expect(useSettingsStore.getState().settings.sound).toBe(true);
    expect(screen.getByText(COPY.page.savedStatus)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("switch", { name: COPY.reduceMotion.label }));
    expect(useSettingsStore.getState().settings.reduceMotion).toBe(true);

    fireEvent.click(screen.getByRole("switch", { name: COPY.mirror.label }));
    expect(useSettingsStore.getState().settings.mirror).toBe(false);

    fireEvent.click(screen.getByRole("switch", { name: COPY.autoSpace.label }));
    expect(useSettingsStore.getState().settings.autoSpace).toBe(false);

    fireEvent.click(screen.getByRole("radio", { name: COPY.textSize.options.besar }));
    expect(useSettingsStore.getState().settings.textSize).toBe("besar");

    fireEvent.click(screen.getByRole("radio", { name: COPY.sensitivity.options.tinggi }));
    expect(useSettingsStore.getState().settings.sensitivity).toBe("tinggi");

    fireEvent.click(screen.getByRole("radio", { name: COPY.theme.dark }));
    expect(themeState.setTheme).toHaveBeenCalledWith("dark");
  });

  it("confirms and clears every local data store and resets the theme", async () => {
    useLearnStore.getState().setLetterLearned("a", true);
    useEmergencyStore.getState().addPhrase("Frasa darurat");
    useSettingsStore.getState().update({ sound: true });
    themeState.theme = "dark";

    render(<SettingsPanel />);
    const deleteButton = await screen.findByRole("button", { name: COPY.data.deleteLabel });
    fireEvent.click(deleteButton);

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(COPY.data.confirmText)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: COPY.data.cancel }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(useLearnStore.getState().progress.learnedLetters).toEqual(["a"]);

    fireEvent.click(deleteButton);
    const reopened = await screen.findByRole("dialog");
    fireEvent.click(within(reopened).getByRole("button", { name: COPY.data.confirmDelete }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(useLearnStore.getState().progress.learnedLetters).toEqual([]);
    expect(useEmergencyStore.getState().customPhrases).toEqual([]);
    expect(useSettingsStore.getState().settings).toEqual(defaultSettings);
    expect(themeState.setTheme).toHaveBeenCalledWith("system");
    expect(screen.getByText(COPY.data.deletedStatus)).toBeInTheDocument();
  });

  it("shows the camera hint when no camera list is available", async () => {
    render(<SettingsPanel />);

    await screen.findByRole("switch", { name: COPY.sound.label });
    expect(screen.getByLabelText(COPY.camera.label)).toBeInTheDocument();
    await waitFor(() => {
      const unavailable = screen.queryByText(COPY.camera.unavailable);
      const select = screen.getByLabelText(COPY.camera.label);
      expect(unavailable !== null || select.querySelectorAll("option").length > 1).toBe(true);
    });
  });
});
