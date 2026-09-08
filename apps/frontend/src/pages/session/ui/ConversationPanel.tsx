import { useEffect, useState } from "react";
import type { SessionMessage } from "@/entities/session";
import { MessageComposer, useSendMessage } from "@/features/send-message";
import { VoiceInputButton } from "@/features/voice-input";
import styles from "./ConversationPanel.module.css";

interface ConversationPanelProps {
  sessionId: string;
  initialMessages: SessionMessage[];
  onAssistantReply?: (text: string) => void;
}

export function ConversationPanel({
  sessionId,
  initialMessages,
  onAssistantReply,
}: ConversationPanelProps) {
  const [messages, setMessages] = useState<SessionMessage[]>([]);
  const [seeded, setSeeded] = useState(false);
  const [input, setInput] = useState("");
  const { streamingText, isSending, error, sendMessage } = useSendMessage();

  // `initialMessages` comes from a TanStack Query result at the page level —
  // its reference can change on a background refetch, so this only seeds
  // once rather than clobbering messages sent since the page loaded.
  useEffect(() => {
    if (!seeded) {
      setMessages(initialMessages);
      setSeeded(true);
    }
  }, [initialMessages, seeded]);

  async function handleSubmit(content: string) {
    setInput("");
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", content, createdAt: new Date().toISOString() },
    ]);

    try {
      const fullReply = await sendMessage(sessionId, content);
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: fullReply,
          createdAt: new Date().toISOString(),
        },
      ]);
      onAssistantReply?.(fullReply);
    } catch {
      // surfaced via `error` below
    }
  }

  return (
    <div>
      <div className={styles.messages}>
        {messages.map((message) => (
          <p
            key={message.id}
            className={`${styles.message} ${message.role === "user" ? styles.messageUser : styles.messageAssistant}`}
          >
            {message.content}
          </p>
        ))}
        {streamingText && (
          <p className={`${styles.message} ${styles.messageAssistant}`}>{streamingText}</p>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      <MessageComposer value={input} onChange={setInput} onSubmit={handleSubmit} disabled={isSending}>
        <VoiceInputButton
          disabled={isSending}
          onTranscript={(text) => setInput((prev) => (prev ? `${prev} ${text}` : text))}
        />
      </MessageComposer>
    </div>
  );
}
