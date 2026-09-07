import { beforeEach, describe, expect, it, vi } from "vitest";

const findReportsByUserIdMock = vi.fn();

vi.mock("../repositories/session-reports.repository.js", () => ({
  findReportsByUserId: findReportsByUserIdMock,
}));

const { getMistakeTracker } = await import("./mistakes.service.js");

beforeEach(() => {
  findReportsByUserIdMock.mockReset();
});

describe("getMistakeTracker", () => {
  it("returns an empty list when there are no reports", async () => {
    findReportsByUserIdMock.mockResolvedValue([]);

    const result = await getMistakeTracker("u1");

    expect(result).toEqual([]);
  });

  it("omits mistakes that only occurred in a single session", async () => {
    findReportsByUserIdMock.mockResolvedValue([
      {
        sessionId: "s1",
        createdAt: new Date("2026-01-01"),
        repeatedMistakes: [
          { mistake: "Article omission", example: "I want coffee", correction: "I want a coffee", occurrences: 2 },
        ],
      },
    ]);

    const result = await getMistakeTracker("u1");

    expect(result).toEqual([]);
  });

  it("aggregates a mistake that recurs across sessions", async () => {
    findReportsByUserIdMock.mockResolvedValue([
      {
        sessionId: "s1",
        createdAt: new Date("2026-01-01"),
        repeatedMistakes: [
          { mistake: "Article omission", example: "I want coffee", correction: "I want a coffee", occurrences: 2 },
        ],
      },
      {
        sessionId: "s2",
        createdAt: new Date("2026-01-08"),
        repeatedMistakes: [
          {
            mistake: "Article omission",
            example: "I need pen",
            correction: "I need a pen",
            occurrences: 3,
          },
        ],
      },
    ]);

    const result = await getMistakeTracker("u1");

    expect(result).toEqual([
      {
        mistake: "Article omission",
        totalOccurrences: 5,
        sessionsCount: 2,
        lastExample: "I need pen",
        lastCorrection: "I need a pen",
        lastSeenAt: new Date("2026-01-08"),
      },
    ]);
  });

  it("counts a mistake repeated twice within the same report as one session", async () => {
    // Shouldn't normally happen — the report schema already dedupes mistakes
    // within a session via `occurrences` — but the session count must be
    // driven by distinct sessionIds, not by how many matching items show up,
    // or a single session's own duplicate would look like cross-session
    // recurrence.
    findReportsByUserIdMock.mockResolvedValue([
      {
        sessionId: "s1",
        createdAt: new Date("2026-01-01"),
        repeatedMistakes: [
          { mistake: "B", example: "b1", correction: "b1-fix", occurrences: 1 },
          { mistake: "B", example: "b2", correction: "b2-fix", occurrences: 1 },
        ],
      },
    ]);

    const result = await getMistakeTracker("u1");

    expect(result).toEqual([]);
  });

  it("sorts by how many sessions a mistake recurred in, then by total occurrences", async () => {
    findReportsByUserIdMock.mockResolvedValue([
      {
        sessionId: "s1",
        createdAt: new Date("2026-01-01"),
        repeatedMistakes: [
          { mistake: "A", example: "a", correction: "a", occurrences: 10 },
          { mistake: "B", example: "b", correction: "b", occurrences: 1 },
        ],
      },
      {
        sessionId: "s2",
        createdAt: new Date("2026-01-08"),
        repeatedMistakes: [
          { mistake: "A", example: "a", correction: "a", occurrences: 1 },
          { mistake: "B", example: "b", correction: "b", occurrences: 1 },
        ],
      },
      {
        sessionId: "s3",
        createdAt: new Date("2026-01-15"),
        repeatedMistakes: [{ mistake: "B", example: "b3", correction: "b3", occurrences: 1 }],
      },
    ]);

    const result = await getMistakeTracker("u1");

    expect(result.map((item) => item.mistake)).toEqual(["B", "A"]);
  });
});
