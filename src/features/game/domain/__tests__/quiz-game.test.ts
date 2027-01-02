import { describe, expect, it } from "vitest";

import { gameConfig } from "@/config/game.config";
import { lettersContent } from "@/content/id/letters";
import {
  calculateScore,
  createGameQuestions,
  isCorrectAnswer,
  pickFeedback,
  resolveQuestionProgress,
  resolveResultTier,
  type GameLetter,
} from "@/features/game/domain/quiz-game";

const readyLetters: GameLetter[] = lettersContent.map((entry) => ({
  letter: entry.letter,
  slug: entry.slug,
  imageSrc: entry.imageSrc,
  imageAlt: entry.imageAlt,
  status: entry.status,
}));

describe("quiz game domain", () => {
  it("creates the configured number of deterministic questions", () => {
    const first = createGameQuestions(readyLetters, { seed: 42 });
    const second = createGameQuestions(readyLetters, { seed: 42 });
    const third = createGameQuestions(readyLetters, { seed: 43 });

    expect(first).toHaveLength(gameConfig.questionCount);
    expect(first).toEqual(second);
    expect(first.map((question) => question.answerLetter)).not.toEqual(
      third.map((question) => question.answerLetter),
    );
  });

  it("uses unique targets and unique options containing the answer", () => {
    const questions = createGameQuestions(readyLetters, { seed: 7, count: 26 });

    expect(new Set(questions.map((question) => question.answerLetter)).size).toBe(26);
    for (const question of questions) {
      expect(question.options).toHaveLength(gameConfig.optionCount);
      expect(new Set(question.options.map((option) => option.letter)).size).toBe(
        gameConfig.optionCount,
      );
      expect(question.options.some((option) => option.letter === question.answerLetter)).toBe(true);
      expect(question.options.every((option) => option.status === "ready")).toBe(true);
    }
  });

  it("returns no questions when the ready pool is too small", () => {
    expect(
      createGameQuestions(readyLetters.slice(0, 3), { seed: 1, optionCount: 4, count: 5 }),
    ).toEqual([]);
    expect(createGameQuestions(readyLetters, { seed: 1, count: 0 })).toEqual([]);
    expect(createGameQuestions(readyLetters, { seed: 1, optionCount: 1 })).toEqual([]);
  });

  it("excludes letters without ready assets", () => {
    const blocked = readyLetters.map((letter, index) =>
      index < 20 ? { ...letter, status: "needs_owner_content" as const } : letter,
    );
    const questions = createGameQuestions(blocked, { seed: 3, count: 5, optionCount: 4 });
    expect(questions).toHaveLength(5);
    for (const question of questions) {
      expect(question.options.every((option) => option.status === "ready")).toBe(true);
    }
  });

  it("checks answers and calculates scores deterministically", () => {
    const questions = createGameQuestions(readyLetters, { seed: 5, count: 4 });
    const first = questions[0];
    expect(first).toBeDefined();
    if (!first) return;

    expect(isCorrectAnswer(first, first.answerLetter)).toBe(true);
    expect(
      isCorrectAnswer(first, first.options.find((o) => o.letter !== first.answerLetter)!.letter),
    ).toBe(false);

    const answers = questions.map((question, index) =>
      index === 0 ? question.answerLetter : index === 1 ? "?" : null,
    );
    const score = calculateScore(questions, answers, 10);
    expect(score).toEqual({ score: 10, correctCount: 1, total: 4, maxScore: 40 });
    expect(calculateScore([], [])).toEqual({ score: 0, correctCount: 0, total: 0, maxScore: 0 });
  });

  it("resolves result tiers from configured ratios", () => {
    expect(resolveResultTier(10, 10)).toBe("high");
    expect(resolveResultTier(8, 10)).toBe("high");
    expect(resolveResultTier(5, 10)).toBe("mid");
    expect(resolveResultTier(4, 10)).toBe("low");
    expect(resolveResultTier(0, 0)).toBe("low");
    expect(resolveResultTier(9, 10, { high: 0.95, mid: 0.6 })).toBe("mid");
  });

  it("derives per-question progress from answers instead of assuming every past question is correct", () => {
    const questions = createGameQuestions(readyLetters, { seed: 5, count: 4 });
    const wrong = questions[0]?.options.find(
      (option) => option.letter !== questions[0]?.answerLetter,
    )?.letter;
    expect(wrong).toBeDefined();

    const progress = resolveQuestionProgress(
      questions,
      [wrong, questions[1]?.answerLetter, null, undefined],
      2,
    );
    expect(progress.map((item) => item.status)).toEqual([
      "incorrect",
      "correct",
      "current",
      "unanswered",
    ]);

    const currentAnswered = resolveQuestionProgress(
      questions,
      [questions[0]?.answerLetter, null, null, null],
      0,
    );
    expect(currentAnswered[0]?.status).toBe("correct");
    expect(currentAnswered[1]?.status).toBe("unanswered");
  });

  it("picks feedback cyclically", () => {
    expect(pickFeedback(["A", "B"], 0)).toBe("A");
    expect(pickFeedback(["A", "B"], 3)).toBe("B");
    expect(pickFeedback(["A", "B"], -1)).toBe("B");
    expect(pickFeedback([], 0)).toBe("");
  });
});
