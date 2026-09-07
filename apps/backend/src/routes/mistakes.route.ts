import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod/v4";
import { getMistakeTracker } from "../services/mistakes.service.js";

const trackedMistakeResponseSchema = z.object({
  mistake: z.string(),
  totalOccurrences: z.number(),
  sessionsCount: z.number(),
  lastExample: z.string(),
  lastCorrection: z.string(),
  lastSeenAt: z.coerce.date(),
});

export const mistakesRoute: FastifyPluginAsync = async (app) => {
  const route = app.withTypeProvider<ZodTypeProvider>();

  route.route({
    method: "GET",
    url: "/mistakes",
    preHandler: app.authenticate,
    schema: {
      response: { 200: z.array(trackedMistakeResponseSchema) },
    },
    handler: async (request) => {
      return getMistakeTracker(request.userId);
    },
  });
};
