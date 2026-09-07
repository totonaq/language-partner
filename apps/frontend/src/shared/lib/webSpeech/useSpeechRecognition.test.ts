import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SpeechRecognitionLike } from "./types";
import { isSpeechRecognitionSupported, useSpeechRecognition } from "./useSpeechRecognition";

class FakeSpeechRecognition implements SpeechRecognitionLike {
  lang = "";
  interimResults = false;
  continuous = false;
  onresult: SpeechRecognitionLike["onresult"] = null;
  onerror: SpeechRecognitionLike["onerror"] = null;
  onend: SpeechRecognitionLike["onend"] = null;
  start = vi.fn();
  stop = vi.fn(() => this.onend?.());
  addEventListener = vi.fn();
  removeEventListener = vi.fn();
  dispatchEvent = vi.fn(() => true);
}

describe("isSpeechRecognitionSupported", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is false when the browser exposes neither constructor", () => {
    expect(isSpeechRecognitionSupported()).toBe(false);
  });

  it("is true once SpeechRecognition is present", () => {
    vi.stubGlobal("SpeechRecognition", FakeSpeechRecognition);
    expect(isSpeechRecognitionSupported()).toBe(true);
  });
});

describe("useSpeechRecognition", () => {
  let instance: FakeSpeechRecognition;

  beforeEach(() => {
    instance = new FakeSpeechRecognition();
    // A plain function, not vi.fn(...) — vi.fn wraps an arrow function
    // internally and arrow functions can't be called with `new`.
    vi.stubGlobal("SpeechRecognition", function MockSpeechRecognition() {
      return instance;
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it("starts listening and forwards the transcript once recognition ends", () => {
    const { result } = renderHook(() => useSpeechRecognition());

    act(() => result.current.start());
    expect(result.current.isListening).toBe(true);
    expect(instance.start).toHaveBeenCalled();

    act(() => instance.onresult?.({ results: [{ 0: { transcript: "hello there" } }] }));
    expect(result.current.transcript).toBe("hello there");

    act(() => instance.onend?.());
    expect(result.current.isListening).toBe(false);
  });

  it("surfaces recognition errors", () => {
    const { result } = renderHook(() => useSpeechRecognition());

    act(() => result.current.start());
    act(() => instance.onerror?.({ error: "no-speech" }));

    expect(result.current.error).toBe("no-speech");
  });

  it("stops the active recognition on unmount", () => {
    const { result, unmount } = renderHook(() => useSpeechRecognition());

    act(() => result.current.start());
    unmount();

    expect(instance.stop).toHaveBeenCalled();
  });
});
