import jwt from "jsonwebtoken";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "../env.js";

const registerUserMock = vi.fn();
const loginUserMock = vi.fn();
const rotateRefreshTokenMock = vi.fn();
const logoutUserMock = vi.fn();
const getCurrentUserMock = vi.fn();
const updatePreferencesMock = vi.fn();

class EmailTakenError extends Error {}
class InvalidCredentialsError extends Error {}
class InvalidRefreshTokenError extends Error {}
class UserNotFoundError extends Error {}

vi.mock("../services/auth.service.js", () => ({
  registerUser: registerUserMock,
  loginUser: loginUserMock,
  rotateRefreshToken: rotateRefreshTokenMock,
  logoutUser: logoutUserMock,
  getCurrentUser: getCurrentUserMock,
  updatePreferences: updatePreferencesMock,
  EmailTakenError,
  InvalidCredentialsError,
  InvalidRefreshTokenError,
  UserNotFoundError,
}));

const { buildApp } = await import("../app.js");

const tokenPair = () => ({
  accessToken: "access-token",
  refreshToken: "raw-refresh-token",
  refreshTokenExpiresAt: new Date(Date.now() + 60_000),
});

function makeAccessToken(userId: string, options?: jwt.SignOptions) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: "15m", ...options });
}

beforeEach(() => {
  registerUserMock.mockReset();
  loginUserMock.mockReset();
  rotateRefreshTokenMock.mockReset();
  logoutUserMock.mockReset();
  getCurrentUserMock.mockReset();
  updatePreferencesMock.mockReset();
});

describe("POST /auth/register", () => {
  it("returns 200 with an access token and sets the refresh token cookie", async () => {
    registerUserMock.mockResolvedValue(tokenPair());
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: { email: "a@b.com", password: "password123" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ accessToken: "access-token" });
    const cookie = response.cookies.find((c) => c.name === "refreshToken");
    expect(cookie?.value).toBe("raw-refresh-token");
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.path).toBe("/auth");
  });

  it("returns 409 when the email is already taken", async () => {
    registerUserMock.mockRejectedValue(new EmailTakenError());
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: { email: "a@b.com", password: "password123" },
    });

    expect(response.statusCode).toBe(409);
  });

  it("returns 400 for an invalid body", async () => {
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: { email: "not-an-email", password: "short" },
    });

    expect(response.statusCode).toBe(400);
  });
});

describe("POST /auth/login", () => {
  it("returns 200 with an access token and sets the refresh token cookie", async () => {
    loginUserMock.mockResolvedValue(tokenPair());
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: "a@b.com", password: "password123" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ accessToken: "access-token" });
    const cookie = response.cookies.find((c) => c.name === "refreshToken");
    expect(cookie?.value).toBe("raw-refresh-token");
  });

  it("returns 401 for invalid credentials", async () => {
    loginUserMock.mockRejectedValue(new InvalidCredentialsError());
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: "a@b.com", password: "wrong-password" },
    });

    expect(response.statusCode).toBe(401);
  });
});

describe("POST /auth/refresh", () => {
  it("returns 401 when there is no refresh token cookie", async () => {
    const app = await buildApp();

    const response = await app.inject({ method: "POST", url: "/auth/refresh" });

    expect(response.statusCode).toBe(401);
  });

  it("rotates the token and returns a new access token", async () => {
    rotateRefreshTokenMock.mockResolvedValue(tokenPair());
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/auth/refresh",
      cookies: { refreshToken: "old-refresh-token" },
    });

    expect(response.statusCode).toBe(200);
    expect(rotateRefreshTokenMock).toHaveBeenCalledWith("old-refresh-token");
    const cookie = response.cookies.find((c) => c.name === "refreshToken");
    expect(cookie?.value).toBe("raw-refresh-token");
  });

  it("returns 401 and clears the cookie for an invalid refresh token", async () => {
    rotateRefreshTokenMock.mockRejectedValue(new InvalidRefreshTokenError());
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/auth/refresh",
      cookies: { refreshToken: "bad-refresh-token" },
    });

    expect(response.statusCode).toBe(401);
    const cookie = response.cookies.find((c) => c.name === "refreshToken");
    expect(cookie?.value).toBe("");
  });
});

