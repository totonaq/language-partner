import { asc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { messagesTable } from "../db/schema/messages.schema.js";

export async function createMessage(
  sessionId: string,
  role: (typeof messagesTable.$inferInsert)["role"],
  content: string,
) {
  const [message] = await db.insert(messagesTable).values({ sessionId, role, content }).returning();

  // A single-row insert with RETURNING always yields exactly one row.
  return message!;
}

export async function findMessagesBySessionId(sessionId: string) {
  return db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.sessionId, sessionId))
    .orderBy(asc(messagesTable.createdAt));
}
