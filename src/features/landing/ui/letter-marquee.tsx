import { Marquee } from "@/components/motion/marquee";
import { landingContent } from "@/content/id/landing";

const content = landingContent.marquee;
const letters = Array.from(content.alphabet);

export function LetterMarquee() {
  return (
    <section className="relative overflow-hidden py-10 md:py-14">
      <div className="-mx-4 rotate-[-2deg] border-y-2 border-ink bg-signal py-4 md:-mx-8 md:py-5">
        <Marquee speed={36} ariaLabel={content.screenReaderLabel}>
          <div className="flex items-center gap-3 px-3 md:gap-4">
            {letters.map((letter) => (
              <span
                key={letter}
                aria-hidden="true"
                className="flex size-16 shrink-0 items-center justify-center rounded-control border-2 border-ink bg-bg font-display text-3xl font-extrabold text-fg shadow-[3px_3px_0_0_var(--ink)] transition-transform duration-200 ease-expo motion-safe:hover:-translate-y-2 motion-safe:hover:-rotate-3 md:size-20 md:text-4xl"
              >
                {letter}
              </span>
            ))}
          </div>
        </Marquee>
      </div>
    </section>
  );
}
