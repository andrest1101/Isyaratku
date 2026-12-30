import { learnConfig, type LearnUnitConfig } from "@/config/learn.config";

import type {
  BadgeId,
  LearnProgress,
  LearnStreak,
  LessonCompletionInput,
  LessonCompletionOutcome,
  LevelId,
  LevelProgress,
} from "./types";

const BADGE_ORDER: readonly BadgeId[] = [
  "langkah-pertama",
  "tiga-hari",
  "seminggu-penuh",
  "unit-tuntas",
  "abjad-lengkap",
  "pengeja-kata",
];

export const ALPHABET_UNIT_IDS: readonly number[] = [1, 2, 3, 4, 5, 6];

export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function daysBetweenKeys(earlier: string, later: string): number {
  const [earlierYear, earlierMonth, earlierDay] = earlier.split("-").map(Number);
  const [laterYear, laterMonth, laterDay] = later.split("-").map(Number);
  if (
    earlierYear === undefined ||
    earlierMonth === undefined ||
    earlierDay === undefined ||
    laterYear === undefined ||
    laterMonth === undefined ||
    laterDay === undefined ||
    [earlierYear, earlierMonth, earlierDay, laterYear, laterMonth, laterDay].some(
      (value) => !Number.isInteger(value),
    )
  ) {
    return Number.NaN;
  }
  const earlierUtc = Date.UTC(earlierYear, earlierMonth - 1, earlierDay);
  const laterUtc = Date.UTC(laterYear, laterMonth - 1, laterDay);
  return Math.round((laterUtc - earlierUtc) / 86_400_000);
}

export function updateStreak(
  streak: LearnStreak,
  todayKey: string,
): { streak: LearnStreak; increased: boolean } {
  if (streak.lastActiveDate === todayKey) {
    return { streak, increased: false };
  }

  const gap =
    streak.lastActiveDate === null ? null : daysBetweenKeys(streak.lastActiveDate, todayKey);
  const nextCurrent = gap === 1 ? streak.current + 1 : 1;
  const nextStreak: LearnStreak = {
    current: nextCurrent,
    best: Math.max(streak.best, nextCurrent),
    lastActiveDate: todayKey,
  };
  return { streak: nextStreak, increased: true };
}

export function levelForXp(xp: number): LevelId {
  const normalizedXp = Math.max(0, xp);
  let level: LevelId = learnConfig.levels[0]?.id ?? "pemula";
  for (const candidate of learnConfig.levels) {
    if (normalizedXp >= candidate.minXp) {
      level = candidate.id;
    }
  }
  return level;
}

export function getLevelProgress(xp: number): LevelProgress {
  const normalizedXp = Math.max(0, xp);
  let currentIndex = 0;
  for (const [index, candidate] of learnConfig.levels.entries()) {
    if (normalizedXp >= candidate.minXp) {
      currentIndex = index;
    }
  }
  const current = learnConfig.levels[currentIndex] ?? learnConfig.levels[0];
  const next = learnConfig.levels[currentIndex + 1];
  if (!current) {
    return {
      current: "pemula",
      next: null,
      percent: 100,
      xpIntoLevel: 0,
      xpForNext: 0,
      isMax: true,
    };
  }
  if (!next) {
    return {
      current: current.id,
      next: null,
      percent: 100,
      xpIntoLevel: normalizedXp - current.minXp,
      xpForNext: 0,
      isMax: true,
    };
  }
  const span = Math.max(1, next.minXp - current.minXp);
  const xpIntoLevel = Math.max(0, normalizedXp - current.minXp);
  const percent = Math.min(100, Math.round((xpIntoLevel / span) * 100));
  return {
    current: current.id,
    next: next.id,
    percent,
    xpIntoLevel,
    xpForNext: next.minXp - normalizedXp,
    isMax: false,
  };
}

export function getUnitById(unitId: number): LearnUnitConfig | undefined {
  return learnConfig.units.find((unit) => unit.id === unitId);
}

export function getUnitProgress(
  progress: LearnProgress,
  unit: LearnUnitConfig,
): { completed: number; total: number; percent: number; complete: boolean } {
  const total = unit.lessonIds.length;
  const completed = unit.lessonIds.filter((lessonId) =>
    progress.completedLessonIds.includes(lessonId),
  ).length;
  return {
    completed,
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
    complete: total > 0 && completed === total,
  };
}

export function isUnitUnlocked(
  progress: LearnProgress,
  unitId: number,
  units: readonly LearnUnitConfig[] = learnConfig.units,
): boolean {
  const index = units.findIndex((unit) => unit.id === unitId);
  if (index < 0) {
    return false;
  }
  const unit = units[index];
  if (!unit || unit.status !== "available" || unit.lessonIds.length === 0) {
    return false;
  }
  if (index === 0) {
    return true;
  }
  const previousUnit = units[index - 1];
  if (!previousUnit || previousUnit.status !== "available") {
    return false;
  }
  const previousProgress = getUnitProgress(progress, previousUnit);
  if (previousProgress.total === 0) {
    return false;
  }
  return previousProgress.completed * 100 >= learnConfig.unlockPercent * previousProgress.total;
}

