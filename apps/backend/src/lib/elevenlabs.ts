import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { env } from "../env.js";

// null when no key is configured, so tts.service can fail fast with a
// typed error instead of the SDK throwing its own opaque one.
export const elevenlabs = env.ELEVENLABS_API_KEY
  ? new ElevenLabsClient({ apiKey: env.ELEVENLABS_API_KEY })
  : null;
