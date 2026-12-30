import { describe, expect, it } from "vitest";

import { learnConfig } from "@/config/learn.config";
import { parseLearnProgress } from "@/features/learn/data/learn-progress.schema";
import {
  getLevelProgress,
  getNextAvailableLesson,
  getNextLessonInUnit,
  getTodayKey,
  getUnitProgress,
  isLessonUnlocked,
  isUnitUnlocked,
  levelForXp,
  updateStreak,
  collectEarnedBadges,
  completeLesson,
  daysBetweenKeys,
} from "@/features/learn/domain/progress";
import { createInitialProgress, type LearnProgress } from "@/features/learn/domain/types";

const TODAY = "2026-12-30";

function completeUnitOne(progress: LearnProgress): LearnProgress {
  return learnConfig.units[0]!.lessonIds.reduce(
    (current, lessonId) =>
      completeLesson(
        current,
        {
          lessonId,
          unitId: 1,
          practiceOutcome: "first-try",
          quizCorrect: 3,
          quizTotal: 3,
        },
        TODAY,
      ).progress,
    progress,
  );
}

describe("learn progress domain", () => {
  it("formats date keys and counts days between them", () => {
    expect(getTodayKey(new Date(2026, 11, 30))).toBe("2026-12-30");
    expect(daysBetweenKeys("2026-12-29", "2026-12-30")).toBe(1);
    expect(daysBetweenKeys("2026-12-28", "2026-12-30")).toBe(2);
    expect(daysBetweenKeys("bukan-tanggal", "2026-12-30")).toBeNaN();
  });

  it("updates daily streaks without double counting the same day", () => {
    const first = updateStreak({ current: 0, best: 0, lastActiveDate: null }, "2026-12-28");
    expect(first.streak).toEqual({ current: 1, best: 1, lastActiveDate: "2026-12-28" });
    expect(first.increased).toBe(true);

    const sameDay = updateStreak(first.streak, "2026-12-28");
    expect(sameDay.increased).toBe(false);
    expect(sameDay.streak.current).toBe(1);

    const nextDay = updateStreak(first.streak, "2026-12-29");
    expect(nextDay.streak).toEqual({ current: 2, best: 2, lastActiveDate: "2026-12-29" });

    const gap = updateStreak(nextDay.streak, "2026-12-31");
    expect(gap.streak).toEqual({ current: 1, best: 2, lastActiveDate: "2026-12-31" });
  });

  it("maps XP to levels and computes progress toward the next level", () => {
    expect(levelForXp(0)).toBe("pemula");
    expect(levelForXp(149)).toBe("pemula");
    expect(levelForXp(150)).toBe("terampil");
    expect(levelForXp(400)).toBe("mahir");
    expect(levelForXp(700)).toBe("ahli");

    expect(getLevelProgress(75)).toMatchObject({
      current: "pemula",
      next: "terampil",
      percent: 50,
      xpForNext: 75,
      isMax: false,
    });
    expect(getLevelProgress(800)).toMatchObject({
      current: "ahli",
      next: null,
      percent: 100,
      isMax: true,
    });
  });

  it("awards practice, quiz, and unit bonus XP on first completion only", () => {
    const initial = createInitialProgress();
    const first = completeLesson(
      initial,
      {
        lessonId: "e",
        unitId: 1,
        practiceOutcome: "first-try",
        quizCorrect: 3,
        quizTotal: 3,
      },
      TODAY,
    );

    expect(first.outcome).toMatchObject({
      firstCompletion: true,
      practiceXp: learnConfig.xp.practiceFirstTry,
      quizXp: 15,
      unitBonusXp: 0,
      awardedXp: 25,
      unitCompleted: false,
      streakIncreased: true,
    });
    expect(first.progress.xp).toBe(25);
    expect(first.progress.completedLessonIds).toEqual(["e"]);
    expect(first.progress.learnedLetters).toEqual(["e"]);
    expect(first.outcome.newBadges).toEqual(["langkah-pertama"]);

    const repeat = completeLesson(
      first.progress,
      {
        lessonId: "e",
        unitId: 1,
        practiceOutcome: "first-try",
        quizCorrect: 3,
        quizTotal: 3,
      },
      TODAY,
    );
    expect(repeat.outcome.firstCompletion).toBe(false);
    expect(repeat.outcome.awardedXp).toBe(0);
    expect(repeat.progress.xp).toBe(25);
    expect(repeat.progress.learnedLetters).toEqual(["e"]);
  });

  it("gives partial practice XP on retry and none when skipped", () => {
    const retry = completeLesson(
      createInitialProgress(),
      { lessonId: "i", unitId: 1, practiceOutcome: "retry", quizCorrect: 2, quizTotal: 3 },
      TODAY,
    );
    expect(retry.outcome.practiceXp).toBe(learnConfig.xp.practiceRetry);
    expect(retry.outcome.quizXp).toBe(10);
    expect(retry.outcome.awardedXp).toBe(15);

    const skipped = completeLesson(
      createInitialProgress(),
      { lessonId: "l", unitId: 1, practiceOutcome: "skipped", quizCorrect: 3, quizTotal: 3 },
      TODAY,
    );
    expect(skipped.outcome.practiceXp).toBe(0);
    expect(skipped.outcome.awardedXp).toBe(15);
  });

  it("clamps invalid quiz counts before scoring", () => {
    const result = completeLesson(
      createInitialProgress(),
      { lessonId: "o", unitId: 1, practiceOutcome: "skipped", quizCorrect: 9, quizTotal: 3 },
      TODAY,
    );
    expect(result.outcome.quizXp).toBe(15);

    const negative = completeLesson(
      createInitialProgress(),
      { lessonId: "o", unitId: 1, practiceOutcome: "skipped", quizCorrect: -2, quizTotal: 3 },
      TODAY,
    );
    expect(negative.outcome.quizXp).toBe(0);
  });

  it("completes a unit, awards the bonus, and unlocks the next unit at 70 percent", () => {
    const initial = createInitialProgress();
    const unitOne = learnConfig.units[0]!;

    const afterFive = unitOne.lessonIds.slice(0, 5).reduce(
      (current, lessonId) =>
        completeLesson(
          current,
          {
            lessonId,
            unitId: 1,
            practiceOutcome: "skipped",
            quizCorrect: 0,
            quizTotal: 3,
          },
          TODAY,
        ).progress,
      initial,
    );
    expect(getUnitProgress(afterFive, unitOne)).toMatchObject({ completed: 5, total: 8 });
    expect(isUnitUnlocked(afterFive, 2)).toBe(false);
    expect(isLessonUnlocked(afterFive, 2, "c")).toBe(false);

    const afterSix = completeLesson(
      afterFive,
      {
        lessonId: unitOne.lessonIds[5]!,
        unitId: 1,
        practiceOutcome: "skipped",
        quizCorrect: 0,
        quizTotal: 3,
      },
      TODAY,
    ).progress;
    expect(isUnitUnlocked(afterSix, 2)).toBe(true);
    expect(isLessonUnlocked(afterSix, 2, "c")).toBe(true);

    const finished = completeUnitOne(initial);
    expect(finished.completedUnitIds).toEqual([1]);
    const result = completeLesson(
      initial,
      { lessonId: "y", unitId: 1, practiceOutcome: "skipped", quizCorrect: 0, quizTotal: 3 },
      TODAY,
    );
    expect(result.outcome.unitCompleted).toBe(false);

    const full = completeLesson(
      completeUnitOne(initial),
      { lessonId: "c", unitId: 2, practiceOutcome: "first-try", quizCorrect: 3, quizTotal: 3 },
      TODAY,
    );
    expect(full.outcome.awardedXp).toBe(25);
    expect(finished.xp).toBe(8 * 25 + learnConfig.xp.unitComplete);
    expect(levelForXp(finished.xp)).toBe("terampil");
    expect(finished.badges).toEqual(expect.arrayContaining(["langkah-pertama", "unit-tuntas"]));
  });

  it("never unlocks coming-soon units and points to the next available lesson", () => {
    const initial = createInitialProgress();
    expect(isUnitUnlocked(initial, 1)).toBe(true);
    expect(isUnitUnlocked(initial, 7)).toBe(false);
    expect(isUnitUnlocked(initial, 99)).toBe(false);
    expect(getNextAvailableLesson(initial)).toEqual({ unitId: 1, lessonId: "e" });

    const afterE = completeLesson(
      initial,
      { lessonId: "e", unitId: 1, practiceOutcome: "skipped", quizCorrect: 0, quizTotal: 3 },
      TODAY,
    ).progress;
    expect(getNextAvailableLesson(afterE)).toEqual({ unitId: 1, lessonId: "i" });
    expect(getNextLessonInUnit(afterE, 1, "e")).toBe("i");
    expect(getNextLessonInUnit(afterE, 1, "y")).toBeNull();
    expect(getNextLessonInUnit(afterE, 99, "e")).toBeNull();

    const unitOneDone = completeUnitOne(initial);
    expect(getNextAvailableLesson(unitOneDone)).toEqual({ unitId: 2, lessonId: "c" });
  });

  it("keeps badges permanent using best streak and earned history", () => {
    const progress: LearnProgress = {
      ...createInitialProgress(),
      completedLessonIds: ["e"],
      learnedLetters: ["e"],
      streak: { current: 1, best: 7, lastActiveDate: "2026-12-30" },
    };
    const badges = collectEarnedBadges(progress);
    expect(badges).toEqual(
      expect.arrayContaining(["langkah-pertama", "tiga-hari", "seminggu-penuh"]),
    );

    const resets = collectEarnedBadges({
      ...progress,
      streak: { current: 0, best: 7, lastActiveDate: null },
    });
    expect(resets).toEqual(expect.arrayContaining(["tiga-hari", "seminggu-penuh"]));
  });

  it("parses persisted progress with defaults and rejects corrupt data", () => {
    const legacy = parseLearnProgress({
      xp: 10,
      streak: { current: 1, best: 1, lastActiveDate: "2026-12-30" },
      completedLessonIds: ["e"],
      completedUnitIds: [],
      badges: [],
    });
    expect(legacy.learnedLetters).toEqual([]);
    expect(legacy.xp).toBe(10);

    const corrupt = parseLearnProgress({ xp: -5, streak: "rusak" });
    expect(corrupt).toEqual(createInitialProgress());

    const duplicates = parseLearnProgress({
      ...createInitialProgress(),
      learnedLetters: ["e", "e"],
    });
    expect(duplicates).toEqual(createInitialProgress());
  });
});
