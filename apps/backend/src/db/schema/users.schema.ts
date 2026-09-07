import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { cefrLevelEnum, strictnessModeEnum } from "./enums.schema.js";

export const usersTable = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  // Nullable: NULL means the account hasn't completed onboarding yet. Once
  // set, sessions.service.ts's createSession reads these to snapshot into
  // each new session — they stop being picked per-session on the frontend.
  level: cefrLevelEnum("level"),
  strictness: strictnessModeEnum("strictness"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
