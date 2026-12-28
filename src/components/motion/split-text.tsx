"use client";

import { motion } from "motion/react";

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
}

export function SplitText({
  text,
  as: Tag = "span",
  by = "word",
  emphasis = [],
  delay = 0,
  className,
}: SplitTextProps) {
  const words = text.split(/\s+/).filter(Boolean);

  if (by === "letter") {
    return (
      <Tag className={cn("inline-block", className)} aria-label={text}>
        {Array.from(text).map((character, index) =>
          character === " " ? (
            <span key={`space-${index}`} aria-hidden="true" className="inline-block w-[0.25em]" />
          ) : (
            <motion.span
              key={`${character}-${index}`}
              aria-hidden="true"
              className="inline-block"
              initial={{ opacity: 0, y: "0.6em" }}
              whileInView={{ opacity: 1, y: 0 }}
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
    <Tag className={cn("inline-block", className)} aria-label={text}>
      {words.map((word, index) => {
        const isEmphasized = emphasis.includes(word);

        return (
          <motion.span
            key={`${word}-${index}`}
            aria-hidden="true"
            className={cn(
              "inline-flex overflow-hidden pb-[0.08em] align-bottom",
              index < words.length - 1 && "mr-[0.24em]",
            )}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { duration: motionTokens.duration.fast },
              },
            }}
          >
            <motion.span
              className={cn("inline-block", isEmphasized && "italic")}
              variants={{
                hidden: { y: "110%" },
                visible: {
                  y: 0,
                  transition: {
                    duration: motionTokens.duration.normal,
                    ease: motionTokens.ease,
                    delay: delay + index * motionTokens.stagger,
                  },
                },
              }}
            >
              {word}
            </motion.span>
          </motion.span>
        );
      })}
    </Tag>
  );
}

export type { SplitTextProps, SplitTextTag };
