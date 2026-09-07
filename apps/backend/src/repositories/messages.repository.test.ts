import { beforeEach, describe, expect, it, vi } from "vitest";

const insertMock = vi.fn();
const orderByMock = vi.fn();

vi.mock("../db/index.js", () => ({
  db: {
    insert: () => ({ values: () => ({ returning: insertMock }) }),
    select: () => ({ from: () => ({ where: () => ({ orderBy: orderByMock }) }) }),
  },
}));

const { createMessage, findMessagesBySessionId } = await import("./messages.repository.js");

beforeEach(() => {
  insertMock.mockReset();
  orderByMock.mockReset();
});

describe("createMessage", () => {
  it("inserts a message row and returns it", async () => {
    insertMock.mockResolvedValue([{ id: "m1", sessionId: "s1", role: "user", content: "Hi" }]);

    const message = await createMessage("s1", "user", "Hi");

    expect(message).toEqual({ id: "m1", sessionId: "s1", role: "user", content: "Hi" });
  });
});

describe("findMessagesBySessionId", () => {
  it("returns the session's messages in order", async () => {
    orderByMock.mockResolvedValue([
      { id: "m1", sessionId: "s1", role: "user", content: "Hi" },
      { id: "m2", sessionId: "s1", role: "assistant", content: "Hello!" },
    ]);

    const messages = await findMessagesBySessionId("s1");

    expect(messages).toHaveLength(2);
    expect(messages[0]!.role).toBe("user");
    expect(messages[1]!.role).toBe("assistant");
  });
});
