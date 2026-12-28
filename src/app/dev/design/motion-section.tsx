import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Counter } from "@/components/motion/counter";
import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { designContent } from "@/content/id/design";

const { motion } = designContent;

export function MotionSection() {
  const letters = Array.from(motion.alphabet);

  return (
    <section id="gerak" className="scroll-mt-24 border-t border-border py-24 md:py-36">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow={motion.eyebrow}
          title={motion.title}
          description={motion.description}
        />

        <div className="flex flex-col gap-5">
          <h3 className="font-display text-h3 text-fg">{motion.revealTitle}</h3>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {motion.revealItems.map((item) => (
              <Reveal key={item.variant} variant={item.variant}>
                <div className="flex h-full flex-col gap-3 rounded-card border border-border bg-surface p-6">
                  <span aria-hidden="true" className="h-1.5 w-10 rounded-pill bg-signal" />
                  <p className="font-display text-xl font-bold text-fg">{item.label}</p>
                  <p className="text-base text-fg-muted">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="flex flex-col justify-center gap-4 rounded-panel border border-border bg-ink bg-noise p-6 text-on-ink md:p-10">
            <SplitText
              as="p"
              by="word"
              text={motion.splitSample}
              emphasis={motion.splitEmphasis}
              className="font-display text-h2 text-on-ink"
            />
          </div>

          <div className="flex flex-col gap-5 rounded-panel border border-border bg-surface p-6 md:p-10">
            <h3 className="font-display text-h3 text-fg">{motion.counterTitle}</h3>
            <dl className="grid grid-cols-2 gap-4">
              {motion.counters.map((counter) => (
                <div
                  key={counter.label}
                  className="flex flex-col gap-1 rounded-card border border-border bg-surface-2 p-5"
                >
                  <dt className="text-sm text-fg-muted">{counter.label}</dt>
                  <dd className="font-mono text-4xl font-semibold text-fg md:text-5xl">
                    <Counter to={counter.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h3 className="font-display text-h3 text-fg">{motion.marqueeTitle}</h3>
            <p className="max-w-[62ch] text-base text-fg-muted">{motion.marqueeDescription}</p>
          </div>
          <div className="overflow-hidden py-4">
            <div className="[transform:rotate(-2deg)] rounded-card border-y border-border bg-surface-2 py-4">
              <Marquee ariaLabel={motion.marqueeLabel}>
                {letters.map((letter, index) => (
                  <span
                    key={`${letter}-${index}`}
                    className="mx-2 inline-flex size-12 items-center justify-center rounded-control border border-border bg-surface font-display text-2xl font-extrabold text-fg md:size-14 md:text-3xl"
                  >
                    {letter}
                  </span>
                ))}
              </Marquee>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
