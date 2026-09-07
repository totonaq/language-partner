import type { FormEvent, ReactNode } from "react";
import { Button, Field } from "@/shared/ui";
import styles from "./MessageComposer.module.css";

interface MessageComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (content: string) => void;
  disabled?: boolean;
  children?: ReactNode;
}

// `children` is a deliberate slot: this feature doesn't know about
// features/voice-input (same-layer features don't import each other in FSD —
// composing the two is the conversation-panel widget's job, one layer up).
export function MessageComposer({ value, onChange, onSubmit, disabled, children }: MessageComposerProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const content = value.trim();
    if (!content || disabled) {
      return;
    }
    onSubmit(content);
  }

  return (
    <form className={styles.composer} onSubmit={handleSubmit}>
      <Field
        label="Message"
        containerClassName={styles.field}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {children}
      <Button type="submit" disabled={disabled}>
        {disabled ? "Sending..." : "Send"}
      </Button>
    </form>
  );
}
