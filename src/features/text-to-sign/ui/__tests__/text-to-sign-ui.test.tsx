import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { textToSignConfig } from "@/config/text-to-sign.config";
import { textToSignContent } from "@/content/id/text-to-sign";
import { resolveIntervalMs } from "@/features/text-to-sign/domain/sequence";
import { TextToSignStudio } from "@/features/text-to-sign/ui/text-to-sign-studio";
import { formatCopy } from "@/lib/format";

const COPY = textToSignContent;

function sequenceButton(letter: string): HTMLElement {
  return screen.getByRole("button", {
    name: formatCopy(COPY.sequence.letterAria, { letter }),
  });
}

describe("text-to-sign UI", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the empty state and builds a sequence from sanitized input", () => {
    render(<TextToSignStudio />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(COPY.page.title);
    expect(screen.getByText(COPY.stage.emptyTitle)).toBeInTheDocument();

    const input = screen.getByRole("textbox", { name: COPY.input.label });
    fireEvent.change(input, { target: { value: "  ha lo!  " } });
    expect(input).toHaveValue("HA LO ");

    expect(
      screen.getByText(formatCopy(COPY.stage.currentLabel, { current: 1, total: 4 })),
    ).toBeInTheDocument();
    fireEvent.click(sequenceButton("O"));
    expect(
      screen.getByText(formatCopy(COPY.stage.currentLabel, { current: 4, total: 4 })),
    ).toBeInTheDocument();
    expect(
      screen.getByText(formatCopy(COPY.stage.activeLabel, { letter: "O" })),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: COPY.actions.clear }));
    expect(input).toHaveValue("");
    expect(screen.getByText(COPY.stage.emptyTitle)).toBeInTheDocument();
  });

  it("autoplays letters, stops at the last letter, and replays", () => {
    vi.useFakeTimers();
    render(<TextToSignStudio />);

    const input = screen.getByRole("textbox", { name: COPY.input.label });
    fireEvent.change(input, { target: { value: "AB" } });
    fireEvent.click(screen.getByRole("button", { name: COPY.actions.play }));
    expect(screen.getByRole("button", { name: COPY.actions.pause })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(resolveIntervalMs(textToSignConfig.defaultSpeed));
    });
    expect(
      screen.getByText(formatCopy(COPY.stage.currentLabel, { current: 2, total: 2 })),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(resolveIntervalMs(textToSignConfig.defaultSpeed));
    });
    expect(screen.getByText(COPY.stage.done)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: COPY.actions.play })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: COPY.actions.replay }));
    expect(
      screen.getByText(formatCopy(COPY.stage.currentLabel, { current: 1, total: 2 })),
    ).toBeInTheDocument();
  });

  it("announces truncated input beyond the configured limit", () => {
    render(<TextToSignStudio />);
    const input = screen.getByRole("textbox", { name: COPY.input.label });
    fireEvent.change(input, {
      target: { value: "A".repeat(textToSignConfig.maxLetters + 3) },
    });

    expect(
      screen.getByText(formatCopy(COPY.input.truncated, { max: textToSignConfig.maxLetters })),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        formatCopy(COPY.input.countLabel, {
          count: textToSignConfig.maxLetters,
          max: textToSignConfig.maxLetters,
        }),
      ),
    ).toBeInTheDocument();
  });
});
