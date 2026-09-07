import { pgEnum } from "drizzle-orm/pg-core";

// Shared between sessions (a snapshot of what a session was created with) and
// users (the account-level setting sessions are now created from) — kept in
// their own file since sessions.schema.ts imports usersTable, so users.schema.ts
// importing these back from sessions.schema.ts would be circular.
export const cefrLevelEnum = pgEnum("cefr_level", ["A1", "A2", "B1", "B2", "C1", "C2"]);
export const strictnessModeEnum = pgEnum("strictness_mode", [
  "silent",
  "gentle",
  "moderate",
  "strict",
]);
