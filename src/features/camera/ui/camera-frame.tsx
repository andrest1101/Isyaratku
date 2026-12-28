import type { ReactNode } from "react";

export interface CameraFrameProps {
  handDetected: boolean;
  children: ReactNode;
}

export function CameraFrame({ handDetected, children }: CameraFrameProps) {
  return (
    <div
      className="relative overflow-hidden rounded-panel border border-border bg-ink bg-noise"
      data-testid="camera-frame"
    >
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 size-5 border-t-2 border-l-2 border-signal"
      />
      <span
        aria-hidden="true"
        className="absolute top-0 right-0 size-5 border-t-2 border-r-2 border-signal"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-0 size-5 border-b-2 border-l-2 border-signal"
      />
      <span
        aria-hidden="true"
        className="absolute right-0 bottom-0 size-5 border-r-2 border-b-2 border-signal"
      />
      {children}
      {!handDetected ? (
        <div
          aria-hidden="true"
          className="camera-frame-scan pointer-events-none absolute top-1/2 right-0 left-0 h-px bg-signal/70"
        />
      ) : null}
    </div>
  );
}
