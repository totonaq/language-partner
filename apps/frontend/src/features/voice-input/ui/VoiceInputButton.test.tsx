import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useSpeechRecognition } from "@/shared/lib/webSpeech";
import { VoiceInputButton } from "./VoiceInputButton";

vi.mock("@/shared/lib/webSpeech", () => ({
  useSpeechRecognition: vi.fn(),
}));

const mockedUseSpeechRecognition = vi.mocked(useSpeechRecognition);

describe("VoiceInputButton", () => {
  it("renders nothing when speech recognition is unsupported", () => {
    mockedUseSpeechRecognition.mockReturnValue({
      isSupported: false,
      isListening: false,
      transcript: "",
      error: null,
      start: vi.fn(),
      stop: vi.fn(),
    });

    const { container } = render(<VoiceInputButton onTranscript={vi.fn()} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("starts listening on click", async () => {
    const start = vi.fn();
    mockedUseSpeechRecognition.mockReturnValue({
      isSupported: true,
      isListening: false,
      transcript: "",
      error: null,
      start,
      stop: vi.fn(),
    });
    const user = userEvent.setup();

    render(<VoiceInputButton onTranscript={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "🎤" }));

    expect(start).toHaveBeenCalled();
  });

  it("reports the transcript once listening stops", () => {
    const onTranscript = vi.fn();
    mockedUseSpeechRecognition.mockReturnValue({
      isSupported: true,
      isListening: true,
      transcript: "one latte please",
      error: null,
      start: vi.fn(),
      stop: vi.fn(),
    });

    const { rerender } = render(<VoiceInputButton onTranscript={onTranscript} />);

    mockedUseSpeechRecognition.mockReturnValue({
      isSupported: true,
      isListening: false,
      transcript: "one latte please",
      error: null,
      start: vi.fn(),
      stop: vi.fn(),
    });
    rerender(<VoiceInputButton onTranscript={onTranscript} />);

    expect(onTranscript).toHaveBeenCalledWith("one latte please");
  });
});
