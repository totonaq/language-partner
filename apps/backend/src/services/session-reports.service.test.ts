import { beforeEach, describe, expect, it, vi } from "vitest";

const findSessionByIdMock = vi.fn();
const completeSessionMock = vi.fn();
const findMessagesBySessionIdMock = vi.fn();
const createReportMock = vi.fn();
const findReportBySessionIdMock = vi.fn();
const parseMock = vi.fn();

vi.mock("../repositories/sessions.repository.js", () => ({
  findSessionById: findSessionByIdMock,
  completeSession: completeSessionMock,
}));

vi.mock("../repositories/messages.repository.js", () => ({
  findMessagesBySessionId: findMessagesBySessionIdMock,
}));

vi.mock("../repositories/session-reports.repository.js", () => ({
  createReport: createReportMock,
  findReportBySessionId: findReportBySessionIdMock,
}));

vi.mock("../lib/anthropic.js", () => ({
  anthropic: { messages: { stream: vi.fn(), parse: parseMock } },
}));

const { endSession, getReport, ReportNotFoundError } = await import("./session-reports.service.js");
const { SessionNotFoundError } = await import("./sessions.service.js");

const session = {
  id: "s1",
  userId: "u1",
  scenarioId: "coffee-order",
  scenarioTitle: "Ordering at a Coffee Shop",
  scenarioTopic: "Ordering food and drinks",
  scenarioGoal: "Practice ordering confidently.",
  scenarioPersona: "A friendly, chatty barista.",
  level: "B1" as const,
  strictness: "moderate" as const,
  status: "active" as const,
  createdAt: new Date(),
};

const parsedReport = {
  repeatedMistakes: [
    {
      mistake: "Article omission",
      example: "I want coffee",
      correction: "I want a coffee",
      occurrences: 2,
    },
  ],
  correctedPhrases: [{ said: "I want coffee", corrected: "I want a coffee" }],
  newVocabulary: [{ phrase: "to go", meaning: "for takeaway" }],
  focusForNextTime: "Practice using articles before countable nouns.",
};

beforeEach(() => {
  findSessionByIdMock.mockReset();
  completeSessionMock.mockReset();
  findMessagesBySessionIdMock.mockReset();
  createReportMock.mockReset();
  findReportBySessionIdMock.mockReset();
  parseMock.mockReset();
});

describe("endSession", () => {
  it("throws SessionNotFoundError when the session doesn't belong to the caller", async () => {
    findSessionByIdMock.mockResolvedValue({ ...session, userId: "someone-else" });

    await expect(endSession("u1", "s1")).rejects.toBeInstanceOf(SessionNotFoundError);
    expect(completeSessionMock).not.toHaveBeenCalled();
  });

  it("marks the session completed and persists the generated report", async () => {
    findSessionByIdMock.mockResolvedValue(session);
    findMessagesBySessionIdMock.mockResolvedValue([
      { id: "m1", sessionId: "s1", role: "user", content: "I want coffee" },
    ]);
    parseMock.mockResolvedValue({ parsed_output: parsedReport });
    createReportMock.mockResolvedValue({ id: "r1", sessionId: "s1", ...parsedReport });

    const result = await endSession("u1", "s1");

    expect(completeSessionMock).toHaveBeenCalledWith("s1");
    expect(parseMock).toHaveBeenCalledWith(expect.objectContaining({ model: "claude-opus-5" }));
    expect(createReportMock).toHaveBeenCalledWith({ sessionId: "s1", ...parsedReport });
    expect(result).toEqual({ id: "r1", sessionId: "s1", ...parsedReport });
  });

  it("instructs the model to ignore capitalization/punctuation typical of voice input", async () => {
    findSessionByIdMock.mockResolvedValue(session);
    findMessagesBySessionIdMock.mockResolvedValue([]);
    parseMock.mockResolvedValue({ parsed_output: parsedReport });
    createReportMock.mockResolvedValue({ id: "r1", sessionId: "s1", ...parsedReport });

    await endSession("u1", "s1");

    const request = parseMock.mock.calls[0]![0];
    expect(request.system).toContain("capitalization");
    expect(request.system).toContain("terminal punctuation");
  });

  it("throws when Claude fails to produce a parsed report", async () => {
    findSessionByIdMock.mockResolvedValue(session);
    findMessagesBySessionIdMock.mockResolvedValue([]);
    parseMock.mockResolvedValue({ parsed_output: null });

    await expect(endSession("u1", "s1")).rejects.toThrow("Failed to generate session report");
    expect(createReportMock).not.toHaveBeenCalled();
  });
});

describe("getReport", () => {
  it("throws SessionNotFoundError when the session doesn't belong to the caller", async () => {
    findSessionByIdMock.mockResolvedValue({ ...session, userId: "someone-else" });

    await expect(getReport("u1", "s1")).rejects.toBeInstanceOf(SessionNotFoundError);
  });

  it("throws ReportNotFoundError when no report exists yet", async () => {
    findSessionByIdMock.mockResolvedValue(session);
    findReportBySessionIdMock.mockResolvedValue(undefined);

    await expect(getReport("u1", "s1")).rejects.toBeInstanceOf(ReportNotFoundError);
  });

  it("returns the report for the owner", async () => {
    findSessionByIdMock.mockResolvedValue(session);
    findReportBySessionIdMock.mockResolvedValue({ id: "r1", sessionId: "s1", ...parsedReport });

    const result = await getReport("u1", "s1");

    expect(result).toEqual({ id: "r1", sessionId: "s1", ...parsedReport });
  });
});
