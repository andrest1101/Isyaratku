import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useSpeech } from "../use-speech";

interface UtteranceStub {
  text: string;
  lang: string;
}

function installSpeech() {
  const speak = vi.fn();
  const cancel = vi.fn();
  const utterances: UtteranceStub[] = [];
  class FakeUtterance {
    text: string;
    lang = "";

    constructor(text: string) {
      this.text = text;
      utterances.push(this as unknown as UtteranceStub);
    }
  }

  Object.defineProperty(window, "speechSynthesis", {
    configurable: true,
    value: { speak, cancel },
  });
  Object.defineProperty(window, "SpeechSynthesisUtterance", {
    configurable: true,
    value: FakeUtterance,
  });

  return { speak, cancel, utterances };
}

function removeSpeech() {
  Reflect.deleteProperty(window, "speechSynthesis");
  Reflect.deleteProperty(window, "SpeechSynthesisUtterance");
}

describe("useSpeech", () => {
  afterEach(() => {
    removeSpeech();
    vi.restoreAllMocks();
  });

  it("reports unavailable and refuses to speak when speechSynthesis is missing", () => {
    const { result } = renderHook(() => useSpeech());

    expect(result.current.availability).toBe("unavailable");
    let spoken: boolean | undefined;
    act(() => {
      spoken = result.current.speak("HALO");
    });
    expect(spoken).toBe(false);
  });

  it("speaks Indonesian text on demand and cancels on unmount", () => {
    const { speak, cancel, utterances } = installSpeech();
    const { result, unmount } = renderHook(() => useSpeech());

    expect(result.current.availability).toBe("available");
    expect(speak).not.toHaveBeenCalled();

    let spoken: boolean | undefined;
    act(() => {
      spoken = result.current.speak("  HALO  ");
    });
    expect(spoken).toBe(true);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(1);
    expect(utterances).toHaveLength(1);
    expect(utterances[0]).toMatchObject({ text: "HALO", lang: "id-ID" });

    act(() => {
      spoken = result.current.speak("   ");
    });
    expect(spoken).toBe(false);
    expect(speak).toHaveBeenCalledTimes(1);

    unmount();
    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it("becomes unavailable when speechSynthesis throws", () => {
    const { speak, cancel } = installSpeech();
    speak.mockImplementation(() => {
      throw new Error("TTS blocked");
    });
    const { result } = renderHook(() => useSpeech());

    act(() => {
      expect(result.current.speak("HALO")).toBe(false);
    });
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(result.current.availability).toBe("unavailable");
  });
});
