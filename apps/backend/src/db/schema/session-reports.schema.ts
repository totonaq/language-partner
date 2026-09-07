import { jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { sessionsTable } from "./sessions.schema.js";

export interface RepeatedMistake {
  mistake: string;
  example: string;
  correction: string;
  occurrences: number;
}

export interface CorrectedPhrase {
  said: string;
  corrected: string;
}

export interface NewVocabularyItem {
  phrase: string;
  meaning: string;
}

export const sessionReportsTable = pgTable("session_reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .unique()
    .references(() => sessionsTable.id, { onDelete: "cascade" }),
  repeatedMistakes: jsonb("repeated_mistakes").$type<RepeatedMistake[]>().notNull(),
  correctedPhrases: jsonb("corrected_phrases").$type<CorrectedPhrase[]>().notNull(),
  newVocabulary: jsonb("new_vocabulary").$type<NewVocabularyItem[]>().notNull(),
  focusForNextTime: text("focus_for_next_time").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
