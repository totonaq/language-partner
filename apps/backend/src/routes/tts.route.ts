import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod/v4";
import { synthesizeSpeech, TtsNotConfiguredError } from "../services/tts.service.js";

const synthesizeBodySchema = z.object({
  text: z.string().min(1).max(2000),
});

export const ttsRoute: FastifyPluginAsync = async (app) => {
  const route = app.withTypeProvider<ZodTypeProvider>();

  route.route({
    method: "POST",
    url: "/tts",
    preHandler: app.authenticate,
    schema: {
      body: synthesizeBodySchema,
    },
    handler: async (request, reply) => {
      try {
        const audio = await synthesizeSpeech(request.body.text);
        reply.type("audio/mpeg");
        return audio;
      } catch (error) {
        if (error instanceof TtsNotConfiguredError) {
          throw app.httpErrors.serviceUnavailable("TTS is not configured");
        }
        app.log.error(error);
        throw app.httpErrors.badGateway("TTS provider request failed");
      }
    },
  });
};
