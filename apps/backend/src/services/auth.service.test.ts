import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const createUserMock = vi.fn();
const findUserByEmailMock = vi.fn();
const findUserByIdMock = vi.fn();
const updateUserPreferencesMock = vi.fn();
const createRefreshTokenMock = vi.fn();
const findRefreshTokenByHashMock = vi.fn();
const revokeRefreshTokenMock = vi.fn();

vi.mock("../repositories/users.repository.js", () => ({
  createUser: createUserMock,
  findUserByEmail: findUserByEmailMock,
  findUserById: findUserByIdMock,
  updateUserPreferences: updateUserPreferencesMock,
}));

vi.mock("../repositories/refresh-tokens.repository.js", () => ({
  createRefreshToken: createRefreshTokenMock,
  findRefreshTokenByHash: findRefreshTokenByHashMock,
  revokeRefreshToken: revokeRefreshTokenMock,
}));

const {
  registerUser,
  loginUser,
  rotateRefreshToken,
  logoutUser,
  getCurrentUser,
  updatePreferences,
  EmailTakenError,
  InvalidCredentialsError,
  InvalidRefreshTokenError,
  UserNotFoundError,
} = await import("./auth.service.js");

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

beforeEach(() => {
  createUserMock.mockReset();
  findUserByEmailMock.mockReset();
  findUserByIdMock.mockReset();
  updateUserPreferencesMock.mockReset();
  createRefreshTokenMock.mockReset();
  findRefreshTokenByHashMock.mockReset();
  revokeRefreshTokenMock.mockReset();
  createRefreshTokenMock.mockResolvedValue(undefined);
});

async function registerAndCapturePasswordHash(email: string, password: string) {
  findUserByEmailMock.mockResolvedValue(undefined);
  createUserMock.mockImplementation(async (email: string, passwordHash: string) => ({
    id: "1",
    email,
    passwordHash,
  }));

  await registerUser(email, password);

  const call = createUserMock.mock.calls.at(-1)!;
  const [, storedHash] = call;
  return storedHash as string;
}

describe("registerUser", () => {
  it("throws EmailTakenError when the email is already registered", async () => {
    findUserByEmailMock.mockResolvedValue({ id: "1", email: "a@b.com" });

    await expect(registerUser("a@b.com", "password123")).rejects.toBeInstanceOf(EmailTakenError);
    expect(createUserMock).not.toHaveBeenCalled();
  });

  it("hashes the password and issues an access + refresh token pair", async () => {
    findUserByEmailMock.mockResolvedValue(undefined);
    createUserMock.mockResolvedValue({ id: "1", email: "a@b.com" });

    const result = await registerUser("a@b.com", "password123");

    const [, storedPasswordHash] = createUserMock.mock.calls.at(-1)!;
    expect(storedPasswordHash).not.toBe("password123");
    expect(result.accessToken).toEqual(expect.any(String));
    expect(result.refreshToken).toEqual(expect.any(String));

    const [, storedTokenHash] = createRefreshTokenMock.mock.calls.at(-1)!;
    expect(storedTokenHash).toBe(sha256(result.refreshToken));
  });
});

describe("loginUser", () => {
  it("throws InvalidCredentialsError when no user matches the email", async () => {
    findUserByEmailMock.mockResolvedValue(undefined);

    await expect(loginUser("a@b.com", "password123")).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    );
  });

  it("throws InvalidCredentialsError when the password does not match", async () => {
    const storedHash = await registerAndCapturePasswordHash("a@b.com", "password123");
    findUserByEmailMock.mockResolvedValue({ id: "1", email: "a@b.com", passwordHash: storedHash });

    await expect(loginUser("a@b.com", "wrong-password")).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    );
  });

  it("returns a fresh token pair for correct credentials", async () => {
    const storedHash = await registerAndCapturePasswordHash("a@b.com", "password123");
    findUserByEmailMock.mockResolvedValue({ id: "1", email: "a@b.com", passwordHash: storedHash });

    const result = await loginUser("a@b.com", "password123");

    expect(result.accessToken).toEqual(expect.any(String));
    expect(result.refreshToken).toEqual(expect.any(String));
  });
});

