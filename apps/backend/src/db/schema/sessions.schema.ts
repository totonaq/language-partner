import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "./users.schema.js";
import { cefrLevelEnum, strictnessModeEnum } from "./enums.schema.js";

export const sessionStatusEnum = pgEnum("session_status", ["active", "completed"]);

export const sessionsTable = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  // Scenarios are a static, in-code catalog (src/config/scenarios.ts — the
  // server's copy is authoritative, the client sends only the id) — there's
  // no scenarios table to reference, so the chosen scenario is snapshotted
  // here as-is, and old sessions keep the wording they were played with.
  scenarioId: text("scenario_id").notNull(),
  scenarioTitle: text("scenario_title").notNull(),
  scenarioTopic: text("scenario_topic").notNull(),
  scenarioGoal: text("scenario_goal").notNull(),
  scenarioPersona: text("scenario_persona").notNull(),
  level: cefrLevelEnum("level").notNull(),
  strictness: strictnessModeEnum("strictness").notNull(),
  status: sessionStatusEnum("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
