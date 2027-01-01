"use client";

import { motion } from "motion/react";

import { usePrefersReducedMotion } from "@/lib/a11y/use-prefers-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

type SplitTextTag = "h1" | "h2" | "h3" | "p" | "span" | "div";

interface SplitTextProps {
  text: string;
  as?: SplitTextTag;
  by?: "word" | "letter";
  emphasis?: readonly string[];
  delay?: number;
  className?: string;
  immediate?: boolean;
}

export function SplitText({
  text,
  as: Tag = "span",
  by = "word",
  emphasis = [],
  delay = 0,
  className,
  immediate = false,
}: SplitTextProps) {
  const reducedMotion = usePrefersReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  // aria-label hanya sah pada elemen dengan peran yang mendukung penamaan
  // (mis. heading). Untuk span, teks asli disediakan sebagai teks sr-only.
  const canLabelContainer = Tag === "h1" || Tag === "h2" || Tag === "h3";

  if (by === "letter") {
    return (
      <Tag
        className={cn("inline-block", className)}
        aria-label={canLabelContainer ? text : undefined}
      >
        {canLabelContainer ? null : <span className="sr-only">{text}</span>}
        {Array.from(text).map((character, index) =>
          character === " " ? (
            <span key={`space-${index}`} aria-hidden="true" className="inline-block w-[0.25em]" />
          ) : immediate || reducedMotion ? (
            <span key={`${character}-${index}`} aria-hidden="true" className="inline-block">
              {character}
            </span>
          ) : (
            <motion.span
              key={`${character}-${index}`}
              aria-hidden="true"
              className="inline-block"
              initial={{ y: "0.6em" }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: motionTokens.duration.normal,
                ease: motionTokens.ease,
                delay: delay + index * motionTokens.stagger * 0.5,
              }}
            >
              {character}
            </motion.span>
          ),
        )}
      </Tag>
    );
  }

  return (
    <Tag
      className={cn("inline-block", className)}
      aria-label={canLabelContainer ? text : undefined}
    >
      {canLabelContainer ? null : <span className="sr-only">{text}</span>}
      {words.map((word, index) => {
        const isEmphasized = emphasis.includes(word);

        return (
          <span
            key={`${word}-${index}`}
            aria-hidden="true"
            className={cn(
              "inline-flex overflow-hidden pb-[0.08em] align-bottom",
              index < words.length - 1 && "mr-[0.24em]",
            )}
          >
            {immediate || reducedMotion ? (
              <span className={cn("inline-block", isEmphasized && "italic")}>{word}</span>
            ) : (
              <motion.span
                className={cn("inline-block", isEmphasized && "italic")}
                initial={{ y: "0.5em" }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: motionTokens.duration.normal,
                  ease: motionTokens.ease,
                  delay: delay + index * motionTokens.stagger,
                }}
              >
                {word}
              </motion.span>
            )}
          </span>
        );
      })}
    </Tag>
  );
}

export type { SplitTextProps, SplitTextTag };
