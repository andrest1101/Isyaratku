import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ConfidenceMeter } from "../confidence-meter";
import { ModelStatusNotice } from "../model-status-notice";
import { ResultPanel } from "../result-panel";
import { TranslatorSettings } from "../translator-settings";

const panelHandlers = {
  onSpace: vi.fn(),
  onBackspace: vi.fn(),
  onClear: vi.fn(),
  onCopy: vi.fn(),
  onRead: vi.fn(),
};

function renderResultPanel(overrides: Partial<Parameters<typeof ResultPanel>[0]> = {}) {
  return render(
    <ResultPanel
      text="HALO"
      announcement={{ id: 1, type: "letter", value: "O" }}
      copied={false}
      copyFailed={false}
      predictionFailed={false}
      speechAvailability="available"
      {...panelHandlers}
      {...overrides}
    />,
  );
}

describe("ResultPanel", () => {
  it("shows the empty copy and disables actions when there is no text", () => {
    renderResultPanel({ text: "", announcement: null });

    expect(screen.getByText("Hurufnya akan muncul di sini.")).toBeInTheDocument();
    for (const name of ["Spasi", "Hapus", "Bersihkan", "Salin", "Baca"]) {
      expect(screen.getByRole("button", { name })).toBeDisabled();
    }
  });

  it("shows committed text, announces the letter, and wires all actions", () => {
    renderResultPanel();

    expect(screen.getByText("HALO")).toBeInTheDocument();
    expect(screen.getByTestId("translator-announcement")).toHaveTextContent("Huruf O ditambahkan.");

    fireEvent.click(screen.getByRole("button", { name: "Spasi" }));
    fireEvent.click(screen.getByRole("button", { name: "Hapus" }));
    fireEvent.click(screen.getByRole("button", { name: "Bersihkan" }));
    fireEvent.click(screen.getByRole("button", { name: "Salin" }));
    fireEvent.click(screen.getByRole("button", { name: "Baca" }));

    expect(panelHandlers.onSpace).toHaveBeenCalledTimes(1);
    expect(panelHandlers.onBackspace).toHaveBeenCalledTimes(1);
    expect(panelHandlers.onClear).toHaveBeenCalledTimes(1);
    expect(panelHandlers.onCopy).toHaveBeenCalledTimes(1);
    expect(panelHandlers.onRead).toHaveBeenCalledTimes(1);
  });

  it("announces automatic spaces and shows copy/tts/prediction feedback", () => {
    renderResultPanel({
      announcement: { id: 2, type: "space", value: " " },
      copied: true,
      copyFailed: true,
      predictionFailed: true,
      speechAvailability: "unavailable",
    });

    expect(screen.getByTestId("translator-announcement")).toHaveTextContent("Spasi ditambahkan.");
    expect(screen.getByRole("button", { name: "Tersalin" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Baca" })).toBeDisabled();
    expect(
      screen.getByText("Teks belum bisa disalin. Pilih dan salin manual."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Prediksi sedang bermasalah. Tetap arahkan tanganmu ke kamera."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Perangkatmu belum mendukung suara. Kamu tetap bisa membaca teksnya di layar.",
      ),
    ).toBeInTheDocument();
  });

  it("keeps all result actions together, left-aligned directly under the result box", () => {
    renderResultPanel();

    const actions = screen.getByTestId("result-actions");
    expect(actions).toHaveClass("flex", "flex-wrap");
    expect(actions).not.toHaveClass("justify-end");
    expect(actions.querySelector(".ml-auto")).not.toBeInTheDocument();
    const buttons = within(actions).getAllByRole("button");
    expect(buttons.map((button) => button.textContent?.trim())).toEqual([
      "Spasi",
      "Hapus",
      "Bersihkan",
      "Salin",
      "Baca",
    ]);
  });

  it("disables manual space when the text already ends with a space", () => {
    renderResultPanel({ text: "HALO " });
    expect(screen.getByRole("button", { name: "Spasi" })).toBeDisabled();
  });
});

describe("ConfidenceMeter", () => {
  it("shows the idle state when there is no prediction", () => {
    render(<ConfidenceMeter prediction={null} />);
    expect(screen.getByText("Belum ada prediksi")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });

  it.each([
    [{ label: "H", confidence: 0.92 }, "H", "92%", "Yakin"],
    [{ label: "A", confidence: 0.7 }, "A", "70%", "Ragu"],
    [{ label: "B", confidence: 0.3 }, "B", "30%", "Tidak yakin"],
    [{ label: "netral", confidence: 0.95 }, "Bukan abjad", "95%", "Yakin"],
  ])("shows label, percent, and text level for %o", (prediction, label, percent, level) => {
    render(<ConfidenceMeter prediction={prediction} />);
    expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByText(percent)).toBeInTheDocument();
    expect(screen.getByText(level)).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuetext",
      `${percent} ${level}`,
    );
  });
});

describe("ModelStatusNotice", () => {
  it("explains honestly when the production model is unavailable", () => {
    render(<ModelStatusNotice model={{ status: "unavailable" }} onRetry={vi.fn()} />);

    expect(screen.getByText("Model produksi belum tersedia")).toBeInTheDocument();
    expect(screen.getByText(/huruf belum bisa dikenali/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Coba lagi" })).not.toBeInTheDocument();
  });

  it("offers retry on model error and shows loading and ready states", () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <ModelStatusNotice model={{ status: "error" }} onRetry={onRetry} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(<ModelStatusNotice model={{ status: "loading" }} onRetry={onRetry} />);
    expect(screen.getByText("Menyiapkan pengenal abjad di perangkat…")).toBeInTheDocument();

    const readyMeta = {
      modelVersion: "prod-1",
      signSystem: "bisindo" as const,
      featureSpecVersion: "1.0-pilot",
      inputDim: 131,
      outputDim: 1,
      outputLabels: ["A"],
      trainingAllowed: true as const,
      notForProduction: false as const,
      labelsReviewed: true as const,
      signerCount: 3,
      datasetSha256: "c".repeat(64),
    };
    rerender(
      <ModelStatusNotice
        model={{
          status: "ready",
          classifier: {
            predict: vi.fn(),
            meta: readyMeta,
            dispose: vi.fn(),
          },
          meta: readyMeta,
        }}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText("Pengenal abjad siap dipakai.")).toBeInTheDocument();
    expect(screen.getByText("prod-1")).toBeInTheDocument();
  });
});

describe("TranslatorSettings", () => {
  it("toggles sensitivity, mirror, tips, and shortcuts with accessible states", () => {
    const onSensitivityChange = vi.fn();
    const onMirrorChange = vi.fn();
    const onToggleTips = vi.fn();
    const onToggleShortcuts = vi.fn();

    const { rerender } = render(
      <TranslatorSettings
        sensitivity="sedang"
        onSensitivityChange={onSensitivityChange}
        devices={[]}
        selectedDeviceId=""
        onSelectDevice={vi.fn()}
        mirror
        onMirrorChange={onMirrorChange}
        showTips={false}
        onToggleTips={onToggleTips}
        showShortcuts={false}
        onToggleShortcuts={onToggleShortcuts}
      />,
    );

    expect(screen.getByRole("button", { name: "Sedang" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/Rendah: lebih sedikit salah/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tinggi" }));
    expect(onSensitivityChange).toHaveBeenCalledWith("tinggi");

    fireEvent.click(screen.getByRole("checkbox", { name: "Cerminkan kamera" }));
    expect(onMirrorChange).toHaveBeenCalledWith(false);

    fireEvent.click(screen.getByRole("button", { name: /Agar tangan terlihat jelas/ }));
    expect(onToggleTips).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /Pintasan keyboard/ }));
    expect(onToggleShortcuts).toHaveBeenCalledTimes(1);

    rerender(
      <TranslatorSettings
        sensitivity="sedang"
        onSensitivityChange={onSensitivityChange}
        devices={[]}
        selectedDeviceId=""
        onSelectDevice={vi.fn()}
        mirror
        onMirrorChange={onMirrorChange}
        showTips
        onToggleTips={onToggleTips}
        showShortcuts
        onToggleShortcuts={onToggleShortcuts}
      />,
    );
    expect(screen.getByText(/Latar polos membantu/)).toBeInTheDocument();
    expect(screen.getByText("Tambah spasi")).toBeInTheDocument();
    expect(screen.getByText("Hapus huruf terakhir")).toBeInTheDocument();
    expect(screen.getByText("Salin teks")).toBeInTheDocument();
  });
});
