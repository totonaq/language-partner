import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod/v4";
import {
  createSession,
  listSessions,
  getSessionWithMessages,
  streamReply,
  SessionNotFoundError,
  OnboardingIncompleteError,
  UnknownScenarioError,
} from "../services/sessions.service.js";
import { env } from "../env.js";
import { cefrLevelSchema, strictnessModeSchema } from "./preferences.schema.js";

// Only the id: the scenario's title/topic/goal/persona go into Claude's
// system prompt, so the service looks them up server-side (config/scenarios.ts)
// rather than trusting whatever the client sends.
const createSessionBodySchema = z.object({
  scenarioId: z.string(),
});

const sessionResponseSchema = z.object({
  id: z.string(),
  scenarioId: z.string(),
  scenarioTitle: z.string(),
  scenarioTopic: z.string(),
  scenarioGoal: z.string(),
  scenarioPersona: z.string(),
  level: cefrLevelSchema,
  strictness: strictnessModeSchema,
  status: z.enum(["active", "completed"]),
  createdAt: z.coerce.date(),
});

const messageResponseSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  createdAt: z.coerce.date(),
});

const sessionWithMessagesResponseSchema = z.object({
  session: sessionResponseSchema,
  messages: z.array(messageResponseSchema),
});

const sendMessageBodySchema = z.object({
  content: z.string().min(1),
});

export const sessionsRoute: FastifyPluginAsync = async (app) => {
  const route = app.withTypeProvider<ZodTypeProvider>();

  route.route({
    method: "POST",
    url: "/sessions",
    preHandler: app.authenticate,
    schema: {
      body: createSessionBodySchema,
      response: { 200: sessionResponseSchema },
    },
    handler: async (request) => {
      try {
        return await createSession({ userId: request.userId, scenarioId: request.body.scenarioId });
      } catch (error) {
        if (error instanceof UnknownScenarioError) {
          throw app.httpErrors.badRequest("Unknown scenario");
        }
        if (error instanceof OnboardingIncompleteError) {
          throw app.httpErrors.badRequest(
            "Set your level and strictness before starting a session",
          );
        }
        throw error;
      }
    },
  });

  route.route({
    method: "GET",
    url: "/sessions",
    preHandler: app.authenticate,
    schema: {
      response: { 200: z.array(sessionResponseSchema) },
    },
    handler: async (request) => {
      return listSessions(request.userId);
    },
  });

  route.route({
    method: "GET",
    url: "/sessions/:id",
    preHandler: app.authenticate,
    schema: {
      params: z.object({ id: z.string() }),
      response: { 200: sessionWithMessagesResponseSchema },
    },
    handler: async (request) => {
      try {
        return await getSessionWithMessages(request.userId, request.params.id);
      } catch (error) {
        if (error instanceof SessionNotFoundError) {
          throw app.httpErrors.notFound("Session not found");
        }
        throw error;
      }
    },
  });

  route.route({
    method: "POST",
    url: "/sessions/:id/messages",
    preHandler: app.authenticate,
    schema: {
      params: z.object({ id: z.string() }),
      body: sendMessageBodySchema,
    },
    handler: async (request, reply) => {
      let session: Awaited<ReturnType<typeof getSessionWithMessages>>["session"];
      let messages: Awaited<ReturnType<typeof getSessionWithMessages>>["messages"];
      try {
        ({ session, messages } = await getSessionWithMessages(request.userId, request.params.id));
      } catch (error) {
        if (error instanceof SessionNotFoundError) {
          throw app.httpErrors.notFound("Session not found");
        }
        throw error;
      }

      // Takes over the raw response for Server-Sent Events — Fastify's
      // hooks (including @fastify/cors) never run after this point, so the
      // CORS headers they'd normally add have to be set by hand here, or
      // the browser rejects the response as a cross-origin failure even
      // though the server sent it successfully (curl won't show this —
      // CORS is enforced by the browser, not the server).
      reply.hijack();
      reply.raw.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": env.CORS_ORIGIN,
        "Access-Control-Allow-Credentials": "true",
      });

      try {
        for await (const delta of streamReply(session, messages, request.body.content)) {
          reply.raw.write(`data: ${JSON.stringify({ delta })}\n\n`);
        }
        reply.raw.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      } catch (error) {
        reply.raw.write(`data: ${JSON.stringify({ error: "stream_failed" })}\n\n`);
        app.log.error(error);
      } finally {
        reply.raw.end();
      }
    },
  });
};
