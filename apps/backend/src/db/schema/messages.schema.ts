import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { sessionsTable } from "./sessions.schema.js";

export const messageRoleEnum = pgEnum("message_role", ["user", "assistant"]);

export const messagesTable = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => sessionsTable.id, { onDelete: "cascade" }),
  role: messageRoleEnum("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
