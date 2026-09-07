// SpeechRecognition is not part of TypeScript's standard DOM lib (unlike
// SpeechSynthesisUtterance, which is) — this is the minimal shape this app
// actually uses, not the full spec.
export interface SpeechRecognitionResultLike {
  0: { transcript: string };
}

export interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
}

export interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export type SpeechRecognitionConstructorLike = new () => SpeechRecognitionLike;
