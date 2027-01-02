import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Counter } from "@/components/motion/counter";
import { Marquee } from "@/components/motion/marquee";
import { Reveal, type RevealVariant } from "@/components/motion/reveal";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { SplitText } from "@/components/motion/split-text";

describe("Reveal", () => {
  it.each<RevealVariant>(["rise", "fade", "slide-left", "slide-right", "mask", "scale", "draw"])(
    "renders the %s variant with its children",
    (variant) => {
      const { container } = render(
        <Reveal variant={variant}>
          <p>Konten muncul</p>
        </Reveal>,
      );

      expect(container.querySelector(`[data-reveal="${variant}"]`)).toBeInTheDocument();
      expect(screen.getByText("Konten muncul")).toBeInTheDocument();
    },
  );

  it("renders semantic list items when used as li", () => {
    render(
      <ul>
        <Reveal as="li">
          <span>Butir kartu</span>
        </Reveal>
      </ul>,
    );

    expect(screen.getByRole("listitem")).toBeInTheDocument();
    expect(screen.getByText("Butir kartu")).toBeInTheDocument();
  });
});

describe("SplitText", () => {
  it("splits words while keeping one accessible label", () => {
    render(<SplitText as="h2" text="Tunjukkan tanganmu." emphasis={["tanganmu."]} />);

    const heading = screen.getByRole("heading", { name: "Tunjukkan tanganmu." });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent("Tunjukkan tanganmu.");
    expect(screen.getByText("Tunjukkan")).toHaveClass("inline-block");
    expect(screen.getByText("tanganmu.")).toHaveClass("italic");
  });

  it("can split by letter with a stable accessible label on a non-heading tag", () => {
    const { container } = render(<SplitText text="HALO" by="letter" />);

    const label = screen.getByText("HALO");
    expect(label).toHaveClass("sr-only");
    expect(label).not.toHaveAttribute("aria-label");
    expect(container.querySelectorAll("span[aria-hidden='true']")).toHaveLength(4);
  });
});

describe("Counter", () => {
  it("starts at the from value with the Indonesian number format", () => {
    render(<Counter from={0} to={21} />);

    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("supports a custom formatter", () => {
    render(<Counter from={12} to={21} format={(value) => `${Math.round(value)}%`} />);

    expect(screen.getByText("12%")).toBeInTheDocument();
  });
});

describe("Marquee", () => {
  it("duplicates the track and marks it as decorative", () => {
    const { container } = render(
      <Marquee ariaLabel="Abjad A sampai Z">
        <span>A</span>
        <span>B</span>
      </Marquee>,
    );

    expect(screen.getByText("Abjad A sampai Z")).toHaveClass("sr-only");
    expect(screen.getAllByText("A")).toHaveLength(2);
    expect(container.querySelector("[data-decorative='true']")).toBeInTheDocument();
  });
});

describe("ScrollProgress", () => {
  it("renders a decorative signal bar", () => {
    const { container } = render(<ScrollProgress />);
    const bar = container.firstElementChild;

    expect(bar).toHaveAttribute("aria-hidden", "true");
    expect(bar).toHaveClass("bg-signal");
  });
});
