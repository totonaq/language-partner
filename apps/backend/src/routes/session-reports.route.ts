import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod/v4";
import { endSession, getReport, ReportNotFoundError } from "../services/session-reports.service.js";
import { SessionNotFoundError } from "../services/sessions.service.js";

const reportResponseSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  repeatedMistakes: z.array(
    z.object({
      mistake: z.string(),
      example: z.string(),
      correction: z.string(),
      occurrences: z.number(),
    }),
  ),
  correctedPhrases: z.array(
    z.object({
      said: z.string(),
      corrected: z.string(),
    }),
  ),
  newVocabulary: z.array(
    z.object({
      phrase: z.string(),
      meaning: z.string(),
    }),
  ),
  focusForNextTime: z.string(),
  createdAt: z.coerce.date(),
});

export const sessionReportsRoute: FastifyPluginAsync = async (app) => {
  const route = app.withTypeProvider<ZodTypeProvider>();

  route.route({
    method: "POST",
    url: "/sessions/:id/end",
    preHandler: app.authenticate,
    schema: {
      params: z.object({ id: z.string() }),
      response: { 200: reportResponseSchema },
    },
    handler: async (request) => {
      try {
        return await endSession(request.userId, request.params.id);
      } catch (error) {
        if (error instanceof SessionNotFoundError) {
          throw app.httpErrors.notFound("Session not found");
        }
        throw error;
      }
    },
  });

  route.route({
    method: "GET",
    url: "/sessions/:id/report",
    preHandler: app.authenticate,
    schema: {
      params: z.object({ id: z.string() }),
      response: { 200: reportResponseSchema },
    },
    handler: async (request) => {
      try {
        return await getReport(request.userId, request.params.id);
      } catch (error) {
        if (error instanceof SessionNotFoundError || error instanceof ReportNotFoundError) {
          throw app.httpErrors.notFound("Report not found");
        }
        throw error;
      }
    },
  });
};
