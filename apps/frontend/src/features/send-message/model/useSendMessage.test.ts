import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { streamChatReply } from "@/shared/api";
import { useSendMessage } from "./useSendMessage";

vi.mock("@/shared/api", () => ({
  streamChatReply: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(streamChatReply).mockReset();
});

describe("useSendMessage", () => {
  it("streams deltas and resolves with the full reply", async () => {
    vi.mocked(streamChatReply).mockImplementation(async (_id, _content, onDelta) => {
      onDelta("Hi");
      onDelta(" there!");
    });
    const { result } = renderHook(() => useSendMessage());

    let reply = "";
    await act(async () => {
      reply = await result.current.sendMessage("s1", "Hello");
    });

    expect(reply).toBe("Hi there!");
    expect(streamChatReply).toHaveBeenCalledWith("s1", "Hello", expect.any(Function));
    expect(result.current.isSending).toBe(false);
    expect(result.current.streamingText).toBe("");
  });

  it("tracks isSending and streamingText while in flight", async () => {
    let resolveStream!: () => void;
    vi.mocked(streamChatReply).mockImplementation(
      (_id, _content, onDelta) =>
        new Promise<void>((resolve) => {
          onDelta("Hi");
          resolveStream = resolve;
        }),
    );
    const { result } = renderHook(() => useSendMessage());

    let sendPromise!: Promise<string>;
    act(() => {
      sendPromise = result.current.sendMessage("s1", "Hello");
    });

    await waitFor(() => expect(result.current.isSending).toBe(true));
    expect(result.current.streamingText).toBe("Hi");

    await act(async () => {
      resolveStream();
      await sendPromise;
    });

    expect(result.current.isSending).toBe(false);
  });

  it("surfaces an error message and rethrows on failure", async () => {
    vi.mocked(streamChatReply).mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => useSendMessage());

    await act(async () => {
      await expect(result.current.sendMessage("s1", "Hello")).rejects.toThrow("boom");
    });

    expect(result.current.error).toBe("boom");
    expect(result.current.isSending).toBe(false);
  });
});
