"use client";

import { motion, useInView } from "motion/react";
import { Fragment, useRef } from "react";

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
  id?: string;
}

/**
 * Teks dipecah per kata/huruf lalu muncul bertahap saat elemen terlihat.
 * Pemicu berbasis elemen pembungkus (bukan per kata) agar kata yang sedang
 * tergeser di dalam wadah `overflow-hidden` tidak pernah gagal terdeteksi.
 */
export function SplitText({
  text,
  as: Tag = "span",
  by = "word",
  emphasis = [],
  delay = 0,
  className,
  immediate = false,
  id,
}: SplitTextProps) {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, {
    once: true,
    amount: 0.25,
    margin: "0px 0px -10% 0px",
  });
  const shouldAnimate = !immediate && !reducedMotion;
  const words = text.split(/\s+/).filter(Boolean);
  // aria-label hanya sah pada elemen dengan peran yang mendukung penamaan
  // (mis. heading). Untuk span, teks asli disediakan sebagai teks sr-only.
  const canLabelContainer = Tag === "h1" || Tag === "h2" || Tag === "h3";
  const MotionTag = motion[Tag] as typeof motion.div;

  if (by === "letter") {
    return (
      <MotionTag
        ref={containerRef}
        id={id}
        className={cn("inline-block", className)}
        aria-label={canLabelContainer ? text : undefined}
      >
        {canLabelContainer ? null : <span className="sr-only">{text}</span>}
        {Array.from(text).map((character, index) =>
          character === " " ? (
            <span key={`space-${index}`} aria-hidden="true" className="inline-block w-[0.25em]" />
          ) : shouldAnimate ? (
            <motion.span
              key={`${character}-${index}`}
              aria-hidden="true"
              className="inline-block"
              initial={{ y: "0.7em", opacity: 0 }}
              animate={inView ? { y: 0, opacity: 1 } : { y: "0.7em", opacity: 0 }}
              transition={{
                duration: motionTokens.duration.normal,
                ease: motionTokens.ease,
                delay: delay + index * motionTokens.stagger * 0.5,
              }}
            >
              {character}
            </motion.span>
          ) : (
            <span key={`${character}-${index}`} aria-hidden="true" className="inline-block">
              {character}
            </span>
          ),
        )}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      ref={containerRef}
      id={id}
      className={cn("inline-block", className)}
      aria-label={canLabelContainer ? text : undefined}
    >
      {canLabelContainer ? null : <span className="sr-only">{text}</span>}
      {words.map((word, index) => {
        const isEmphasized = emphasis.includes(word);

        return (
          <Fragment key={`${word}-${index}`}>
            <span
              aria-hidden="true"
              className="inline-flex overflow-hidden pb-[0.08em] align-bottom"
            >
              {shouldAnimate ? (
                <motion.span
                  className={cn("inline-block", isEmphasized && "italic")}
                  initial={{ y: "0.65em", opacity: 0 }}
                  animate={inView ? { y: 0, opacity: 1 } : { y: "0.65em", opacity: 0 }}
                  transition={{
                    duration: motionTokens.duration.normal,
                    ease: motionTokens.ease,
                    delay: delay + index * motionTokens.stagger,
                  }}
                >
                  {word}
                </motion.span>
              ) : (
                <span className={cn("inline-block", isEmphasized && "italic")}>{word}</span>
              )}
            </span>
            {index < words.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </MotionTag>
  );
}

export type { SplitTextProps, SplitTextTag };
