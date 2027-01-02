import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useStepAutoplay } from "@/features/landing/hooks/use-step-autoplay";

describe("useStepAutoplay", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("cycles through the steps while playing and wraps to the first step", () => {
    const { result } = renderHook(() =>
      useStepAutoplay({ stepCount: 3, intervalMs: 5000, playing: true }),
    );

    expect(result.current.activeStep).toBe(0);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.activeStep).toBe(1);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.activeStep).toBe(2);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.activeStep).toBe(0);
  });

  it("does not advance while paused and resumes with a fresh interval", () => {
    const { result, rerender } = renderHook(
      ({ playing }) => useStepAutoplay({ stepCount: 3, intervalMs: 5000, playing }),
      { initialProps: { playing: false } },
    );

    act(() => {
      vi.advanceTimersByTime(15000);
    });
    expect(result.current.activeStep).toBe(0);

    rerender({ playing: true });
    act(() => {
      vi.advanceTimersByTime(4999);
    });
    expect(result.current.activeStep).toBe(0);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.activeStep).toBe(1);
  });

  it("restarts the interval after a manual selection, including the active step", () => {
    const { result } = renderHook(() =>
      useStepAutoplay({ stepCount: 3, intervalMs: 5000, playing: true }),
    );

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    act(() => {
      result.current.selectStep(0);
    });
    act(() => {
      vi.advanceTimersByTime(4999);
    });
    expect(result.current.activeStep).toBe(0);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.activeStep).toBe(1);
  });

  it("selects a valid step manually and clamps invalid input", () => {
    const { result } = renderHook(() =>
      useStepAutoplay({ stepCount: 3, intervalMs: 5000, playing: false }),
    );

    act(() => {
      result.current.selectStep(2);
    });
    expect(result.current.activeStep).toBe(2);
    act(() => {
      result.current.selectStep(99);
    });
    expect(result.current.activeStep).toBe(2);
    act(() => {
      result.current.selectStep(-4);
    });
    expect(result.current.activeStep).toBe(0);
    act(() => {
      result.current.selectStep(Number.NaN);
    });
    expect(result.current.activeStep).toBe(0);
  });
});
