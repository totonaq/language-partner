import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { usersTable } from "../db/schema/users.schema.js";

export async function createUser(email: string, passwordHash: string) {
  const [user] = await db.insert(usersTable).values({ email, passwordHash }).returning();

  // A single-row insert with RETURNING always yields exactly one row.
  return user!;
}

export async function findUserByEmail(email: string) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));

  return user;
}

export async function findUserById(id: string) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));

  return user;
}

export interface UserPreferences {
  level?: (typeof usersTable.$inferInsert)["level"];
  strictness?: (typeof usersTable.$inferInsert)["strictness"];
}

export async function updateUserPreferences(id: string, preferences: UserPreferences) {
  const [user] = await db
    .update(usersTable)
    .set(preferences)
    .where(eq(usersTable.id, id))
    .returning();

  return user;
}
