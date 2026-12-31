import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { landingContent } from "@/content/id/landing";
import { EmergencyTeaser } from "@/features/landing/ui/emergency-teaser";
import { FaqSection } from "@/features/landing/ui/faq-section";
import { FeaturesBento } from "@/features/landing/ui/features-bento";
import { HeroSection } from "@/features/landing/ui/hero-section";
import { LearnPreview } from "@/features/landing/ui/learn-preview";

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
