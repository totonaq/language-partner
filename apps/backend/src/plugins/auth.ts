import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import jwt from "jsonwebtoken";
import { env } from "../env.js";

declare module "fastify" {
  interface FastifyRequest {
    userId: string;
  }

  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

export function registerAuth(app: FastifyInstance) {
  app.decorateRequest("userId", "");

  app.decorate("authenticate", async (request: FastifyRequest) => {
    const authHeader = request.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length)
      : undefined;

    if (!token) {
      throw app.httpErrors.unauthorized("Missing access token");
    }

    try {
      const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string };
      request.userId = payload.sub;
    } catch {
      throw app.httpErrors.unauthorized("Invalid or expired access token");
    }
  });
}
