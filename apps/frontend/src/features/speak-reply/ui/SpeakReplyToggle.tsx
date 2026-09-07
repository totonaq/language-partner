import { Button } from "@/shared/ui";

interface SpeakReplyToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

export function SpeakReplyToggle({ enabled, onToggle }: SpeakReplyToggleProps) {
  return (
    <Button type="button" variant="secondary" onClick={onToggle} aria-pressed={enabled}>
      {enabled ? "🔊 Voice on" : "🔇 Voice off"}
    </Button>
  );
}
