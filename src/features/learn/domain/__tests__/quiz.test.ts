import { describe, expect, it } from "vitest";

import { learnConfig } from "@/config/learn.config";
import { lettersContent } from "@/content/id/letters";
import { createQuizQuestions, type QuizLetter } from "@/features/learn/domain/quiz";

const letters: QuizLetter[] = lettersContent.map((entry) => ({
  letter: entry.letter,
  slug: entry.slug,
  unit: entry.unit,
  imageSrc: entry.imageSrc,
  imageAlt: entry.imageAlt,
  similarTo: entry.similarTo,
}));

describe("learn quiz domain", () => {
  it("creates three deterministic questions per letter", () => {
    const first = createQuizQuestions("a", letters);
    const second = createQuizQuestions("a", letters);
    expect(first).toHaveLength(learnConfig.quizQuestionCount);
    expect(first).toEqual(second);
    expect(first.map((item) => item.kind)).toEqual([
      "image-to-letter",
      "letter-to-image",
      "image-to-letter",
    ]);
  });

  it("always includes the answer among three unique options", () => {
    for (const letter of letters) {
      const questions = createQuizQuestions(letter.slug, letters);
      expect(questions.length).toBeGreaterThan(0);
      for (const question of questions) {
        expect(question.answerLetter).toBe(letter.letter);
        expect(question.target.slug).toBe(letter.slug);
        expect(question.options).toHaveLength(3);
        expect(new Set(question.options.map((option) => option.letter)).size).toBe(3);
        expect(question.options.map((option) => option.letter)).toContain(letter.letter);
      }
    }
  });

  it("prioritizes similar letters as distractors when available", () => {
    const questions = createQuizQuestions("g", letters);
    for (const question of questions) {
      const optionLetters = question.options.map((option) => option.letter);
      expect(optionLetters).toContain("H");
    }
  });

  it("returns an empty list for unknown letters or tiny pools", () => {
    expect(createQuizQuestions("tidak-ada", letters)).toEqual([]);
    expect(createQuizQuestions("a", letters.slice(0, 2))).toEqual([]);
  });
});
