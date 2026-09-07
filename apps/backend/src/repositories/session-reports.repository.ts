import { asc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { sessionReportsTable } from "../db/schema/session-reports.schema.js";
import { sessionsTable } from "../db/schema/sessions.schema.js";

export type NewSessionReport = typeof sessionReportsTable.$inferInsert;

export async function createReport(report: NewSessionReport) {
  const [row] = await db.insert(sessionReportsTable).values(report).returning();

  // A single-row insert with RETURNING always yields exactly one row.
  return row!;
}

export async function findReportBySessionId(sessionId: string) {
  const [row] = await db
    .select()
    .from(sessionReportsTable)
    .where(eq(sessionReportsTable.sessionId, sessionId));

  return row;
}

// Oldest first: the mistake tracker folds these in order and keeps
// overwriting each mistake's "last seen" fields, so the final value has to
// come from the most recently created report.
export async function findReportsByUserId(userId: string) {
  return db
    .select({
      sessionId: sessionReportsTable.sessionId,
      repeatedMistakes: sessionReportsTable.repeatedMistakes,
      createdAt: sessionReportsTable.createdAt,
    })
    .from(sessionReportsTable)
    .innerJoin(sessionsTable, eq(sessionsTable.id, sessionReportsTable.sessionId))
    .where(eq(sessionsTable.userId, userId))
    .orderBy(asc(sessionReportsTable.createdAt));
}