describe("GET /auth/me", () => {
  it("returns 401 when there is no Authorization header", async () => {
    const app = await buildApp();

    const response = await app.inject({ method: "GET", url: "/auth/me" });

    expect(response.statusCode).toBe(401);
    expect(getCurrentUserMock).not.toHaveBeenCalled();
  });

  it("returns 401 for a malformed Authorization header", async () => {
    const app = await buildApp();

    const response = await app.inject({
      method: "GET",
      url: "/auth/me",
      headers: { authorization: makeAccessToken("u1") },
    });

    expect(response.statusCode).toBe(401);
  });

  it("returns 401 for a token signed with the wrong secret", async () => {
    const app = await buildApp();
    const token = jwt.sign({ sub: "u1" }, "some-other-secret-that-is-long-enough");

    const response = await app.inject({
      method: "GET",
      url: "/auth/me",
      headers: { authorization: `Bearer ${token}` },
    });

    expect(response.statusCode).toBe(401);
  });

  it("returns 401 for an expired token", async () => {
    const app = await buildApp();
    const token = makeAccessToken("u1", { expiresIn: "-10s" });

    const response = await app.inject({
      method: "GET",
      url: "/auth/me",
      headers: { authorization: `Bearer ${token}` },
    });

    expect(response.statusCode).toBe(401);
  });

  it("returns the current user for a valid token", async () => {
    getCurrentUserMock.mockResolvedValue({
      id: "u1",
      email: "a@b.com",
      level: null,
      strictness: null,
    });
    const app = await buildApp();
    const token = makeAccessToken("u1");

    const response = await app.inject({
      method: "GET",
      url: "/auth/me",
      headers: { authorization: `Bearer ${token}` },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      id: "u1",
      email: "a@b.com",
      level: null,
      strictness: null,
    });
    expect(getCurrentUserMock).toHaveBeenCalledWith("u1");
  });

  it("returns 401 when the token's user no longer exists", async () => {
    getCurrentUserMock.mockRejectedValue(new UserNotFoundError());
    const app = await buildApp();
    const token = makeAccessToken("u1");

    const response = await app.inject({
      method: "GET",
      url: "/auth/me",
      headers: { authorization: `Bearer ${token}` },
    });

    expect(response.statusCode).toBe(401);
  });
});

describe("PATCH /auth/me/preferences", () => {
  it("returns 401 without an access token", async () => {
    const app = await buildApp();

    const response = await app.inject({
      method: "PATCH",
      url: "/auth/me/preferences",
      payload: { level: "B1" },
    });

    expect(response.statusCode).toBe(401);
    expect(updatePreferencesMock).not.toHaveBeenCalled();
  });

  it("returns 400 for an invalid level value", async () => {
    const app = await buildApp();
    const token = makeAccessToken("u1");

    const response = await app.inject({
      method: "PATCH",
      url: "/auth/me/preferences",
      headers: { authorization: `Bearer ${token}` },
      payload: { level: "not-a-level" },
    });

    expect(response.statusCode).toBe(400);
  });

  it("returns 400 when neither level nor strictness is provided", async () => {
    const app = await buildApp();
    const token = makeAccessToken("u1");

    const response = await app.inject({
      method: "PATCH",
      url: "/auth/me/preferences",
      headers: { authorization: `Bearer ${token}` },
      payload: {},
    });

    expect(response.statusCode).toBe(400);
  });

  it("saves a partial update (level only) and returns the updated user", async () => {
    updatePreferencesMock.mockResolvedValue({
      id: "u1",
      email: "a@b.com",
      level: "B1",
      strictness: null,
    });
    const app = await buildApp();
    const token = makeAccessToken("u1");

    const response = await app.inject({
      method: "PATCH",
      url: "/auth/me/preferences",
      headers: { authorization: `Bearer ${token}` },
      payload: { level: "B1" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      id: "u1",
      email: "a@b.com",
      level: "B1",
      strictness: null,
    });
    expect(updatePreferencesMock).toHaveBeenCalledWith("u1", { level: "B1" });
  });
});

describe("POST /auth/logout", () => {
  it("revokes the token and clears the cookie", async () => {
    logoutUserMock.mockResolvedValue(undefined);
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/auth/logout",
      cookies: { refreshToken: "some-refresh-token" },
    });

    expect(response.statusCode).toBe(204);
    expect(logoutUserMock).toHaveBeenCalledWith("some-refresh-token");
    const cookie = response.cookies.find((c) => c.name === "refreshToken");
    expect(cookie?.value).toBe("");
  });

  it("returns 204 even without a refresh token cookie", async () => {
    const app = await buildApp();

    const response = await app.inject({ method: "POST", url: "/auth/logout" });

    expect(response.statusCode).toBe(204);
    expect(logoutUserMock).not.toHaveBeenCalled();
  });
});
