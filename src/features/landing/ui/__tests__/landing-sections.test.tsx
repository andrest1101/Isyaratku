import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { landingContent } from "@/content/id/landing";
import { EmergencyTeaser } from "@/features/landing/ui/emergency-teaser";
import { LetterMarquee } from "@/features/landing/ui/letter-marquee";
import { FaqSection } from "@/features/landing/ui/faq-section";
import { FeaturesBento } from "@/features/landing/ui/features-bento";
import { FinalCta } from "@/features/landing/ui/final-cta";
import { HeroSection } from "@/features/landing/ui/hero-section";
import { HowItWorks } from "@/features/landing/ui/how-it-works";
import { LearnPreview } from "@/features/landing/ui/learn-preview";
import { SiteNav } from "@/features/landing/ui/site-nav";

describe("HeroSection", () => {
  it("renders the hero copy, CTAs, privacy note, and interactive constellation", () => {
    render(<HeroSection />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Tunjukkan tanganmu\./ }),
    ).toBeInTheDocument();
    expect(screen.getByText(landingContent.hero.subtitle)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: new RegExp(landingContent.hero.primaryCta.label) }),
    ).toHaveAttribute("href", landingContent.hero.primaryCta.href);
    expect(
      screen.getByRole("link", { name: landingContent.hero.secondaryCta.label }),
    ).toHaveAttribute("href", landingContent.hero.secondaryCta.href);
    expect(screen.getByText(landingContent.hero.privacyNote)).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: landingContent.hero.constellationLabel }),
    ).toBeInTheDocument();

    const poseLabels = landingContent.hero.constellationPoses.map((pose) => pose.label);
    for (const label of poseLabels) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
  });
});

describe("LetterMarquee", () => {
  it("runs the alphabet to the right with a duplicated draggable track and no pause control", () => {
    const { container } = render(<LetterMarquee />);
    const section = container.querySelector("section");
    expect(section).toHaveAttribute("aria-label", landingContent.marquee.screenReaderLabel);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    const track = container.querySelector(".marquee-track");
    expect(track).toHaveAttribute("data-decorative", "true");
    expect(track).toHaveAttribute("data-marquee-direction", "right");
    expect(container.querySelectorAll("[data-decorative='true'] .flex.shrink-0")).toHaveLength(2);
    expect(screen.getAllByText("A")).toHaveLength(2);
  });
});

describe("SiteNav", () => {
  it("opens grouped menus, lists every discoverable page, and highlights hover targets in signal yellow", async () => {
    render(<SiteNav pathname="/" />);

    const learnTrigger = screen.getByRole("button", { name: "Belajar" });
    expect(learnTrigger).toHaveAttribute("aria-expanded", "false");
    expect(learnTrigger).toHaveClass("hover:bg-signal", "hover:text-on-signal");
    fireEvent.click(learnTrigger);

    await waitFor(() => {
      expect(learnTrigger).toHaveAttribute("aria-expanded", "true");
    });
    const gameLink = screen.getByRole("link", { name: "Game Kuis" });
    expect(gameLink).toHaveAttribute("href", "/game");
    expect(gameLink).toHaveClass("hover:bg-signal", "hover:text-on-signal");
    expect(screen.getByRole("link", { name: "Panduan" })).toHaveAttribute("href", "/guide");

    const moreTrigger = screen.getByRole("button", { name: "Lainnya" });
    fireEvent.click(moreTrigger);

    await waitFor(() => {
      expect(moreTrigger).toHaveAttribute("aria-expanded", "true");
    });
    expect(screen.getByRole("link", { name: "Pengaturan" })).toHaveAttribute("href", "/settings");
    expect(learnTrigger).toHaveAttribute("aria-expanded", "false");
  });
});

