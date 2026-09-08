import { beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "../env.js";

const convertMock = vi.fn();

vi.mock("../lib/elevenlabs.js", () => ({
  elevenlabs: { textToSpeech: { convert: convertMock } },
}));

const { synthesizeSpeech } = await import("./tts.service.js");

beforeEach(() => {
  convertMock.mockReset();
});

describe("synthesizeSpeech", () => {
  it("streams the audio chunks returned by ElevenLabs", async () => {
    async function* fakeAudio() {
      yield new Uint8Array([1, 2]);
      yield new Uint8Array([3, 4]);
    }
    convertMock.mockResolvedValue(fakeAudio());

    const stream = await synthesizeSpeech("Hello");

    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(chunk as Buffer);
    }

    expect(Buffer.concat(chunks)).toEqual(Buffer.from([1, 2, 3, 4]));
    // Asserted against env rather than a literal id on purpose: the default
    // voice is a deployment choice that has already changed once, and the
    // behaviour under test is that the configured one gets forwarded.
    expect(convertMock).toHaveBeenCalledWith(
      env.ELEVENLABS_VOICE_ID,
      expect.objectContaining({ text: "Hello", modelId: "eleven_flash_v2_5" }),
    );
  });

  it("throws TtsNotConfiguredError when no ElevenLabs key is set", async () => {
    vi.resetModules();
    vi.doMock("../lib/elevenlabs.js", () => ({ elevenlabs: null }));

    const { synthesizeSpeech: synthesizeWithoutKey, TtsNotConfiguredError } = await import(
      "./tts.service.js"
    );

    await expect(synthesizeWithoutKey("Hello")).rejects.toBeInstanceOf(TtsNotConfiguredError);

    vi.doUnmock("../lib/elevenlabs.js");
  });
});
