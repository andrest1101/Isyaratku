import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/feedback/feedback", () => ({
  fireConfetti: vi.fn(),
  vibrate: vi.fn(),
}));

import { gameConfig } from "@/config/game.config";
import { gameContent } from "@/content/id/game";
import { lettersContent } from "@/content/id/letters";
import { GuessGame } from "@/features/game/ui/guess-game";

const COPY = gameContent;

describe("guess game UI", () => {
  it("shows active and pending modes, then plays through all questions to the result", () => {
    render(<GuessGame letters={lettersContent} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(COPY.page.title);
    expect(
      screen.getByRole("heading", { level: 2, name: COPY.modes.activeTitle }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: COPY.modes.pendingTitle }),
    ).toBeInTheDocument();
    expect(screen.getByText(COPY.modes.pendingBadge)).toBeInTheDocument();
    for (const rule of COPY.start.rules) {
      expect(screen.getByText(rule)).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole("button", { name: COPY.start.action }));

    for (let index = 0; index < gameConfig.questionCount; index += 1) {
      expect(
        screen.getByText(`Soal ${index + 1} dari ${gameConfig.questionCount}`),
      ).toBeInTheDocument();
      const options = screen.getAllByRole("button", { name: /^Pilih huruf / });
      expect(options).toHaveLength(gameConfig.optionCount);
      fireEvent.click(options[0]!);

      const isLast = index === gameConfig.questionCount - 1;
      const next = screen.getByRole("button", {
        name: isLast ? COPY.feedback.finish : COPY.feedback.next,
      });
      expect(next).toBeEnabled();
      fireEvent.click(next);
    }

    expect(screen.getByRole("heading", { level: 2, name: COPY.result.title })).toBeInTheDocument();
    expect(screen.getByText(/dari 100$/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: COPY.result.replay })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: COPY.result.learn })).toHaveAttribute("href", "/learn");
    expect(screen.getByRole("link", { name: COPY.result.dictionary })).toHaveAttribute(
      "href",
      "/dictionary",
    );

    fireEvent.click(screen.getByRole("button", { name: COPY.result.replay }));
    expect(screen.getByText(`Soal 1 dari ${gameConfig.questionCount}`)).toBeInTheDocument();
  });
});
