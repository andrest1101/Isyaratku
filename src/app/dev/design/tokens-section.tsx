import type { CSSProperties } from "react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { Container } from "@/components/ui/container";
import { LetterTile } from "@/components/ui/letter-tile";
import { SectionHeading } from "@/components/ui/section-heading";
import { designContent } from "@/content/id/design";
import { cn } from "@/lib/utils";

const { tokens, themeMirror } = designContent;

function tokenStyle(token: string): CSSProperties {
  return { backgroundColor: `var(${token})` };
}

export function TokensSection() {
  return (
    <section id="token" className="scroll-mt-24 border-t border-border py-24 md:py-36">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow={tokens.eyebrow}
          title={tokens.title}
          description={tokens.description}
        />

        <div className="flex flex-col gap-4">
          <h3 className="font-display text-h3 text-fg">{tokens.colorsTitle}</h3>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {tokens.colors.map((item) => (
              <li
                key={item.token}
                className="overflow-hidden rounded-card border border-border bg-surface"
              >
                <div
                  aria-hidden="true"
                  className="h-20 border-b border-border"
                  style={tokenStyle(item.token)}
                />
                <div className="flex flex-col gap-1 p-4">
                  <span className="text-sm font-semibold text-fg">{item.label}</span>
                  <code className="font-mono text-xs text-fg-muted">{item.token}</code>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <h3 className="font-display text-h3 text-fg">{tokens.typographyTitle}</h3>
            <div className="flex flex-col divide-y divide-border rounded-card border border-border bg-surface">
              {tokens.typography.map((item) => (
                <div key={item.label} className="flex flex-col gap-2 p-5 md:p-6">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-label text-fg-muted uppercase">
                      {item.label}
                    </span>
                    <code className="font-mono text-xs text-fg-muted">{item.className}</code>
                  </div>
                  <div className="break-words text-fg">
                    <p
                      className={cn(
                        item.className,
                        /^text-(hero|h2|h3|result)/.test(item.className) && "font-display",
                      )}
                    >
                      {item.sample}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="font-display text-h3 text-fg">{tokens.shapeTitle}</h3>
            <div className="grid grid-cols-2 gap-3">
              {tokens.radii.map((item) => (
                <div key={item.label} className="flex flex-col gap-3">
                  <div
                    className={cn(
                      "h-24 border-2 border-border bg-surface-2 md:h-28",
                      item.className,
                    )}
                    aria-hidden="true"
                  />
                  <span className="text-sm text-fg-muted">{item.label}</span>
                </div>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {tokens.shadows.map((item) => (
                <div
                  key={item.label}
                  className={cn(
                    "flex min-h-24 items-end rounded-card border border-border bg-surface p-4",
                    item.className,
                  )}
                >
                  <span className="text-sm font-medium text-fg">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <SectionHeading
            eyebrow={themeMirror.eyebrow}
            title={themeMirror.title}
            description={themeMirror.description}
            titleAs="h3"
            className="max-w-3xl"
          />
          <div className="grid gap-4 md:grid-cols-2">
            {(
              [
                { key: "light", label: themeMirror.lightLabel, className: "light" },
                { key: "dark", label: themeMirror.darkLabel, className: "dark" },
              ] as const
            ).map((panel) => (
              <div
                key={panel.key}
                data-theme-panel={panel.key}
                className={cn(
                  "flex flex-col gap-5 rounded-panel border border-border bg-bg p-6 text-fg md:p-8",
                  panel.className,
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <h4 className="font-display text-h3 text-fg">{panel.label}</h4>
                  <Badge tone="signal">{themeMirror.badge}</Badge>
                </div>
                <div className="rounded-card border border-border bg-surface p-5 shadow-card">
                  <p className="font-display text-xl font-bold text-fg">{themeMirror.cardTitle}</p>
                  <p className="mt-1 text-base text-fg-muted">{themeMirror.cardBody}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href="#komponen"
                    className={buttonVariants({ variant: "primary", size: "md" })}
                  >
                    {themeMirror.cta}
                  </a>
                  <LetterTile
                    letter={designContent.motion.alphabet.charAt(0)}
                    status="active"
                    size="sm"
                    className="w-16"
                    ariaLabel={themeMirror.tileAriaLabel}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
