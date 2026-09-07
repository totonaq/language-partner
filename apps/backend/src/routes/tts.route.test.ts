import { Readable } from "node:stream";
import jwt from "jsonwebtoken";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "../env.js";

const synthesizeSpeechMock = vi.fn();

vi.mock("../services/tts.service.js", async () => {
  const actual = await vi.importActual<typeof import("../services/tts.service.js")>(
    "../services/tts.service.js",
  );
  return { ...actual, synthesizeSpeech: synthesizeSpeechMock };
});

const { buildApp } = await import("../app.js");
const { TtsNotConfiguredError } = await import("../services/tts.service.js");

function makeAccessToken(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: "15m" });
}

beforeEach(() => {
  synthesizeSpeechMock.mockReset();
});

describe("POST /tts", () => {
  it("returns 401 without an access token", async () => {
    const app = await buildApp();

    const response = await app.inject({ method: "POST", url: "/tts", payload: { text: "Hi" } });

    expect(response.statusCode).toBe(401);
  });

  it("returns the synthesized audio as audio/mpeg", async () => {
    synthesizeSpeechMock.mockResolvedValue(Readable.from([Buffer.from([1, 2, 3])]));
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/tts",
      headers: { authorization: `Bearer ${makeAccessToken("u1")}` },
      payload: { text: "Hi" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toBe("audio/mpeg");
    expect(synthesizeSpeechMock).toHaveBeenCalledWith("Hi");
  });

  it("returns 503 when TTS is not configured", async () => {
    synthesizeSpeechMock.mockRejectedValue(new TtsNotConfiguredError());
    const app = await buildApp();

    const response = await app.inject({
      method: "POST",
      url: "/tts",
      headers: { authorization: `Bearer ${makeAccessToken("u1")}` },
      payload: { text: "Hi" },
    });

    expect(response.statusCode).toBe(503);
  });
});
