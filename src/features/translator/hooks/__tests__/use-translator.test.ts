import { act, renderHook } from "@testing-library/react";
import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { TranslatorClassifier } from "@/features/translator/domain/classifier";
import type { LandmarkerLike } from "@/lib/ml/landmarker";

const trackingMock = vi.hoisted(() => ({
  lastOptions: null as null | {
    onFrame?: (result: HandLandmarkerResult) => void;
    onError?: (error: unknown) => void;
  },
}));

vi.mock("@/features/camera/hooks/use-hand-tracking", () => ({
  useHandTracking: (options: {
    onFrame?: (result: HandLandmarkerResult) => void;
    onError?: (error: unknown) => void;
  }) => {
    trackingMock.lastOptions = options;
    return {
      handCount: 1,
      lowLight: false,
      subscribe: () => () => {},
      getHands: () => [],
    };
  },
}));

import { useTranslator } from "../use-translator";

const landmarkerStub = {} as LandmarkerLike;

function makeResult(handedness: "Left" | "Right" = "Right"): HandLandmarkerResult {
  const landmarks = Array.from({ length: 21 }, (_, index) => ({
    x: 0.5,
    y: 0.5 - index * 0.01,
    z: 0,
  }));
  return {
    landmarks: [landmarks],
    handedness: [[{ categoryName: handedness, score: 0.99, index: 0, displayName: "" }]],
  } as unknown as HandLandmarkerResult;
}

function emptyResult(): HandLandmarkerResult {
  return { landmarks: [], handedness: [] } as unknown as HandLandmarkerResult;
}

function createVideo(): HTMLVideoElement {
  const video = document.createElement("video");
  Object.defineProperty(video, "videoWidth", { configurable: true, value: 640 });
  Object.defineProperty(video, "videoHeight", { configurable: true, value: 480 });
  return video;
}

function createClassifier(
  predict: TranslatorClassifier["predict"] = vi
    .fn()
    .mockResolvedValue({ label: "A", confidence: 0.95 }),
): TranslatorClassifier {
  return { predict };
}

describe("useTranslator", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    trackingMock.lastOptions = null;
  });

  it("commits a letter only after smoothing window and stability hold", async () => {
    let clock = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => clock);
    const video = createVideo();
    const classifier = createClassifier();
    const { result } = renderHook(() =>
      useTranslator({
        video: { current: video },
        landmarker: landmarkerStub,
        classifier,
        sensitivity: "sedang",
      }),
    );

    const emit = async (frame: HandLandmarkerResult): Promise<void> => {
      await act(async () => {
        trackingMock.lastOptions?.onFrame?.(frame);
        await Promise.resolve();
        await Promise.resolve();
      });
    };

    for (let index = 0; index < 7; index += 1) {
      await emit(makeResult());
    }
    expect(result.current.text).toBe("");
    expect(result.current.prediction).toEqual({ label: "A", confidence: 0.95 });

    clock = 1700;
    await emit(makeResult());
    expect(result.current.text).toBe("A");
    expect(result.current.announcement).toEqual({ id: 1, type: "letter", value: "A" });
    expect(classifier.predict).toHaveBeenCalledWith(expect.any(Float32Array));

    act(() => result.current.appendSpace());
    expect(result.current.text).toBe("A ");

    act(() => result.current.removeLastCharacter());
    expect(result.current.text).toBe("A");

    act(() => result.current.clearText());
    expect(result.current.text).toBe("");
    expect(result.current.prediction).toEqual({ label: "A", confidence: 0.95 });

    act(() => result.current.resetSession());
    expect(result.current.text).toBe("");
    expect(result.current.prediction).toBeNull();
  });

  it("clears prediction and reports errors when the classifier fails", async () => {
    const video = createVideo();
    const predict = vi.fn().mockRejectedValue(new Error("tf error"));
    const { result } = renderHook(() =>
      useTranslator({
        video: { current: video },
        landmarker: landmarkerStub,
        classifier: { predict },
        sensitivity: "sedang",
      }),
    );

    await act(async () => {
      trackingMock.lastOptions?.onFrame?.(makeResult());
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.prediction).toBeNull();
    expect(result.current.predictionFailed).toBe(true);
    expect(result.current.text).toBe("");
  });

  it("does not classify when no model is available or no hand is visible", async () => {
    const video = createVideo();
    const predict = vi.fn().mockResolvedValue({ label: "A", confidence: 0.99 });
    const { result, rerender } = renderHook(
      ({ classifier }: { classifier: TranslatorClassifier | null }) =>
        useTranslator({
          video: { current: video },
          landmarker: landmarkerStub,
          classifier,
          sensitivity: "sedang",
        }),
      { initialProps: { classifier: null as TranslatorClassifier | null } },
    );

    await act(async () => {
      trackingMock.lastOptions?.onFrame?.(makeResult());
      await Promise.resolve();
    });
    expect(predict).not.toHaveBeenCalled();
    expect(result.current.text).toBe("");

    rerender({ classifier: { predict } });
    await act(async () => {
      trackingMock.lastOptions?.onFrame?.(emptyResult());
      await Promise.resolve();
    });
    expect(predict).not.toHaveBeenCalled();
    expect(result.current.prediction).toBeNull();
  });

  it("keeps a single inference in flight and forwards tracking errors", async () => {
    const video = createVideo();
    let resolvePrediction: ((value: { label: string; confidence: number }) => void) | null = null;
    const predict = vi.fn(
      () =>
        new Promise<{ label: string; confidence: number }>((resolve) => {
          resolvePrediction = resolve;
        }),
    );
    const onTrackingError = vi.fn();
    renderHook(() =>
      useTranslator({
        video: { current: video },
        landmarker: landmarkerStub,
        classifier: { predict },
        sensitivity: "sedang",
        onTrackingError,
      }),
    );

    await act(async () => {
      trackingMock.lastOptions?.onFrame?.(makeResult());
      trackingMock.lastOptions?.onFrame?.(makeResult());
      await Promise.resolve();
    });
    expect(predict).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolvePrediction?.({ label: "A", confidence: 0.95 });
      await Promise.resolve();
      await Promise.resolve();
    });

    await act(async () => {
      trackingMock.lastOptions?.onFrame?.(makeResult());
      await Promise.resolve();
    });
    expect(predict).toHaveBeenCalledTimes(2);

    const error = new Error("tracking");
    trackingMock.lastOptions?.onError?.(error);
    expect(onTrackingError).toHaveBeenCalledWith(error);
  });
});
