import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthTokenStore } from "./authToken";
import { streamChatReply } from "./streamChatReply";

function sseResponse(frames: string[]) {
  const body = frames.map((frame) => `data: ${frame}\n\n`).join("");
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(body));
      controller.close();
    },
  });
  return new Response(stream, { status: 200 });
}

beforeEach(() => {
  useAuthTokenStore.getState().setAccessToken(null);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("streamChatReply", () => {
  it("invokes onDelta for each streamed frame, in order", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          sseResponse([
            JSON.stringify({ delta: "Hi" }),
            JSON.stringify({ delta: " there!" }),
            JSON.stringify({ done: true }),
          ]),
        ),
    );

    const chunks: string[] = [];
    await streamChatReply("s1", "Hello", (delta) => chunks.push(delta));

    expect(chunks).toEqual(["Hi", " there!"]);
  });

  it("attaches the Authorization header when an access token is set", async () => {
    useAuthTokenStore.getState().setAccessToken("my-token");
    const fetchMock = vi.fn().mockResolvedValue(sseResponse([JSON.stringify({ done: true })]));
    vi.stubGlobal("fetch", fetchMock);

    await streamChatReply("s1", "Hello", vi.fn());

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer my-token");
  });

  it("throws when the server reports a stream error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(sseResponse([JSON.stringify({ error: "stream_failed" })])),
    );

    await expect(streamChatReply("s1", "Hello", vi.fn())).rejects.toThrow("stream_failed");
  });

  it("throws when the response is not ok", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 404 })));

    await expect(streamChatReply("s1", "Hello", vi.fn())).rejects.toThrow(
      "POST /sessions/s1/messages failed: 404",
    );
  });
});
