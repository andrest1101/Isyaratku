import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/translator/hooks/use-model-classifier", () => ({
  useModelClassifier: () => ({ model: { status: "unavailable" }, retry: vi.fn() }),
}));

vi.mock("@/features/translator/hooks/use-translator-camera", () => ({
  useTranslatorCamera: () => ({
    videoRef: { current: null },
    stream: null,
    mirror: true,
    cameraState: "idle",
    environmentBlocked: false,
    trackingFailed: false,
    loadingModel: false,
    devices: [],
    selectedDeviceId: "",
    startCamera: vi.fn(),
    stopCamera: vi.fn(),
    selectDevice: vi.fn(),
    setMirror: vi.fn(),
    markInsecure: vi.fn(),
    markTrackingError: vi.fn(),
    refreshDevices: vi.fn(),
  }),
}));

vi.mock("@/features/translator/hooks/use-translator", () => ({
  useTranslator: () => ({
    handCount: 0,
    lowLight: false,
    subscribe: () => () => undefined,
    getHands: () => [],
  }),
}));

vi.mock("@/lib/feedback/feedback", () => ({
  triggerSuccessFeedback: vi.fn(),
  vibrate: vi.fn(),
}));

import { learnContent } from "@/content/id/learn";
import { lettersContent } from "@/content/id/letters";
import { useLearnStore } from "@/features/learn/data/learn-store";
import { completeLesson } from "@/features/learn/domain/progress";
import { createQuizQuestions } from "@/features/learn/domain/quiz";
import { createInitialProgress } from "@/features/learn/domain/types";
import { KuisStep } from "@/features/learn/ui/kuis-step";
import { LatihStep } from "@/features/learn/ui/latih-step";
import { LearnPath } from "@/features/learn/ui/learn-path";
import { LessonComplete } from "@/features/learn/ui/lesson-complete";
import { LessonPlayer } from "@/features/learn/ui/lesson-player";

const letterA = lettersContent[0]!;
const letterC = lettersContent.find((entry) => entry.slug === "c")!;
const letterE = lettersContent.find((entry) => entry.slug === "e")!;
const letterJ = lettersContent.find((entry) => entry.slug === "j")!;

function answerQuizFor(letterSlug: string, wrongFirst = false): void {
  const questions = createQuizQuestions(letterSlug, lettersContent);
  expect(questions.length).toBeGreaterThan(0);

  questions.forEach((question, index) => {
    if (wrongFirst && index === 0) {
      const wrong = question.options.find((option) => option.letter !== question.answerLetter);
      expect(wrong).toBeDefined();
      if (wrong) {
        const label =
          question.kind === "image-to-letter"
            ? `Pilih huruf ${wrong.letter}`
            : `Pilih gambar huruf ${wrong.letter}`;
        fireEvent.click(screen.getByRole("button", { name: label }));
      }
    }
    const correctLabel =
      question.kind === "image-to-letter"
        ? `Pilih huruf ${question.answerLetter}`
        : `Pilih gambar huruf ${question.answerLetter}`;
    fireEvent.click(screen.getByRole("button", { name: correctLabel }));

    const nextButton = screen.getByRole("button", {
      name: question === questions.at(-1) ? "Selesai" : "Lanjut",
    });
    expect(nextButton).toBeEnabled();
    fireEvent.click(nextButton);
  });
}

