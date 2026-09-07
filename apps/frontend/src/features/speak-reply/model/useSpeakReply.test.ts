import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { synthesizeSpeech } from "@/shared/api";
import { useSpeechSynthesis } from "@/shared/lib/webSpeech";
import { useSpeakReply } from "./useSpeakReply";

vi.mock("@/shared/lib/webSpeech", () => ({
  useSpeechSynthesis: vi.fn(),
}));

vi.mock("@/shared/api", () => ({
  synthesizeSpeech: vi.fn(),
}));

const browserSpeak = vi.fn();
const browserCancel = vi.fn();

class FakeAudio {
  onplay: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  pause = vi.fn();
  play = vi.fn().mockImplementation(() => {
    this.onplay?.();
    return Promise.resolve();
  });
}

beforeEach(() => {
  browserSpeak.mockClear();
  browserCancel.mockClear();
  vi.mocked(useSpeechSynthesis).mockReturnValue({
    isSupported: true,
    isSpeaking: false,
    speak: browserSpeak,
    cancel: browserCancel,
  });
  vi.stubGlobal("Audio", FakeAudio);
  vi.stubGlobal("URL", { ...URL, createObjectURL: vi.fn().mockReturnValue("blob:mock") });
});

describe("useSpeakReply", () => {
  it("starts disabled and does not speak", async () => {
    const { result } = renderHook(() => useSpeakReply());

    act(() => result.current.speak("hello"));

    expect(result.current.enabled).toBe(false);
    expect(synthesizeSpeech).not.toHaveBeenCalled();
  });

  it("plays ElevenLabs audio once enabled", async () => {
    vi.mocked(synthesizeSpeech).mockResolvedValue(new Blob());
    const { result } = renderHook(() => useSpeakReply());

    act(() => result.current.toggle());
    await act(async () => {
      result.current.speak("hello");
      await Promise.resolve();
    });

    expect(synthesizeSpeech).toHaveBeenCalledWith("hello");
    expect(browserSpeak).not.toHaveBeenCalled();
    await waitFor(() => expect(result.current.isSpeaking).toBe(true));
  });

  it("falls back to the browser voice when ElevenLabs fails", async () => {
    vi.mocked(synthesizeSpeech).mockRejectedValue(new Error("quota exceeded"));
    const { result } = renderHook(() => useSpeakReply());

    act(() => result.current.toggle());
    await act(async () => {
      result.current.speak("hello");
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(browserSpeak).toHaveBeenCalledWith("hello");
  });

  it("cancels any speech in progress when disabled", () => {
    const { result } = renderHook(() => useSpeakReply());

    act(() => result.current.toggle());
    act(() => result.current.toggle());

    expect(browserCancel).toHaveBeenCalled();
    expect(result.current.enabled).toBe(false);
  });
});
