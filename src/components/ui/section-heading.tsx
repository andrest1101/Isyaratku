import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  titleAs?: "h2" | "h3";
  id?: string;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  titleAs: Title = "h2",
  id,
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        centered ? "mx-auto max-w-3xl items-center text-center" : "max-w-4xl items-start",
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            "flex items-center gap-3 font-mono text-label font-medium text-fg-muted uppercase",
            centered && "justify-center",
          )}
        >
          <span
            aria-hidden="true"
            data-decorative="true"
            className="section-accent h-0.5 w-8 rounded-pill bg-signal"
          />
          {eyebrow}
        </p>
      ) : null}
      <Title
        id={id}
        className={cn("font-display text-h2 text-balance text-fg", centered && "text-center")}
      >
        {title}
      </Title>
      {description ? (
        <p className="max-w-[62ch] text-base text-fg-muted md:text-lg">{description}</p>
      ) : null}
    </div>
  );
}
