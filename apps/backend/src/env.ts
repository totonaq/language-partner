import "dotenv/config";
import { z } from "zod/v4";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  DATABASE_URL: z.string(),
  JWT_SECRET: z.string().min(32),
  ANTHROPIC_API_KEY: z.string(),
  // Optional: without it, POST /tts responds 503 and the frontend falls
  // back to the browser's built-in speech synthesis.
  ELEVENLABS_API_KEY: z.string().optional(),
  // Sarah, one of the default voices. NOT a Voice Library voice (e.g. Rachel,
  // 21m00Tcm4TlvDq8ikWAM): those return 402 paid_plan_required on a free plan.
  ELEVENLABS_VOICE_ID: z.string().default("EXAVITQu4vr4xnSDxMaL"),
});

export const env = envSchema.parse(process.env);
