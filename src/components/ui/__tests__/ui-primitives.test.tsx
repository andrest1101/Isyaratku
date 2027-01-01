import { fireEvent, render, screen } from "@testing-library/react";
import { Info } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { LetterTile } from "@/components/ui/letter-tile";
import { SectionHeading } from "@/components/ui/section-heading";

describe("Button", () => {
  it("renders each variant with the shared 48px minimum height", () => {
    const { rerender } = render(<Button>Mulai</Button>);
    const primary = screen.getByRole("button", { name: "Mulai" });

    expect(primary).toHaveAttribute("type", "button");
    expect(primary).toHaveClass("min-h-12", "bg-signal", "shadow-hard");

    rerender(<Button variant="secondary">Belajar</Button>);
    expect(screen.getByRole("button", { name: "Belajar" })).toHaveClass("border-border-strong");

    rerender(<Button variant="ghost">Lihat</Button>);
    expect(screen.getByRole("button", { name: "Lihat" })).toHaveClass("border-transparent");
  });

  it("fires click and blocks disabled interaction", () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Kirim</Button>);

    fireEvent.click(screen.getByRole("button", { name: "Kirim" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} disabled>
        Kirim
      </Button>,
    );

    const disabled = screen.getByRole("button", { name: "Kirim" });
    expect(disabled).toBeDisabled();
    fireEvent.click(disabled);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("Badge and Chip", () => {
  it("renders a badge with an icon and semantic tone", () => {
    const { container } = render(
      <Badge tone="success" icon={Info}>
        Tersimpan
      </Badge>,
    );

    expect(screen.getByText("Tersimpan")).toBeInTheDocument();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.firstChild).toHaveClass("border-success/50");
  });

  it("reflects chip selection with aria-pressed and a check icon", () => {
    const onClick = vi.fn();
    const { container, rerender } = render(
      <Chip selected={false} onClick={onClick}>
        Semua
      </Chip>,
    );
    const chip = screen.getByRole("button", { name: "Semua" });

    expect(chip).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(chip);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Chip selected={true} onClick={onClick}>
        Semua
      </Chip>,
    );

    expect(screen.getByRole("button", { name: "Semua" })).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelectorAll("svg")).toHaveLength(1);
  });
});

describe("LetterTile", () => {
  it("keeps status non-color-only with check and lock icons", () => {
    const { container, rerender } = render(<LetterTile letter="A" status="default" />);

    expect(screen.getByText("A")).toBeInTheDocument();
    expect(container.querySelectorAll("svg")).toHaveLength(0);

    rerender(<LetterTile letter="A" status="learned" ariaLabel="A, sudah dipelajari" />);
    expect(screen.getByRole("img", { name: "A, sudah dipelajari" })).toBeInTheDocument();
    expect(container.querySelectorAll("svg")).toHaveLength(1);
    expect(container.querySelector(".absolute.top-2.right-2")).toBeNull();
    expect(container.querySelector("svg")?.parentElement?.parentElement).toHaveClass("h-4");

    rerender(<LetterTile letter="A" status="locked" ariaLabel="A, terkunci" />);
    expect(screen.getByRole("img", { name: "A, terkunci" })).toHaveClass("opacity-60");
    expect(container.querySelectorAll("svg")).toHaveLength(1);
    expect(container.querySelector(".absolute.top-2.right-2")).toBeNull();
    expect(container.querySelector("svg")?.parentElement?.parentElement).toHaveClass("h-4");
  });

  it("marks the active tile with a signal bar", () => {
    const { container } = render(
      <LetterTile letter="B" status="active" ariaLabel="B, sedang aktif" />,
    );

    expect(screen.getByRole("img", { name: "B, sedang aktif" })).toHaveClass("border-signal");
    expect(container.querySelectorAll("svg")).toHaveLength(0);
  });
});

describe("Container and SectionHeading", () => {
  it("renders layout primitives with token-based typography", () => {
    const { container } = render(
      <Container as="section" className="test-container">
        <SectionHeading
          eyebrow="Label"
          title="Judul bagian"
          description="Penjelasan singkat."
          titleAs="h3"
        />
      </Container>,
    );

    const section = container.querySelector("section");
    expect(section).toHaveClass("test-container", "max-w-7xl");
    expect(screen.getByRole("heading", { level: 3, name: "Judul bagian" })).toHaveClass("text-h2");
    expect(screen.getByText("Label")).toHaveClass("text-label");
    expect(screen.getByText("Penjelasan singkat.")).toBeInTheDocument();
  });
});