describe("HowItWorks", () => {
  it("lets the visitor pick a step directly from the step cards without extra controls", async () => {
    render(<HowItWorks />);

    expect(
      screen.getByRole("heading", { level: 2, name: landingContent.howItWorks.title }),
    ).toBeInTheDocument();
    expect(screen.getByText("Langkah 01 / 03")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Izinkan kamera/ })).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.getAllByRole("button")).toHaveLength(3);
    expect(screen.queryByRole("group", { name: /langkah/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Jeda|Lanjutkan/ })).not.toBeInTheDocument();

    const secondStep = screen.getByRole("button", { name: /Tunjukkan abjad jari/ });
    expect(secondStep).not.toHaveAttribute("aria-current");
    fireEvent.click(secondStep);

    await waitFor(() => {
      expect(secondStep).toHaveAttribute("aria-current", "step");
    });
    expect(screen.getByText("Langkah 02 / 03")).toBeInTheDocument();
  });

  it("keeps manual step selection under reduced motion", async () => {
    document.documentElement.dataset.reduceMotion = "true";
    try {
      render(<HowItWorks />);

      fireEvent.click(screen.getByRole("button", { name: /Baca hasilnya/ }));
      await waitFor(() => {
        expect(screen.getByText("Langkah 03 / 03")).toBeInTheDocument();
      });
    } finally {
      delete document.documentElement.dataset.reduceMotion;
    }
  });
});

describe("FinalCta", () => {
  it("keeps one link with the visible label Klik and a descriptive accessible name", () => {
    render(<FinalCta />);

    const cta = screen.getByRole("link", { name: landingContent.finalCta.ctaAriaLabel });
    expect(cta).toHaveAttribute("href", "/translator");
    expect(cta).toHaveTextContent(landingContent.finalCta.cta.label);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});

describe("FeaturesBento", () => {
  it("renders all six features and lets the dictionary card flip", async () => {
    render(<FeaturesBento />);

    for (const item of landingContent.features.items) {
      expect(screen.getByRole("heading", { level: 3, name: item.title })).toBeInTheDocument();
    }

    expect(
      screen.getByText(
        landingContent.features.items.find((item) => item.id === "text-to-sign")?.note ?? "",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: landingContent.features.labels.openTextToSign }),
    ).toHaveAttribute("href", "/text-to-sign");
    expect(
      screen.getByRole("link", { name: landingContent.features.labels.openDictionary }),
    ).toHaveAttribute("href", "/dictionary");

    const flipButton = screen.getByRole("button", {
      name: landingContent.features.labels.dictionaryFlip,
    });
    expect(flipButton).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(flipButton);
    await waitFor(() => {
      expect(flipButton).toHaveAttribute("aria-pressed", "true");
    });
  });
});

describe("LearnPreview", () => {
  it("links each reference letter tile to its dictionary entry", () => {
    render(<LearnPreview />);

    for (const letter of landingContent.learnPreview.referenceLetters) {
      const link = screen.getByRole("link", {
        name: landingContent.learnPreview.letterLinkAria.replace("{letter}", letter),
      });
      expect(link).toHaveAttribute("href", `/dictionary/${letter.toLowerCase()}`);
    }
  });
});

describe("EmergencyTeaser", () => {
  it("flips the emergency card and announces the visible side", async () => {
    render(<EmergencyTeaser />);

    const flipButton = screen.getByRole("button", {
      name: landingContent.emergency.flipToBackLabel,
    });
    expect(flipButton).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText(landingContent.emergency.statusFront)).toBeInTheDocument();

    fireEvent.click(flipButton);

    await waitFor(() => {
      expect(flipButton).toHaveAttribute("aria-pressed", "true");
    });
    expect(flipButton).toHaveAccessibleName(landingContent.emergency.flipToFrontLabel);
    expect(screen.getByText(landingContent.emergency.statusBack)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: new RegExp(landingContent.emergency.cta.label) }),
    ).toHaveAttribute("href", landingContent.emergency.cta.href);
  });
});

describe("FaqSection", () => {
  it("shows all questions and expands an answer on click", async () => {
    render(<FaqSection />);

    for (const item of landingContent.faq.items) {
      expect(screen.getByText(item.question)).toBeInTheDocument();
    }

    const first = landingContent.faq.items[0];
    expect(first).toBeDefined();
    if (!first) {
      return;
    }

    const trigger = screen.getByRole("button", { name: first.question });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText(first.answer)).not.toBeInTheDocument();

    fireEvent.click(trigger);

    await waitFor(() => {
      expect(trigger).toHaveAttribute("aria-expanded", "true");
    });
    expect(screen.getByText(first.answer)).toBeInTheDocument();
  });
});
