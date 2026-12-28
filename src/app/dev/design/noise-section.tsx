"use client";

import { Camera, CameraOff } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { designContent } from "@/content/id/design";

const { noise } = designContent;

export function NoiseSection() {
  const [cameraActive, setCameraActive] = useState(false);

  useEffect(() => {
    return () => {
      delete document.documentElement.dataset.cameraActive;
    };
  }, []);

  function toggleCameraSimulation() {
    const next = !cameraActive;

    if (next) {
      document.documentElement.dataset.cameraActive = "true";
    } else {
      delete document.documentElement.dataset.cameraActive;
    }

    setCameraActive(next);
  }

  return (
    <section id="butir" className="scroll-mt-24 border-t border-border py-24 md:py-36">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow={noise.eyebrow}
          title={noise.title}
          description={noise.description}
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="relative flex min-h-72 flex-col justify-between gap-8 overflow-hidden rounded-panel border border-ink-soft bg-ink bg-noise p-6 text-on-ink md:p-10">
            <span
              aria-hidden="true"
              className="absolute top-4 left-4 size-8 border-t-4 border-l-4 border-signal"
            />
            <span
              aria-hidden="true"
              className="absolute top-4 right-4 size-8 border-t-4 border-r-4 border-signal"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-4 left-4 size-8 border-b-4 border-l-4 border-signal"
            />
            <span
              aria-hidden="true"
              className="absolute right-4 bottom-4 size-8 border-r-4 border-b-4 border-signal"
            />

            <p className="font-mono text-label text-signal uppercase">{noise.decorativeLabel}</p>

            <div
              className="relative flex items-center justify-center gap-6 py-8"
              aria-hidden="true"
            >
              {[0, 1, 2, 3, 4].map((dot) => (
                <span
                  key={dot}
                  data-decorative="true"
                  style={{ animationDelay: `${dot * 0.28}s` }}
                  className="size-4 animate-decorative-pulse rounded-pill bg-signal md:size-5"
                />
              ))}
            </div>

            <p className="font-mono text-xs text-on-ink/80 uppercase">{noise.noiseMeta}</p>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-panel border border-border bg-surface p-6 md:p-8">
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                {cameraActive ? (
                  <Camera
                    aria-hidden="true"
                    size={22}
                    strokeWidth={1.75}
                    className="mt-0.5 shrink-0 text-signal-text"
                  />
                ) : (
                  <CameraOff
                    aria-hidden="true"
                    size={22}
                    strokeWidth={1.75}
                    className="mt-0.5 shrink-0 text-fg-muted"
                  />
                )}
                <p aria-live="polite" className="text-base font-medium text-fg">
                  {cameraActive ? noise.pausedStatus : noise.runningStatus}
                </p>
              </div>
            </div>

            <Button
              variant={cameraActive ? "primary" : "secondary"}
              magnetic={false}
              aria-pressed={cameraActive}
              onClick={toggleCameraSimulation}
              className="w-fit"
            >
              {cameraActive ? (
                <CameraOff aria-hidden="true" size={18} strokeWidth={1.75} />
              ) : (
                <Camera aria-hidden="true" size={18} strokeWidth={1.75} />
              )}
              {cameraActive ? noise.resumeLabel : noise.pauseLabel}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
