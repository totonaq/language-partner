import { beforeEach, describe, expect, it, vi } from "vitest";

const insertMock = vi.fn();
const selectMock = vi.fn();
const updateReturningMock = vi.fn();

vi.mock("../db/index.js", () => ({
  db: {
    insert: () => ({ values: () => ({ returning: insertMock }) }),
    select: () => ({ from: () => ({ where: selectMock }) }),
    update: () => ({ set: () => ({ where: () => ({ returning: updateReturningMock }) }) }),
  },
}));

const { createUser, findUserByEmail, updateUserPreferences } = await import(
  "./users.repository.js"
);

beforeEach(() => {
  insertMock.mockReset();
  selectMock.mockReset();
  updateReturningMock.mockReset();
});

describe("createUser", () => {
  it("inserts a user and returns the inserted row", async () => {
    insertMock.mockResolvedValue([{ id: "1", email: "a@b.com", passwordHash: "hash" }]);

    const user = await createUser("a@b.com", "hash");

    expect(user).toEqual({ id: "1", email: "a@b.com", passwordHash: "hash" });
  });
});

describe("findUserByEmail", () => {
  it("returns the matching user", async () => {
    selectMock.mockResolvedValue([{ id: "1", email: "a@b.com", passwordHash: "hash" }]);

    const user = await findUserByEmail("a@b.com");

    expect(user).toEqual({ id: "1", email: "a@b.com", passwordHash: "hash" });
  });

  it("returns undefined when no user matches", async () => {
    selectMock.mockResolvedValue([]);

    const user = await findUserByEmail("missing@b.com");

    expect(user).toBeUndefined();
  });
});

describe("updateUserPreferences", () => {
  it("updates and returns the user's level/strictness", async () => {
    updateReturningMock.mockResolvedValue([
      { id: "1", email: "a@b.com", level: "B1", strictness: "moderate" },
    ]);

    const user = await updateUserPreferences("1", { level: "B1", strictness: "moderate" });

    expect(user).toEqual({ id: "1", email: "a@b.com", level: "B1", strictness: "moderate" });
  });

  it("returns undefined when no user matches", async () => {
    updateReturningMock.mockResolvedValue([]);

    const user = await updateUserPreferences("missing", { level: "B1" });

    expect(user).toBeUndefined();
  });
});
