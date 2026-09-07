// Canonical source is shared/config — level/strictness are shared vocabulary
// between this entity (a session's snapshot) and entities/user (the
// account-level setting); FSD forbids entities importing each other, so
// neither entity owns these, both import them from shared instead.
import type { CefrLevel, StrictnessMode } from "@/shared/config";
export type { CefrLevel, StrictnessMode };

export interface Session {
  id: string;
  scenarioId: string;
  scenarioTitle: string;
  scenarioTopic: string;
  scenarioGoal: string;
  scenarioPersona: string;
  level: CefrLevel;
  strictness: StrictnessMode;
  status: "active" | "completed";
  createdAt: string;
}

export interface SessionMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface SessionReport {
  id: string;
  sessionId: string;
  repeatedMistakes: {
    mistake: string;
    example: string;
    correction: string;
    occurrences: number;
  }[];
  correctedPhrases: { said: string; corrected: string }[];
  newVocabulary: { phrase: string; meaning: string }[];
  focusForNextTime: string;
  createdAt: string;
}
