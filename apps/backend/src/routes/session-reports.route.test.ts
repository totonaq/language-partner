import jwt from "jsonwebtoken";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "../env.js";

const endSessionMock = vi.fn();
const getReportMock = vi.fn();

class SessionNotFoundError extends Error {}
class ReportNotFoundError extends Error {}

vi.mock("../services/session-reports.service.js", () => ({
  endSession: endSessionMock,
  getReport: getReportMock,
  ReportNotFoundError,
}));

vi.mock("../services/sessions.service.js", () => ({
  createSession: vi.fn(),
  getSessionWithMessages: vi.fn(),
  streamReply: vi.fn(),
  SessionNotFoundError,
}));

const { buildApp } = await import("../app.js");

function makeAccessToken(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: "15m" });
}

const report = {
  id: "r1",
  sessionId: "s1",
  repeatedMistakes: [],
  correctedPhrases: [],
  newVocabulary: [],
  focusForNextTime: "Practice past tense verbs.",
  createdAt: new Date(),
};

beforeEach(() => {
  endSessionMock.mockReset();
  getReportMock.mockReset();
});

describe("POST /sessions/:id/end", () => {
  it("returns 401 without an access token", async () => {
    const app = await buildApp();

    const response = await app.inject({ method: "POST", url: "/sessions/s1/end" });

    expect(response.statusCode).toBe(401);
  });

  it("returns 404 when the session doesn't belong to the caller", async () => {
    endSessionMock.mockRejectedValue(new SessionNotFoundError());
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/sessions/s1/end",
      headers: { authorization: `Bearer ${makeAccessToken("u1")}` },
    });

    expect(response.statusCode).toBe(404);
  });

  it("ends the session and returns the generated report", async () => {
    endSessionMock.mockResolvedValue(report);
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/sessions/s1/end",
      headers: { authorization: `Bearer ${makeAccessToken("u1")}` },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().focusForNextTime).toBe("Practice past tense verbs.");
    expect(endSessionMock).toHaveBeenCalledWith("u1", "s1");
  });
});

describe("GET /sessions/:id/report", () => {
  it("returns 404 when no report exists yet", async () => {
    getReportMock.mockRejectedValue(new ReportNotFoundError());
    const app = await buildApp();

    const response = await app.inject({
      method: "GET",
      url: "/sessions/s1/report",
      headers: { authorization: `Bearer ${makeAccessToken("u1")}` },
    });

    expect(response.statusCode).toBe(404);
  });

  it("returns the report", async () => {
    getReportMock.mockResolvedValue(report);
    const app = await buildApp();

    const response = await app.inject({
      method: "GET",
      url: "/sessions/s1/report",
      headers: { authorization: `Bearer ${makeAccessToken("u1")}` },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().id).toBe("r1");
  });
});
