import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { emergencyContent } from "@/content/id/emergency";
import { useEmergencyStore } from "@/features/emergency/data/emergency-store";
import { EmergencyBoard } from "@/features/emergency/ui/emergency-board";
import { EmergencyReader } from "@/features/emergency/ui/emergency-reader";

const COPY = emergencyContent;

describe("emergency card UI", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useEmergencyStore.getState().resetPhrases();
  });

  it("shows default phrases, the 112 number as text, and honest TTS fallback", async () => {
    render(<EmergencyBoard />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(COPY.page.title);
    expect(screen.getByText(COPY.page.numberValue)).toBeInTheDocument();
    expect(screen.getByText(COPY.page.numberNote)).toBeInTheDocument();
    for (const phrase of COPY.phrases) {
      expect(screen.getByText(phrase.text)).toBeInTheDocument();
    }
    await waitFor(() => {
      expect(screen.getByLabelText(COPY.custom.inputLabel)).toBeEnabled();
    });
    expect(screen.getByText(COPY.sections.customEmpty)).toBeInTheDocument();
    expect(screen.getByText(COPY.reader.unsupported)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: COPY.actions.read })[0]).toBeDisabled();
  });

  it("adds, validates, and removes custom phrases", async () => {
    render(<EmergencyBoard />);
    const input = screen.getByLabelText(COPY.custom.inputLabel);
    await waitFor(() => {
      expect(input).toBeEnabled();
    });

    fireEvent.click(screen.getByRole("button", { name: COPY.actions.add }));
    expect(screen.getByRole("alert")).toHaveTextContent(COPY.custom.empty);

    fireEvent.change(input, { target: { value: "  Tolong panggil polisi.  " } });
    fireEvent.click(screen.getByRole("button", { name: COPY.actions.add }));

    expect(await screen.findByText("Tolong panggil polisi.")).toBeInTheDocument();
    expect(screen.getByText(COPY.custom.savedStatus)).toBeInTheDocument();
    expect(useEmergencyStore.getState().customPhrases).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Hapus frasa: Tolong panggil polisi." }));
    expect(screen.queryByText("Tolong panggil polisi.")).not.toBeInTheDocument();
    expect(screen.getByText(COPY.custom.deletedStatus)).toBeInTheDocument();
    expect(screen.getByText(COPY.sections.customEmpty)).toBeInTheDocument();
  });

  it("opens the fullscreen reader, flips it, and closes on Escape", async () => {
    render(<EmergencyBoard />);

    const firstPhrase = COPY.phrases[0]!;
    fireEvent.click(screen.getAllByRole("button", { name: COPY.actions.openFullscreen })[0]!);

    const dialog = screen.getByRole("dialog", { name: COPY.reader.title });
    expect(within(dialog).getByText(firstPhrase.text)).toBeInTheDocument();
    expect(dialog.querySelector("p[style*='rotate(180deg)']")).toBeNull();

    const flip = within(dialog).getByRole("button", { name: COPY.actions.flip });
    expect(flip).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(flip);
    expect(within(dialog).getByRole("button", { name: COPY.actions.unflip })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(dialog).getByText(COPY.reader.flippedHint)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("locks body scroll in the reader and closes from the button", () => {
    const onClose = vi.fn();
    const { unmount } = render(<EmergencyReader phrase="Tolong bantu saya." onClose={onClose} />);

    expect(screen.getByRole("dialog")).toHaveTextContent("Tolong bantu saya.");
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByRole("button", { name: COPY.actions.read })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: COPY.actions.close }));
    expect(onClose).toHaveBeenCalledTimes(1);

    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("shows remaining privacy/status copy for stored phrases", async () => {
    useEmergencyStore.getState().addPhrase("Saya butuh bantuan.");
    render(<EmergencyBoard />);

    expect(await screen.findByText("Saya butuh bantuan.")).toBeInTheDocument();
    expect(screen.queryByText(COPY.sections.customEmpty)).not.toBeInTheDocument();
  });
});
