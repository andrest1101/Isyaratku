import type { LevelId } from "@/features/learn/domain/types";

/**
 * Konfigurasi Learn Mode (Batch 6).
 *
 * Ambang level, aturan unlock, dan bobot XP bersifat deterministik dan
 * diuji unit. Nilai level dipilih sebagai default awal yang dapat diubah
 * pemilik tanpa menyentuh domain/UI.
 */
export type LearnUnitStatus = "available" | "coming_soon";

export interface LearnUnitConfig {
  id: number;
  lessonIds: readonly string[];
  status: LearnUnitStatus;
}

export interface LearnLevelConfig {
  id: LevelId;
  minXp: number;
}

export interface LearnConfig {
  unlockPercent: number;
  quizQuestionCount: number;
  xp: {
    practiceFirstTry: number;
    practiceRetry: number;
    quizCorrect: number;
    unitComplete: number;
  };
  levels: readonly LearnLevelConfig[];
  units: readonly LearnUnitConfig[];
}

export const learnConfig: LearnConfig = {
  unlockPercent: 70,
  quizQuestionCount: 3,
  xp: {
    practiceFirstTry: 10,
    practiceRetry: 5,
    quizCorrect: 5,
    unitComplete: 30,
  },
  levels: [
    { id: "pemula", minXp: 0 },
    { id: "terampil", minXp: 150 },
    { id: "mahir", minXp: 400 },
    { id: "ahli", minXp: 700 },
  ],
  units: [
    {
      id: 1,
      lessonIds: ["e", "i", "l", "o", "u", "v", "x", "y"],
      status: "available",
    },
    {
      id: 2,
      lessonIds: ["c", "f", "k", "r", "t"],
      status: "available",
    },
    {
      id: 3,
      lessonIds: ["a", "b", "d", "s"],
      status: "available",
    },
    {
      id: 4,
      lessonIds: ["g", "h", "m", "n"],
      status: "available",
    },
    {
      id: 5,
      lessonIds: ["p", "q", "w"],
      status: "available",
    },
    {
      id: 6,
      lessonIds: ["j", "z"],
      status: "available",
    },
    {
      id: 7,
      lessonIds: [],
      status: "coming_soon",
    },
    {
      id: 8,
      lessonIds: [],
      status: "coming_soon",
    },
  ],
};
