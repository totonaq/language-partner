import { useEffect, useRef } from "react";
import { useSpeechRecognition } from "@/shared/lib/webSpeech";
import { Button } from "@/shared/ui";

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

// Renders nothing when the browser has no SpeechRecognition (most mobile
// browsers, all of Safari) — text input stays the only way to compose a
// message, per the product's mandatory voice fallback rule.
export function VoiceInputButton({ onTranscript, disabled }: VoiceInputButtonProps) {
  const { isSupported, isListening, transcript, start, stop } = useSpeechRecognition();
  const wasListening = useRef(false);

  useEffect(() => {
    if (wasListening.current && !isListening && transcript) {
      onTranscript(transcript);
    }
    wasListening.current = isListening;
  }, [isListening, transcript, onTranscript]);

  if (!isSupported) {
    return null;
  }

  return (
    <Button
      type="button"
      variant="secondary"
      disabled={disabled}
      onClick={isListening ? stop : start}
      aria-pressed={isListening}
    >
      {isListening ? "Stop" : "🎤"}
    </Button>
  );
}
