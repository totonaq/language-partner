import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { refreshTokensTable } from "../db/schema/refresh-tokens.schema.js";

export async function createRefreshToken(userId: string, tokenHash: string, expiresAt: Date) {
  const [refreshToken] = await db
    .insert(refreshTokensTable)
    .values({ userId, tokenHash, expiresAt })
    .returning();

  // A single-row insert with RETURNING always yields exactly one row.
  return refreshToken!;
}

export async function findRefreshTokenByHash(tokenHash: string) {
  const [refreshToken] = await db
    .select()
    .from(refreshTokensTable)
    .where(eq(refreshTokensTable.tokenHash, tokenHash));

  return refreshToken;
}

export async function revokeRefreshToken(id: string) {
  await db
    .update(refreshTokensTable)
    .set({ revokedAt: new Date() })
    .where(eq(refreshTokensTable.id, id));
}
