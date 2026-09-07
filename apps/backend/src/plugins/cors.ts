import cors from "@fastify/cors";
import type { FastifyInstance } from "fastify";
import { env } from "../env.js";

export async function registerCors(app: FastifyInstance) {
  await app.register(cors, {
    origin: env.CORS_ORIGIN,
    credentials: true,
    // Defaults to GET,HEAD,POST only — PATCH (added for /auth/me/preferences)
    // needs to be explicit or the browser's preflight rejects it outright.
    methods: ["GET", "HEAD", "POST", "PATCH"],
  });
}
