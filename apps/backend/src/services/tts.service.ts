import { Readable } from "node:stream";
import { elevenlabs } from "../lib/elevenlabs.js";
import { env } from "../env.js";

export class TtsNotConfiguredError extends Error {}

// eleven_flash_v2_5 over eleven_multilingual_v2: half the credit cost and
// lower latency, which matters for a free-tier quota and for reading a
// conversational reply out loud without a long pause first. Quality is
// close enough for spoken dialogue.
export async function synthesizeSpeech(text: string): Promise<Readable> {
  if (!elevenlabs) {
    throw new TtsNotConfiguredError();
  }

  const audio = await elevenlabs.textToSpeech.convert(env.ELEVENLABS_VOICE_ID, {
    text,
    modelId: "eleven_flash_v2_5",
    outputFormat: "mp3_44100_128",
  });

  return Readable.from(audio);
}
