import { useCallback, useRef, useState } from "react";
import { synthesizeSpeech } from "@/shared/api";
import { useSpeechSynthesis } from "@/shared/lib/webSpeech";

interface UseSpeakReplyResult {
  isSupported: boolean;
  isSpeaking: boolean;
  enabled: boolean;
  toggle: () => void;
  speak: (text: string) => void;
}

// Splits "can this browser speak" from "does the user want it to" — enabled
// starts false so a session never talks at someone who hasn't opted in.
//
// The primary voice is ElevenLabs, synthesized on the backend; the browser's
// built-in speechSynthesis is only a fallback for when that request fails
// (no API key configured, quota exhausted, network error). Because of that
// fallback, isSupported no longer reflects speechSynthesis support — audio
// playback works in effectively every browser, unlike the Web Speech API.
export function useSpeakReply(): UseSpeakReplyResult {
  const {
    isSpeaking: isBrowserSpeaking,
    speak: speakWithBrowser,
    cancel: cancelBrowser,
  } = useSpeechSynthesis();
  const [enabled, setEnabled] = useState(false);
  const [isAudioSpeaking, setIsAudioSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const cancel = useCallback(() => {
    cancelBrowser();
    audioRef.current?.pause();
    audioRef.current = null;
    setIsAudioSpeaking(false);
  }, [cancelBrowser]);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      if (prev) cancel();
      return !prev;
    });
  }, [cancel]);

  const speakIfEnabled = useCallback(
    (text: string) => {
      if (!enabled || !text) return;

      synthesizeSpeech(text)
        .then((blob) => {
          const audio = new Audio(URL.createObjectURL(blob));
          audioRef.current = audio;
          audio.onplay = () => setIsAudioSpeaking(true);
          audio.onended = () => setIsAudioSpeaking(false);
          audio.onerror = () => setIsAudioSpeaking(false);
          return audio.play();
        })
        .catch((error: unknown) => {
          // Without this the fallback is invisible: a misconfigured voice or an
          // exhausted quota just sounds like "the robot voice is still on".
          console.warn("ElevenLabs TTS failed, falling back to browser speech:", error);
          speakWithBrowser(text);
        });
    },
    [enabled, speakWithBrowser],
  );

  return {
    isSupported: true,
    isSpeaking: isAudioSpeaking || isBrowserSpeaking,
    enabled,
    toggle,
    speak: speakIfEnabled,
  };
}
