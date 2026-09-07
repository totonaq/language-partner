import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isSpeechSynthesisSupported, useSpeechSynthesis } from "./useSpeechSynthesis";

class FakeUtterance {
  text: string;
  lang = "";
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

describe("isSpeechSynthesisSupported", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is false when the browser exposes no speechSynthesis", () => {
    expect(isSpeechSynthesisSupported()).toBe(false);
  });

  it("is true once speechSynthesis is present", () => {
    vi.stubGlobal("speechSynthesis", { speak: vi.fn(), cancel: vi.fn() });
    expect(isSpeechSynthesisSupported()).toBe(true);
  });
});

describe("useSpeechSynthesis", () => {
  const speak = vi.fn((utterance: FakeUtterance) => utterance.onstart?.());
  const cancel = vi.fn();

  beforeEach(() => {
    speak.mockClear();
    cancel.mockClear();
    vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
    vi.stubGlobal("speechSynthesis", { speak, cancel });
  });

  // No afterEach(unstubAllGlobals) here: RTL's own automatic unmount runs as
  // an afterEach registered at import time, which fires after this describe
  // block's afterEach hooks — unstubbing first would pull speechSynthesis
  // out from under the unmount-triggered cleanup effect.

  it("speaks the given text and reports speaking state", () => {
    const { result } = renderHook(() => useSpeechSynthesis());

    act(() => result.current.speak("Hello there"));

    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: "Hello there" }));
    expect(result.current.isSpeaking).toBe(true);
  });

  it("does nothing for empty text", () => {
    const { result } = renderHook(() => useSpeechSynthesis());

    act(() => result.current.speak(""));

    expect(speak).not.toHaveBeenCalled();
  });

  it("cancels speech on unmount", () => {
    const { unmount } = renderHook(() => useSpeechSynthesis());

    unmount();

    expect(cancel).toHaveBeenCalled();
  });
});
