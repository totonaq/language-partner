import { desc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { sessionsTable } from "../db/schema/sessions.schema.js";

export interface NewSession {
  userId: string;
  scenarioId: string;
  scenarioTitle: string;
  scenarioTopic: string;
  scenarioGoal: string;
  scenarioPersona: string;
  level: (typeof sessionsTable.$inferInsert)["level"];
  strictness: (typeof sessionsTable.$inferInsert)["strictness"];
}

export async function createSession(newSession: NewSession) {
  const [session] = await db.insert(sessionsTable).values(newSession).returning();

  // A single-row insert with RETURNING always yields exactly one row.
  return session!;
}

export async function findSessionById(id: string) {
  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, id));

  return session;
}

export async function findSessionsByUserId(userId: string) {
  return db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.userId, userId))
    .orderBy(desc(sessionsTable.createdAt));
}

export async function completeSession(id: string) {
  await db.update(sessionsTable).set({ status: "completed" }).where(eq(sessionsTable.id, id));
}
