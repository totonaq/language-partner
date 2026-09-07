// CEFR level and correction strictness are shared vocabulary between
// entities/user (the account-level setting) and entities/session (a
// session's snapshot of it) — FSD forbids entities importing from each
// other (steiger's fsd/forbidden-imports), so this lives in shared instead
// of being owned by either entity.
export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type StrictnessMode = "silent" | "gentle" | "moderate" | "strict";
