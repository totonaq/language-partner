import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {
  createUser,
  findUserByEmail,
  findUserById,
  updateUserPreferences,
  type UserPreferences,
} from "../repositories/users.repository.js";
import {
  createRefreshToken,
  findRefreshTokenByHash,
  revokeRefreshToken,
} from "../repositories/refresh-tokens.repository.js";
import { env } from "../env.js";

const BCRYPT_ROUNDS = 10;
const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export class EmailTakenError extends Error {}
export class InvalidCredentialsError extends Error {}
export class InvalidRefreshTokenError extends Error {}
export class UserNotFoundError extends Error {}

export async function registerUser(email: string, password: string) {
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new EmailTakenError();
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await createUser(email, passwordHash);

  return issueTokenPair(user.id);
}

export async function loginUser(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) {
    throw new InvalidCredentialsError();
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new InvalidCredentialsError();
  }

  return issueTokenPair(user.id);
}

export async function rotateRefreshToken(rawRefreshToken: string) {
  const tokenHash = hashRefreshToken(rawRefreshToken);
  const stored = await findRefreshTokenByHash(tokenHash);

  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw new InvalidRefreshTokenError();
  }

  await revokeRefreshToken(stored.id);

  return issueTokenPair(stored.userId);
}

export async function getCurrentUser(userId: string) {
  const user = await findUserById(userId);
  if (!user) {
    throw new UserNotFoundError();
  }

  return { id: user.id, email: user.email, level: user.level, strictness: user.strictness };
}

export async function updatePreferences(userId: string, preferences: UserPreferences) {
  const user = await updateUserPreferences(userId, preferences);
  if (!user) {
    throw new UserNotFoundError();
  }

  return { id: user.id, email: user.email, level: user.level, strictness: user.strictness };
}

export async function logoutUser(rawRefreshToken: string) {
  const tokenHash = hashRefreshToken(rawRefreshToken);
  const stored = await findRefreshTokenByHash(tokenHash);

  if (stored && !stored.revokedAt) {
    await revokeRefreshToken(stored.id);
  }
}

async function issueTokenPair(userId: string) {
  const rawRefreshToken = randomBytes(32).toString("hex");
  const tokenHash = hashRefreshToken(rawRefreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

  await createRefreshToken(userId, tokenHash, expiresAt);

  return {
    accessToken: signAccessToken(userId),
    refreshToken: rawRefreshToken,
    refreshTokenExpiresAt: expiresAt,
  };
}

function signAccessToken(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_TTL });
}

function hashRefreshToken(rawRefreshToken: string) {
  return createHash("sha256").update(rawRefreshToken).digest("hex");
}
