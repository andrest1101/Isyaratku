import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

describe("cn", () => {
  it("keeps custom font-size tokens alongside custom text colors", () => {
    expect(cn("inline-block font-display text-h2 text-on-ink")).toBe(
      "inline-block font-display text-h2 text-on-ink",
    );
    expect(cn("font-mono text-label uppercase text-signal-text")).toBe(
      "font-mono text-label uppercase text-signal-text",
    );
  });

  it("resolves conflicting custom font sizes and colors", () => {
    expect(cn("text-label text-base")).toBe("text-base");
    expect(cn("text-fg text-fg-muted")).toBe("text-fg-muted");
  });

  it("keeps the noise texture distinct from background colors", () => {
    expect(cn("bg-surface bg-ink bg-noise")).toBe("bg-ink bg-noise");
    expect(cn("border-border border-ink-soft")).toBe("border-ink-soft");
    expect(cn("shadow-card shadow-lift")).toBe("shadow-lift");
  });
});
