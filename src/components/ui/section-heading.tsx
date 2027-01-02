import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  titleAs?: "h2" | "h3";
  id?: string;
  className?: string;
  /** Aktifkan reveal bertahap: eyebrow, judul per kata, lalu deskripsi. */
  reveal?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  titleAs: Title = "h2",
  id,
  className,
  reveal = false,
}: SectionHeadingProps) {
  const centered = align === "center";
  const titleClassName = cn("font-display text-h2 text-balance text-fg", centered && "text-center");
  const canRevealTitle = reveal && typeof title === "string";

  const eyebrowNode = eyebrow ? (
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
  ) : null;

  const descriptionNode = description ? (
    <p className="max-w-[62ch] text-base text-fg-muted md:text-lg">{description}</p>
  ) : null;

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        centered ? "mx-auto max-w-3xl items-center text-center" : "max-w-4xl items-start",
        className,
      )}
    >
      {eyebrowNode ? (
        reveal ? (
          <Reveal variant="fade" className={cn(centered && "flex justify-center")}>
            {eyebrowNode}
          </Reveal>
        ) : (
          eyebrowNode
        )
      ) : null}

      {canRevealTitle ? (
        <SplitText
          as={Title}
          id={id}
          text={title}
          by="word"
          className={cn(titleClassName, "block")}
          delay={0.04}
        />
      ) : (
        <Title id={id} className={titleClassName}>
          {title}
        </Title>
      )}

      {descriptionNode ? (
        reveal ? (
          <Reveal variant="rise" delay={0.22}>
            {descriptionNode}
          </Reveal>
        ) : (
          descriptionNode
        )
      ) : null}
    </div>
  );
}
