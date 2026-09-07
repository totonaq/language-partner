import { beforeEach, describe, expect, it, vi } from "vitest";

const insertMock = vi.fn();
const selectMock = vi.fn();
const whereMock = vi.fn();

vi.mock("../db/index.js", () => ({
  db: {
    insert: () => ({ values: () => ({ returning: insertMock }) }),
    select: () => ({ from: () => ({ where: selectMock }) }),
    update: () => ({ set: () => ({ where: whereMock }) }),
  },
}));

const { createRefreshToken, findRefreshTokenByHash, revokeRefreshToken } =
  await import("./refresh-tokens.repository.js");

beforeEach(() => {
  insertMock.mockReset();
  selectMock.mockReset();
  whereMock.mockReset();
});

describe("createRefreshToken", () => {
  it("inserts a refresh token row and returns it", async () => {
    const expiresAt = new Date();
    insertMock.mockResolvedValue([{ id: "1", userId: "u1", tokenHash: "hash", expiresAt }]);

    const token = await createRefreshToken("u1", "hash", expiresAt);

    expect(token).toEqual({ id: "1", userId: "u1", tokenHash: "hash", expiresAt });
  });
});

describe("findRefreshTokenByHash", () => {
  it("returns undefined when no token matches", async () => {
    selectMock.mockResolvedValue([]);

    const token = await findRefreshTokenByHash("missing-hash");

    expect(token).toBeUndefined();
  });
});

describe("revokeRefreshToken", () => {
  it("updates the row's revokedAt", async () => {
    whereMock.mockResolvedValue(undefined);

    await revokeRefreshToken("1");

    expect(whereMock).toHaveBeenCalledOnce();
  });
});