export function isLessonUnlocked(
  progress: LearnProgress,
  unitId: number,
  lessonId: string,
  units: readonly LearnUnitConfig[] = learnConfig.units,
): boolean {
  const unit = units.find((candidate) => candidate.id === unitId);
  if (!unit || !unit.lessonIds.includes(lessonId)) {
    return false;
  }
  return isUnitUnlocked(progress, unitId, units);
}

/**
 * Lencana bersifat permanen: setelah pernah diraih, lencana tetap tersimpan
 * meskipun rangkaian harian kemudian putus. Syarat rangkaian memakai `best`.
 */
export function collectEarnedBadges(progress: LearnProgress): BadgeId[] {
  const earned = new Set<BadgeId>(progress.badges);
  if (progress.completedLessonIds.length > 0) {
    earned.add("langkah-pertama");
  }
  if (progress.streak.best >= 3 || progress.streak.current >= 3) {
    earned.add("tiga-hari");
  }
  if (progress.streak.best >= 7 || progress.streak.current >= 7) {
    earned.add("seminggu-penuh");
  }
  if (progress.completedUnitIds.length > 0) {
    earned.add("unit-tuntas");
  }
  const alphabetUnits = learnConfig.units.filter(
    (unit) => unit.status === "available" && ALPHABET_UNIT_IDS.includes(unit.id),
  );
  if (
    alphabetUnits.length === ALPHABET_UNIT_IDS.length &&
    alphabetUnits.every((unit) => getUnitProgress(progress, unit).complete)
  ) {
    earned.add("abjad-lengkap");
  }
  const spellingUnit = learnConfig.units.find((unit) => unit.id === 7);
  if (spellingUnit && getUnitProgress(progress, spellingUnit).complete) {
    earned.add("pengeja-kata");
  }
  return BADGE_ORDER.filter((badge) => earned.has(badge));
}

export function completeLesson(
  progress: LearnProgress,
  input: LessonCompletionInput,
  todayKey: string,
): { progress: LearnProgress; outcome: LessonCompletionOutcome } {
  const unit = getUnitById(input.unitId);
  const firstCompletion = !progress.completedLessonIds.includes(input.lessonId);
  const quizTotal = Math.max(1, Math.floor(input.quizTotal));
  const quizCorrect = Math.max(0, Math.min(quizTotal, Math.floor(input.quizCorrect)));

  let practiceXp = 0;
  let quizXp = 0;
  let unitBonusXp = 0;
  let unitCompleted = false;

  const completedLessonIds = firstCompletion
    ? [...progress.completedLessonIds, input.lessonId]
    : progress.completedLessonIds;

  if (firstCompletion) {
    if (input.practiceOutcome === "first-try") {
      practiceXp = learnConfig.xp.practiceFirstTry;
    } else if (input.practiceOutcome === "retry") {
      practiceXp = learnConfig.xp.practiceRetry;
    }
    quizXp = quizCorrect * learnConfig.xp.quizCorrect;
  }

  const workingProgress: LearnProgress = {
    ...progress,
    completedLessonIds,
    learnedLetters:
      firstCompletion && !progress.learnedLetters.includes(input.lessonId)
        ? [...progress.learnedLetters, input.lessonId]
        : progress.learnedLetters,
  };

  let completedUnitIds = progress.completedUnitIds;
  if (unit && !progress.completedUnitIds.includes(unit.id)) {
    const unitProgress = getUnitProgress(workingProgress, unit);
    if (unitProgress.complete) {
      unitCompleted = true;
      unitBonusXp = learnConfig.xp.unitComplete;
      completedUnitIds = [...progress.completedUnitIds, unit.id];
    }
  }

  const streakUpdate = updateStreak(progress.streak, todayKey);

  const nextProgress: LearnProgress = {
    ...workingProgress,
    xp: progress.xp + practiceXp + quizXp + unitBonusXp,
    streak: streakUpdate.streak,
    completedUnitIds,
  };

  const earnedBadges = collectEarnedBadges(nextProgress);
  const newBadges = earnedBadges.filter((badge) => !progress.badges.includes(badge));
  nextProgress.badges = earnedBadges;

  return {
    progress: nextProgress,
    outcome: {
      firstCompletion,
      awardedXp: practiceXp + quizXp + unitBonusXp,
      practiceXp,
      quizXp,
      unitBonusXp,
      unitCompleted,
      newBadges,
      streakIncreased: streakUpdate.increased,
      levelBefore: levelForXp(progress.xp),
      levelAfter: levelForXp(nextProgress.xp),
    },
  };
}

export function getNextAvailableLesson(
  progress: LearnProgress,
  units: readonly LearnUnitConfig[] = learnConfig.units,
): { unitId: number; lessonId: string } | null {
  for (const unit of units) {
    if (!isUnitUnlocked(progress, unit.id, units)) {
      continue;
    }
    const nextLesson = unit.lessonIds.find(
      (lessonId) => !progress.completedLessonIds.includes(lessonId),
    );
    if (nextLesson) {
      return { unitId: unit.id, lessonId: nextLesson };
    }
  }
  return null;
}

export function getNextLessonInUnit(
  progress: LearnProgress,
  unitId: number,
  currentLessonId: string,
): string | null {
  const unit = getUnitById(unitId);
  if (!unit) {
    return null;
  }
  const index = unit.lessonIds.indexOf(currentLessonId);
  if (index < 0) {
    return null;
  }
  return unit.lessonIds[index + 1] ?? null;
}
