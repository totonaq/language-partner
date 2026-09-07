import { beforeEach, describe, expect, it, vi } from "vitest";

const insertMock = vi.fn();
const selectMock = vi.fn();
const orderByMock = vi.fn();

vi.mock("../db/index.js", () => ({
  db: {
    insert: () => ({ values: () => ({ returning: insertMock }) }),
    select: () => ({
      from: () => ({
        where: selectMock,
        innerJoin: () => ({ where: () => ({ orderBy: orderByMock }) }),
      }),
    }),
  },
}));

const { createReport, findReportBySessionId, findReportsByUserId } = await import(
  "./session-reports.repository.js"
);

const report = {
  sessionId: "s1",
  repeatedMistakes: [],
  correctedPhrases: [],
  newVocabulary: [],
  focusForNextTime: "Practice past tense verbs.",
};

beforeEach(() => {
  insertMock.mockReset();
  selectMock.mockReset();
  orderByMock.mockReset();
});

describe("createReport", () => {
  it("inserts a report row and returns it", async () => {
    insertMock.mockResolvedValue([{ id: "r1", ...report }]);

    const row = await createReport(report);

    expect(row).toEqual({ id: "r1", ...report });
  });
});

describe("findReportBySessionId", () => {
  it("returns undefined when no report matches", async () => {
    selectMock.mockResolvedValue([]);

    const row = await findReportBySessionId("missing");

    expect(row).toBeUndefined();
  });

  it("returns the matching report", async () => {
    selectMock.mockResolvedValue([{ id: "r1", ...report }]);

    const row = await findReportBySessionId("s1");

    expect(row).toEqual({ id: "r1", ...report });
  });
});

describe("findReportsByUserId", () => {
  it("returns the user's reports joined against their sessions", async () => {
    orderByMock.mockResolvedValue([
      {
        sessionId: "s1",
        repeatedMistakes: report.repeatedMistakes,
        createdAt: new Date("2026-01-01"),
      },
    ]);

    const rows = await findReportsByUserId("u1");

    expect(rows).toEqual([
      {
        sessionId: "s1",
        repeatedMistakes: report.repeatedMistakes,
        createdAt: new Date("2026-01-01"),
      },
    ]);
  });
});
