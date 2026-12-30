export type LevelId = "pemula" | "terampil" | "mahir" | "ahli";

export type BadgeId =
  | "langkah-pertama"
  | "tiga-hari"
  | "seminggu-penuh"
  | "unit-tuntas"
  | "abjad-lengkap"
  | "pengeja-kata";

export type PracticeOutcome = "first-try" | "retry" | "skipped";

export interface LearnStreak {
  current: number;
  best: number;
  lastActiveDate: string | null;
}

export interface LearnProgress {
  xp: number;
  streak: LearnStreak;
  completedLessonIds: string[];
  learnedLetters: string[];
  completedUnitIds: number[];
  badges: BadgeId[];
}

export interface LessonCompletionInput {
  lessonId: string;
  unitId: number;
  practiceOutcome: PracticeOutcome;
  quizCorrect: number;
  quizTotal: number;
}

export interface LessonCompletionOutcome {
  firstCompletion: boolean;
  awardedXp: number;
  practiceXp: number;
  quizXp: number;
  unitBonusXp: number;
  unitCompleted: boolean;
  newBadges: BadgeId[];
  streakIncreased: boolean;
  levelBefore: LevelId;
  levelAfter: LevelId;
}

export interface LevelProgress {
  current: LevelId;
  next: LevelId | null;
  percent: number;
  xpIntoLevel: number;
  xpForNext: number;
  isMax: boolean;
}

export const createInitialProgress = (): LearnProgress => ({
  xp: 0,
  streak: { current: 0, best: 0, lastActiveDate: null },
  completedLessonIds: [],
  learnedLetters: [],
  completedUnitIds: [],
  badges: [],
});
