import { beforeEach, describe, expect, it, vi } from "vitest";

const insertMock = vi.fn();
const selectMock = vi.fn();
const orderByMock = vi.fn();
const whereMock = vi.fn();

// `.where(...)` is used two ways in this repository: awaited directly
// (findSessionById) and chained into `.orderBy(...)` before being awaited
// (findSessionsByUserId) — same as Drizzle's real query builder, the
// object this returns has to be both a thenable and further chainable.
function selectWhere(condition: unknown) {
  return Object.assign(Promise.resolve(selectMock(condition)), {
    orderBy: (column: unknown) => orderByMock(column),
  });
}

vi.mock("../db/index.js", () => ({
  db: {
    insert: () => ({ values: () => ({ returning: insertMock }) }),
    select: () => ({ from: () => ({ where: selectWhere }) }),
    update: () => ({ set: () => ({ where: whereMock }) }),
  },
}));

const { createSession, findSessionById, findSessionsByUserId, completeSession } =
  await import("./sessions.repository.js");

const newSession = {
  userId: "u1",
  scenarioId: "coffee-order",
  scenarioTitle: "Ordering at a Coffee Shop",
  scenarioTopic: "Ordering food and drinks",
  scenarioGoal: "Practice ordering confidently.",
  scenarioPersona: "A friendly, chatty barista.",
  level: "B1" as const,
  strictness: "moderate" as const,
};

beforeEach(() => {
  insertMock.mockReset();
  selectMock.mockReset();
  orderByMock.mockReset();
  whereMock.mockReset();
});

describe("createSession", () => {
  it("inserts a session row and returns it", async () => {
    insertMock.mockResolvedValue([{ id: "s1", ...newSession }]);

    const session = await createSession(newSession);

    expect(session).toEqual({ id: "s1", ...newSession });
  });
});

describe("findSessionById", () => {
  it("returns undefined when no session matches", async () => {
    selectMock.mockResolvedValue([]);

    const session = await findSessionById("missing");

    expect(session).toBeUndefined();
  });

  it("returns the matching session", async () => {
    selectMock.mockResolvedValue([{ id: "s1", ...newSession }]);

    const session = await findSessionById("s1");

    expect(session).toEqual({ id: "s1", ...newSession });
  });
});

describe("findSessionsByUserId", () => {
  it("returns the user's sessions ordered by orderBy", async () => {
    orderByMock.mockResolvedValue([{ id: "s1", ...newSession }]);

    const sessions = await findSessionsByUserId("u1");

    expect(sessions).toEqual([{ id: "s1", ...newSession }]);
  });
});

describe("completeSession", () => {
  it("updates the session's status", async () => {
    whereMock.mockResolvedValue(undefined);

    await completeSession("s1");

    expect(whereMock).toHaveBeenCalledOnce();
  });
});