describe("rotateRefreshToken", () => {
  it("throws InvalidRefreshTokenError when the token is unknown", async () => {
    findRefreshTokenByHashMock.mockResolvedValue(undefined);

    await expect(rotateRefreshToken("unknown-token")).rejects.toBeInstanceOf(
      InvalidRefreshTokenError,
    );
  });

  it("throws InvalidRefreshTokenError when the token was already revoked", async () => {
    findRefreshTokenByHashMock.mockResolvedValue({
      id: "rt1",
      userId: "u1",
      revokedAt: new Date(),
      expiresAt: new Date(Date.now() + 10_000),
    });

    await expect(rotateRefreshToken("revoked-token")).rejects.toBeInstanceOf(
      InvalidRefreshTokenError,
    );
  });

  it("throws InvalidRefreshTokenError when the token has expired", async () => {
    findRefreshTokenByHashMock.mockResolvedValue({
      id: "rt1",
      userId: "u1",
      revokedAt: null,
      expiresAt: new Date(Date.now() - 10_000),
    });

    await expect(rotateRefreshToken("expired-token")).rejects.toBeInstanceOf(
      InvalidRefreshTokenError,
    );
  });

  it("revokes the old token and issues a new pair for a valid token", async () => {
    findRefreshTokenByHashMock.mockResolvedValue({
      id: "rt1",
      userId: "u1",
      revokedAt: null,
      expiresAt: new Date(Date.now() + 10_000),
    });

    const result = await rotateRefreshToken("valid-token");

    expect(revokeRefreshTokenMock).toHaveBeenCalledWith("rt1");
    expect(result.accessToken).toEqual(expect.any(String));
    expect(result.refreshToken).toEqual(expect.any(String));
  });
});

describe("getCurrentUser", () => {
  it("throws UserNotFoundError when no user matches", async () => {
    findUserByIdMock.mockResolvedValue(undefined);

    await expect(getCurrentUser("missing")).rejects.toBeInstanceOf(UserNotFoundError);
  });

  it("returns the user's id, email, level, and strictness", async () => {
    findUserByIdMock.mockResolvedValue({
      id: "1",
      email: "a@b.com",
      passwordHash: "hash",
      level: "B1",
      strictness: "moderate",
    });

    const result = await getCurrentUser("1");

    expect(result).toEqual({ id: "1", email: "a@b.com", level: "B1", strictness: "moderate" });
  });
});

describe("updatePreferences", () => {
  it("throws UserNotFoundError when no user matches", async () => {
    updateUserPreferencesMock.mockResolvedValue(undefined);

    await expect(updatePreferences("missing", { level: "B1" })).rejects.toBeInstanceOf(
      UserNotFoundError,
    );
  });

  it("updates and returns the user's preferences", async () => {
    updateUserPreferencesMock.mockResolvedValue({
      id: "1",
      email: "a@b.com",
      level: "B1",
      strictness: "moderate",
    });

    const result = await updatePreferences("1", { level: "B1", strictness: "moderate" });

    expect(updateUserPreferencesMock).toHaveBeenCalledWith("1", {
      level: "B1",
      strictness: "moderate",
    });
    expect(result).toEqual({ id: "1", email: "a@b.com", level: "B1", strictness: "moderate" });
  });
});

describe("logoutUser", () => {
  it("revokes the token when it exists and is not already revoked", async () => {
    findRefreshTokenByHashMock.mockResolvedValue({ id: "rt1", revokedAt: null });

    await logoutUser("some-token");

    expect(revokeRefreshTokenMock).toHaveBeenCalledWith("rt1");
  });

  it("does nothing when the token is unknown", async () => {
    findRefreshTokenByHashMock.mockResolvedValue(undefined);

    await logoutUser("unknown-token");

    expect(revokeRefreshTokenMock).not.toHaveBeenCalled();
  });
});
