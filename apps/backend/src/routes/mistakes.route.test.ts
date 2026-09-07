import jwt from "jsonwebtoken";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "../env.js";

const getMistakeTrackerMock = vi.fn();

vi.mock("../services/mistakes.service.js", () => ({
  getMistakeTracker: getMistakeTrackerMock,
}));

const { buildApp } = await import("../app.js");

function makeAccessToken(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: "15m" });
}

const trackedMistake = {
  mistake: "Article omission",
  totalOccurrences: 5,
  sessionsCount: 2,
  lastExample: "I need pen",
  lastCorrection: "I need a pen",
  lastSeenAt: new Date(),
};

beforeEach(() => {
  getMistakeTrackerMock.mockReset();
});

describe("GET /mistakes", () => {
  it("returns 401 without an access token", async () => {
    const app = await buildApp();

    const response = await app.inject({ method: "GET", url: "/mistakes" });

    expect(response.statusCode).toBe(401);
  });

  it("returns the caller's tracked mistakes", async () => {
    getMistakeTrackerMock.mockResolvedValue([trackedMistake]);
    const app = await buildApp();

    const response = await app.inject({
      method: "GET",
      url: "/mistakes",
      headers: { authorization: `Bearer ${makeAccessToken("u1")}` },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveLength(1);
    expect(response.json()[0].mistake).toBe("Article omission");
    expect(getMistakeTrackerMock).toHaveBeenCalledWith("u1");
  });
});
