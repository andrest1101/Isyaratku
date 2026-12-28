"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { HandConstellation, type HandPoseName } from "@/components/ui/hand-constellation";
import { SectionHeading } from "@/components/ui/section-heading";
import { designContent } from "@/content/id/design";

const { constellation } = designContent;

const DRAW_DURATION_MS = 900;

function useReplayDraw() {
  const [draw, setDraw] = useState(1);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (runId === 0) {
      return;
    }

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / DRAW_DURATION_MS);
      setDraw(progress);

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [runId]);

  function replay() {
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      setDraw(1);
      return;
    }

    setDraw(0);
    setRunId((value) => value + 1);
  }

  function changeDraw(next: number) {
    setRunId(0);
    setDraw(next);
  }

  return { draw, replay, changeDraw };
}

export function ConstellationSection() {
  const [pose, setPose] = useState<HandPoseName>("open");
  const { draw, replay, changeDraw } = useReplayDraw();
  const activePose =
    constellation.poses.find((item) => item.value === pose) ?? constellation.poses[0];
  const sliderValue = Math.round(draw * 100);

  return (
    <section id="konstelasi" className="scroll-mt-24 border-t border-border py-24 md:py-36">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow={constellation.eyebrow}
          title={constellation.title}
          description={constellation.description}
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="flex flex-col gap-6 rounded-panel border border-border bg-ink bg-noise p-6 text-on-ink md:p-8">
            <div className="grid grid-cols-3 gap-4">
              {constellation.poses.map((item) => (
                <figure
                  key={item.value}
                  className="flex flex-col items-center gap-3 rounded-card border border-ink-soft bg-ink-deep/40 p-4"
                >
                  <HandConstellation
                    pose={item.value}
                    label={`${constellation.poseLabel}: ${item.label}`}
                    className="max-w-32"
                  />
                  <figcaption className="font-mono text-label text-on-ink uppercase">
                    {item.label}
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="flex flex-1 flex-col gap-3">
              <p className="font-mono text-label text-signal uppercase">
                {constellation.secondHandLabel}
              </p>
              <div className="flex flex-1 items-center justify-center gap-8 rounded-card border border-ink-soft bg-ink-deep/40 p-5">
                <HandConstellation
                  pose="open"
                  tone="signal"
                  label={`${constellation.secondHandLabel}: ${constellation.poses[0]?.label ?? ""}`}
                  className="max-w-36"
                />
                <HandConstellation
                  pose="pinch"
                  tone="success"
                  label={`${constellation.secondHandLabel}: ${constellation.poses[1]?.label ?? ""}`}
                  className="max-w-36 -scale-x-100"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6 rounded-panel border border-border bg-surface p-6 md:p-8">
            <div className="flex flex-wrap gap-3">
              {constellation.poses.map((item) => (
                <Chip
                  key={item.value}
                  selected={pose === item.value}
                  onClick={() => setPose(item.value)}
                >
                  {item.label}
                </Chip>
              ))}
            </div>

            <div className="rounded-card border border-border bg-surface-2 p-6">
              <HandConstellation
                pose={pose}
                draw={draw}
                label={`${constellation.poseLabel}: ${activePose?.label ?? ""}`}
                className="mx-auto max-w-64"
              />
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="constellation-draw" className="text-sm font-medium text-fg">
                  {constellation.progressLabel}
                </label>
                <span className="font-mono text-sm text-fg-muted">{sliderValue}%</span>
              </div>
              <input
                id="constellation-draw"
                type="range"
                min={0}
                max={100}
                step={1}
                value={sliderValue}
                onChange={(event) => changeDraw(Number(event.target.value) / 100)}
                className="h-12 w-full cursor-pointer accent-signal"
              />
            </div>

            <Button variant="secondary" onClick={replay} className="w-fit">
              <RotateCcw aria-hidden="true" size={18} strokeWidth={1.75} />
              {constellation.replay}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
