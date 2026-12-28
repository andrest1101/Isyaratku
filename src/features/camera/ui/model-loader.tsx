import { cameraContent } from "@/content/id/camera";

export interface ModelLoaderProps {
  percent: number | null;
}

export function ModelLoader({ percent }: ModelLoaderProps) {
  const modelLoader = cameraContent.modelLoader;

  if (percent === null) {
    return (
      <div
        className="flex items-center gap-3 text-sm text-fg-muted"
        role="status"
        aria-live="polite"
      >
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-border border-t-signal"
        />
        <span>{modelLoader.loadingLabel}</span>
      </div>
    );
  }

  return (
    <div
      className="grid w-full max-w-xs gap-2 text-sm text-fg-muted"
      role="status"
      aria-live="polite"
    >
      <span>{modelLoader.percentText.replace("{percent}", String(percent))}</span>
      <progress
        aria-label={modelLoader.loadingLabel}
        className="h-1.5 w-full overflow-hidden rounded-pill accent-signal"
        max={100}
        value={percent}
      />
    </div>
  );
}
