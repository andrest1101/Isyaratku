import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  HAND_CONNECTIONS,
  HAND_LANDMARK_COUNT,
  HandConstellation,
} from "@/components/ui/hand-constellation";

describe("HandConstellation", () => {
  it("draws exactly 21 joints and 20 connections", () => {
    const { container } = render(<HandConstellation />);

    expect(HAND_LANDMARK_COUNT).toBe(21);
    expect(HAND_CONNECTIONS).toHaveLength(20);
    expect(container.querySelectorAll("[data-hand-joint]")).toHaveLength(21);
    expect(container.querySelectorAll("[data-hand-line]")).toHaveLength(20);
  });

  it("uses the signal tone by default and supports the success tint", () => {
    const { container, rerender } = render(<HandConstellation />);

    expect(container.querySelector("[data-hand-line]")).toHaveClass("stroke-signal");
    expect(container.querySelector("[data-hand-joint]")).toHaveClass("fill-on-ink");
    expect(container.querySelector("[data-hand-joint]")).toHaveClass("stroke-ink");

    rerender(<HandConstellation tone="success" />);

    expect(container.querySelector("[data-hand-line]")).toHaveClass("stroke-success");
  });

  it("exposes an accessible label only when provided", () => {
    const { container, rerender } = render(<HandConstellation />);
    const svg = container.querySelector("svg");

    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).not.toHaveAttribute("role");

    rerender(<HandConstellation label="Konstelasi tangan" />);

    expect(svg).toHaveAttribute("role", "img");
    expect(svg).toHaveAttribute("aria-label", "Konstelasi tangan");
    expect(svg).not.toHaveAttribute("aria-hidden");
  });

  it("clamps draw progress and accepts custom poses", () => {
    const { container, rerender } = render(<HandConstellation draw={0.5} />);

    expect(container.querySelector("svg")).toHaveAttribute("data-draw", "0.50");
    expect(container.querySelector("svg")).toHaveAttribute("data-pose", "open");

    rerender(<HandConstellation draw={2} />);
    expect(container.querySelector("svg")).toHaveAttribute("data-draw", "1.00");

    rerender(<HandConstellation draw={Number.NaN} />);
    expect(container.querySelector("svg")).toHaveAttribute("data-draw", "0.00");

    const customPose = Array.from({ length: 21 }, (_, index) => [index, index] as const);
    rerender(<HandConstellation pose={customPose} />);
    expect(container.querySelector("svg")).toHaveAttribute("data-pose", "custom");
  });
});