describe("Learn UI", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useLearnStore.getState().resetProgress();
  });

  it("shows units, locks the next unit, and marks coming-soon units", async () => {
    render(<LearnPath />);

    await screen.findByRole("heading", { level: 2, name: learnContent.page.eyebrow });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(learnContent.page.title);
    expect(screen.getByRole("link", { name: learnContent.path.actionStart })).toHaveAttribute(
      "href",
      "/learn/e",
    );
    expect(
      screen.getByRole("img", { name: "Pelajaran huruf C masih terkunci" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(learnContent.path.comingSoon).length).toBeGreaterThan(0);
    expect(screen.getByText(learnContent.page.noBadges)).toBeInTheDocument();

    const lockedBadge = screen.getByRole("listitem", {
      name: "Lencana Tiga Hari: Belum didapat",
    });
    expect(lockedBadge).not.toHaveAttribute("tabindex");
    expect(lockedBadge).toHaveAttribute("data-earned", "false");
    expect(
      within(lockedBadge).getByRole("heading", { level: 3, name: "Tiga Hari" }),
    ).toBeInTheDocument();
    expect(
      within(lockedBadge).getByText(learnContent.badges["tiga-hari"].description),
    ).toBeInTheDocument();
    expect(within(lockedBadge).getByText(learnContent.page.badgeLocked)).toBeInTheDocument();
    expect(
      document.querySelectorAll('[aria-labelledby="learn-badges-title"] li[data-earned="false"]'),
    ).toHaveLength(6);
  });

  it("keeps a locked lesson closed and explains the unlock rule", async () => {
    render(<LessonPlayer letter={letterC} letters={lettersContent} />);

    expect(await screen.findByText(learnContent.path.actionLocked)).toBeInTheDocument();
    expect(screen.getByText(/Selesaikan 70% unit sebelumnya/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mulai latihan" })).not.toBeInTheDocument();
  });

  it("runs the full lesson flow from Kenali to a skipped practice and a perfect quiz", async () => {
    render(<LessonPlayer letter={letterE} letters={lettersContent} />);

    await screen.findByRole("heading", {
      level: 2,
      name: "Perhatikan bentuk tangan huruf E.",
    });
    fireEvent.click(screen.getByRole("button", { name: "Mulai latihan" }));

    expect(await screen.findByText("Model produksi belum tersedia")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nyalakan kamera" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Lewati latihan kamera" }));

    expect(
      await screen.findByRole("heading", { name: "Huruf apa yang ditunjukkan gambar ini?" }),
    ).toBeInTheDocument();
    answerQuizFor("e");

    expect(await screen.findByText("Pelajaran selesai. +15 poin.")).toBeInTheDocument();
    expect(screen.getByText("Lencana baru: Langkah Pertama")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Pelajaran berikutnya/ })).toHaveAttribute(
      "href",
      "/learn/i",
    );

    const progress = useLearnStore.getState().progress;
    expect(progress.completedLessonIds).toContain("e");
    expect(progress.learnedLetters).toContain("e");
    expect(progress.xp).toBe(15);
  });

  it("skips the camera step for dynamic letters and explains why", async () => {
    const onSkip = vi.fn();
    render(<LatihStep letter={letterJ} onSuccess={vi.fn()} onSkip={onSkip} onContinue={vi.fn()} />);

    expect(screen.getByText(learnContent.lesson.latih.dynamicTitle)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Nyalakan kamera" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: learnContent.lesson.latih.dynamicAction }));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it("scores first-try answers and lets the quiz continue after a mistake", () => {
    const onComplete = vi.fn();
    render(<KuisStep letter={letterA} letters={lettersContent} onComplete={onComplete} />);

    answerQuizFor("a", true);

    expect(onComplete).toHaveBeenCalledWith(2, 3);
  });

  it("shows completion details, badges, streak, and next lesson", () => {
    const first = completeLesson(
      createInitialProgress(),
      {
        lessonId: "e",
        unitId: 1,
        practiceOutcome: "first-try",
        quizCorrect: 3,
        quizTotal: 3,
      },
      "2026-12-30",
    );

    render(
      <LessonComplete
        unitId={1}
        outcome={first.outcome}
        practiceOutcome="first-try"
        progress={first.progress}
      />,
    );

    expect(screen.getByText("Pelajaran selesai. +25 poin.")).toBeInTheDocument();
    expect(screen.getByText("Latihan: +10")).toBeInTheDocument();
    expect(screen.getByText("Kuis: +15")).toBeInTheDocument();
    expect(screen.getByText("+25 poin")).toBeInTheDocument();
    expect(screen.getByText("Lencana baru: Langkah Pertama")).toBeInTheDocument();
    expect(screen.getByText("1 hari berturut-turut.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Pelajaran berikutnya/ })).toHaveAttribute(
      "href",
      "/learn/i",
    );
  });

  it("shows the replay state without awarding extra XP", () => {
    const first = completeLesson(
      createInitialProgress(),
      {
        lessonId: "e",
        unitId: 1,
        practiceOutcome: "skipped",
        quizCorrect: 0,
        quizTotal: 3,
      },
      "2026-12-30",
    );
    const replay = completeLesson(
      first.progress,
      {
        lessonId: "e",
        unitId: 1,
        practiceOutcome: "first-try",
        quizCorrect: 3,
        quizTotal: 3,
      },
      "2026-12-30",
    );

    render(
      <LessonComplete
        unitId={1}
        outcome={replay.outcome}
        practiceOutcome="first-try"
        progress={replay.progress}
      />,
    );

    expect(screen.getByText(learnContent.lesson.complete.replayTitle)).toBeInTheDocument();
    expect(screen.getByText(learnContent.lesson.complete.replayNote)).toBeInTheDocument();
    expect(screen.queryByText(/Lencana baru/)).not.toBeInTheDocument();
  });

  it("updates the path after progress changes", async () => {
    const initial = useLearnStore.getState().progress;
    useLearnStore.setState({
      progress: completeLesson(
        initial,
        {
          lessonId: "e",
          unitId: 1,
          practiceOutcome: "first-try",
          quizCorrect: 3,
          quizTotal: 3,
        },
        "2026-12-30",
      ).progress,
    });

    render(<LearnPath />);

    await waitFor(() => {
      expect(
        screen.getByRole("link", {
          name: learnContent.path.lessonLinkAria.replace("{letter}", "I"),
        }),
      ).toBeInTheDocument();
    });
    expect(screen.getByText(learnContent.page.badgeEarned)).toBeInTheDocument();
    const earnedBadge = screen.getByRole("listitem", {
      name: "Lencana Langkah Pertama: Sudah didapat",
    });
    expect(earnedBadge).toHaveAttribute("data-earned", "true");
    expect(earnedBadge).not.toHaveAttribute("tabindex");
    const continueLinks = screen.getAllByRole("link", {
      name: learnContent.path.actionContinue,
    });
    expect(continueLinks.length).toBeGreaterThan(0);
    for (const link of continueLinks) {
      expect(link).toHaveAttribute("href", "/learn/i");
    }
  });
});
