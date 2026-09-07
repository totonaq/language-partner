import { env } from "@/shared/config";
import { useAuthTokenStore } from "./authToken";

interface StreamFrame {
  delta?: string;
  done?: boolean;
  error?: string;
}

// Deliberately separate from httpClient: that one always parses a JSON
// body, but this response is a live Server-Sent Events stream, read
// chunk-by-chunk as it arrives rather than awaited as a whole. It also
// skips httpClient's 401-refresh-and-retry — a mid-stream retry can't
// cleanly resume a partially-received reply, and a fresh session normally
// already has a valid access token by the time the user sends a message.
export async function streamChatReply(
  sessionId: string,
  content: string,
  onDelta: (text: string) => void,
): Promise<void> {
  const accessToken = useAuthTokenStore.getState().accessToken;

  const response = await fetch(`${env.apiUrl}/sessions/${sessionId}/messages`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify({ content }),
  });

  if (!response.ok || !response.body) {
    throw new Error(`POST /sessions/${sessionId}/messages failed: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";

    for (const frame of frames) {
      const dataLine = frame.split("\n").find((line) => line.startsWith("data: "));
      if (!dataLine) continue;

      const payload = JSON.parse(dataLine.slice("data: ".length)) as StreamFrame;
      if (payload.error) {
        throw new Error(`Stream failed: ${payload.error}`);
      }
      if (payload.delta) {
        onDelta(payload.delta);
      }
    }
  }
}
