import { gameConfig } from "@/config/game.config";

export interface GameLetter {
  letter: string;
  slug: string;
  imageSrc: string;
  imageAlt: string;
  status: "ready" | "needs_owner_content";
}

export interface GameQuestion {
  id: string;
  target: GameLetter;
  options: GameLetter[];
  answerLetter: string;
}

export interface GameScore {
  score: number;
  correctCount: number;
  total: number;
  maxScore: number;
}

export interface CreateGameOptions {
  count?: number;
  optionCount?: number;
  seed: number;
}

/** PRNG deterministik (mulberry32) agar soal dan pengujian dapat diulang. */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWithRandom<T>(items: readonly T[], random: () => number): T[] {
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

/**
 * Membuat soal "Tebak Isyarat" dari huruf yang asetnya siap. Target huruf
 * unik; setiap soal punya `optionCount` pilihan unik yang memuat jawaban.
 */
export function createGameQuestions(
  letters: readonly GameLetter[],
  options: CreateGameOptions,
): GameQuestion[] {
  const count = options.count ?? gameConfig.questionCount;
  const optionCount = options.optionCount ?? gameConfig.optionCount;
  const pool = letters.filter((letter) => letter.status === "ready");

  if (count <= 0 || optionCount < 2 || pool.length < optionCount) {
    return [];
  }

  const random = createSeededRandom(options.seed);
  const targets = shuffleWithRandom(pool, random).slice(0, Math.min(count, pool.length));

  return targets.map((target, index) => {
    const distractors = shuffleWithRandom(
      pool.filter((letter) => letter.letter !== target.letter),
      random,
    ).slice(0, optionCount - 1);
    const questionOptions = shuffleWithRandom([target, ...distractors], random);

    return {
      id: `soal-${index + 1}-${target.slug}`,
      target,
      options: questionOptions,
      answerLetter: target.letter,
    };
  });
}

export function isCorrectAnswer(question: GameQuestion, selectedLetter: string): boolean {
  return question.answerLetter === selectedLetter;
}

export type QuestionStatus = "correct" | "incorrect" | "current" | "unanswered";

export interface QuestionProgress {
  questionId: string;
  status: QuestionStatus;
}

/**
 * Status tiap soal untuk indikator kemajuan: jawaban terpilih menentukan
 * benar/belum tepat, soal aktif yang belum dijawab ditandai `current`, dan
 * sisanya `unanswered`. Warna tidak pernah menjadi satu-satunya penanda.
 */
export function resolveQuestionProgress(
  questions: readonly GameQuestion[],
  answers: readonly (string | null | undefined)[],
  currentIndex: number,
): QuestionProgress[] {
  return questions.map((question, index) => {
    const answer = answers[index];

    if (answer !== null && answer !== undefined) {
      return {
        questionId: question.id,
        status: answer === question.answerLetter ? "correct" : "incorrect",
      };
    }

    return {
      questionId: question.id,
      status: index === currentIndex ? "current" : "unanswered",
    };
  });
}

/**
 * Menghitung skor dari daftar jawaban yang sejajar dengan soal.
 * Jawaban kosong/tidak dikenal dihitung salah.
 */
export function calculateScore(
  questions: readonly GameQuestion[],
  answers: readonly (string | null | undefined)[],
  pointsPerCorrect: number = gameConfig.pointsPerCorrect,
): GameScore {
  const safePoints = Math.max(0, Math.floor(pointsPerCorrect));
  let correctCount = 0;

  questions.forEach((question, index) => {
    if (answers[index] === question.answerLetter) {
      correctCount += 1;
    }
  });

  return {
    score: correctCount * safePoints,
    correctCount,
    total: questions.length,
    maxScore: questions.length * safePoints,
  };
}

export type ResultTier = "high" | "mid" | "low";

/**
 * Menentukan pesan hasil berdasarkan rasio jawaban benar. Ambang berasal dari
 * `gameConfig`, bukan angka ajaib di komponen.
 */
export function resolveResultTier(
  correctCount: number,
  total: number,
  thresholds: { high: number; mid: number } = {
    high: gameConfig.resultHighRatio,
    mid: gameConfig.resultMidRatio,
  },
): ResultTier {
  if (total <= 0) {
    return "low";
  }
  const ratio = correctCount / total;
  if (ratio >= thresholds.high) {
    return "high";
  }
  if (ratio >= thresholds.mid) {
    return "mid";
  }
  return "low";
}

export function pickFeedback(list: readonly string[], index: number): string {
  if (list.length === 0) {
    return "";
  }
  const normalized = ((index % list.length) + list.length) % list.length;
  return list[normalized] ?? "";
}
