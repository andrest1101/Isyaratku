import { learnConfig } from "@/config/learn.config";

export interface QuizLetter {
  letter: string;
  slug: string;
  unit: number;
  imageSrc: string;
  imageAlt: string;
  similarTo?: readonly string[];
}

export type QuizQuestionKind = "image-to-letter" | "letter-to-image";

export interface QuizQuestion {
  id: string;
  kind: QuizQuestionKind;
  target: QuizLetter;
  options: QuizLetter[];
  answerLetter: string;
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = result[index];
    const swap = result[swapIndex];
    if (current !== undefined && swap !== undefined) {
      result[index] = swap;
      result[swapIndex] = current;
    }
  }
  return result;
}

function pickDistractors(
  target: QuizLetter,
  letters: readonly QuizLetter[],
  random: () => number,
): QuizLetter[] {
  const others = letters.filter((letter) => letter.letter !== target.letter);
  const similar = new Set(target.similarTo ?? []);
  const sameUnit = new Set(
    others.filter((letter) => letter.unit === target.unit).map((letter) => letter.letter),
  );
  const prioritized = shuffle(others, random).sort((first, second) => {
    const priority = (item: QuizLetter): number => {
      if (similar.has(item.letter)) return 0;
      if (sameUnit.has(item.letter)) return 1;
      return 2;
    };
    return priority(first) - priority(second);
  });
  return prioritized.slice(0, 2);
}

export function createQuizQuestions(
  targetSlug: string,
  letters: readonly QuizLetter[],
  count: number = learnConfig.quizQuestionCount,
): QuizQuestion[] {
  const target = letters.find((letter) => letter.slug === targetSlug);
  if (!target || letters.length < 3) {
    return [];
  }

  const random = createRandom(hashString(targetSlug));
  const kinds: QuizQuestionKind[] = ["image-to-letter", "letter-to-image", "image-to-letter"];
  const questions: QuizQuestion[] = [];

  for (let index = 0; index < count; index += 1) {
    const kind = kinds[index % kinds.length] ?? "image-to-letter";
    const distractors = pickDistractors(target, letters, random);
    if (distractors.length < 2) {
      return [];
    }
    questions.push({
      id: `${target.slug}-${index + 1}`,
      kind,
      target,
      options: shuffle([target, ...distractors], random),
      answerLetter: target.letter,
    });
  }

  return questions;
}
