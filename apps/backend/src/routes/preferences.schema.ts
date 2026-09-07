import { z } from "zod/v4";

// Shared between sessions.route.ts (a session's snapshot) and auth.route.ts
// (the account-level setting sessions are now created from).
export const cefrLevelSchema = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);
export const strictnessModeSchema = z.enum(["silent", "gentle", "moderate", "strict"]);
