import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/feedback/feedback", () => ({
  fireConfetti: vi.fn(),
  vibrate: vi.fn(),
}));

import { gameConfig } from "@/config/game.config";
import { gameContent } from "@/content/id/game";
import { lettersContent } from "@/content/id/letters";
import { createGameQuestions } from "@/features/game/domain/quiz-game";
import { GuessGame } from "@/features/game/ui/guess-game";

const COPY = gameContent;

describe("guess game UI", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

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

  it("marks a past wrong answer as incorrect and a past correct answer as correct", () => {
    const fixedNow = 123456;
    vi.spyOn(Date, "now").mockReturnValue(fixedNow);
    const expectedSeed = (1 + 1 + (fixedNow % 100_000)) % 2_147_483_647;
    const questions = createGameQuestions(lettersContent, { seed: expectedSeed });

    render(<GuessGame letters={lettersContent} />);
    fireEvent.click(screen.getByRole("button", { name: COPY.start.action }));

    const first = questions[0];
    const second = questions[1];
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    if (!first || !second) {
      return;
    }

    const wrong = first.options.find((option) => option.letter !== first.answerLetter);
    expect(wrong).toBeDefined();
    if (!wrong) {
      return;
    }

    fireEvent.click(screen.getByRole("button", { name: `Pilih huruf ${wrong.letter}` }));

    const progress = screen.getByRole("list", { name: COPY.question.progressLabel });
    let segments = within(progress).getAllByRole("listitem");
    expect(segments[0]).toHaveAttribute("data-status", "incorrect");
    expect(segments[0]).toHaveAccessibleName("Soal 1: Belum tepat");
    expect(segments[0]?.querySelector("span")).toHaveClass("bg-danger");
    expect(segments[1]).toHaveAttribute("data-status", "unanswered");
    expect(segments[1]?.querySelector("span")).toHaveClass("bg-border");

    fireEvent.click(screen.getByRole("button", { name: COPY.feedback.next }));
    segments = within(screen.getByRole("list", { name: COPY.question.progressLabel })).getAllByRole(
      "listitem",
    );
    expect(segments[1]).toHaveAttribute("data-status", "current");
    expect(segments[1]?.querySelector("span")).toHaveClass("bg-signal");

    fireEvent.click(screen.getByRole("button", { name: `Pilih huruf ${second.answerLetter}` }));

    segments = within(screen.getByRole("list", { name: COPY.question.progressLabel })).getAllByRole(
      "listitem",
    );
    expect(segments[0]).toHaveAttribute("data-status", "incorrect");
    expect(segments[0]?.querySelector("span")).toHaveClass("bg-danger");
    expect(segments[1]).toHaveAttribute("data-status", "correct");
    expect(segments[1]).toHaveAccessibleName("Soal 2: Benar");
    expect(segments[1]?.querySelector("span")).toHaveClass("bg-success");
    expect(screen.getByText(COPY.question.correctLabel)).toBeInTheDocument();
    expect(screen.getByText(COPY.question.wrongLabel)).toBeInTheDocument();
  });
});
