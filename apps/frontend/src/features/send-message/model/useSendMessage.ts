import { useState } from "react";
import { streamChatReply } from "@/shared/api";

interface UseSendMessageResult {
  streamingText: string;
  isSending: boolean;
  error: string | null;
  sendMessage: (sessionId: string, content: string) => Promise<string>;
}

// Owns only the network mechanics of one send — the live streamingText and
// the promise that resolves with the full reply. The caller (conversation-
// panel) owns the message list itself: it decides when to append the
// optimistic user bubble and the finished assistant bubble around this call.
export function useSendMessage(): UseSendMessageResult {
  const [streamingText, setStreamingText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendMessage(sessionId: string, content: string): Promise<string> {
    setIsSending(true);
    setStreamingText("");
    setError(null);

    try {
      let fullReply = "";
      await streamChatReply(sessionId, content, (delta) => {
        fullReply += delta;
        setStreamingText(fullReply);
      });
      return fullReply;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      throw err;
    } finally {
      setIsSending(false);
      setStreamingText("");
    }
  }

  return { streamingText, isSending, error, sendMessage };
}
