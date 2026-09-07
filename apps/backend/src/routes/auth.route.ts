import type { FastifyPluginAsync, FastifyReply } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod/v4";
import {
  registerUser,
  loginUser,
  rotateRefreshToken,
  logoutUser,
  getCurrentUser,
  updatePreferences,
  EmailTakenError,
  InvalidCredentialsError,
  InvalidRefreshTokenError,
  UserNotFoundError,
} from "../services/auth.service.js";
import { env } from "../env.js";
import { cefrLevelSchema, strictnessModeSchema } from "./preferences.schema.js";

const REFRESH_TOKEN_COOKIE = "refreshToken";

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

const tokenResponseSchema = z.object({
  accessToken: z.string(),
});

const meResponseSchema = z.object({
  id: z.string(),
  email: z.email(),
  level: cefrLevelSchema.nullable(),
  strictness: strictnessModeSchema.nullable(),
});

const updatePreferencesBodySchema = z
  .object({
    level: cefrLevelSchema.optional(),
    strictness: strictnessModeSchema.optional(),
  })
  .refine((body) => body.level !== undefined || body.strictness !== undefined, {
    message: "At least one of level or strictness must be provided",
  });

function setRefreshTokenCookie(reply: FastifyReply, refreshToken: string, expiresAt: Date) {
  reply.setCookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/auth",
    expires: expiresAt,
  });
}

export const authRoute: FastifyPluginAsync = async (app) => {
  const route = app.withTypeProvider<ZodTypeProvider>();

  route.route({
    method: "POST",
    url: "/auth/register",
    schema: {
      body: credentialsSchema,
      response: { 200: tokenResponseSchema },
    },
    handler: async (request, reply) => {
      try {
        const result = await registerUser(request.body.email, request.body.password);
        setRefreshTokenCookie(reply, result.refreshToken, result.refreshTokenExpiresAt);
        return { accessToken: result.accessToken };
      } catch (error) {
        if (error instanceof EmailTakenError) {
          throw app.httpErrors.conflict("Email already registered");
        }
        throw error;
      }
    },
  });

  route.route({
    method: "POST",
    url: "/auth/login",
    schema: {
      body: credentialsSchema,
      response: { 200: tokenResponseSchema },
    },
    handler: async (request, reply) => {
      try {
        const result = await loginUser(request.body.email, request.body.password);
        setRefreshTokenCookie(reply, result.refreshToken, result.refreshTokenExpiresAt);
        return { accessToken: result.accessToken };
      } catch (error) {
        if (error instanceof InvalidCredentialsError) {
          throw app.httpErrors.unauthorized("Invalid email or password");
        }
        throw error;
      }
    },
  });

  route.route({
    method: "POST",
    url: "/auth/refresh",
    schema: {
      response: { 200: tokenResponseSchema },
    },
    handler: async (request, reply) => {
      const refreshToken = request.cookies[REFRESH_TOKEN_COOKIE];
      if (!refreshToken) {
        throw app.httpErrors.unauthorized("Missing refresh token");
      }

      try {
        const result = await rotateRefreshToken(refreshToken);
        setRefreshTokenCookie(reply, result.refreshToken, result.refreshTokenExpiresAt);
        return { accessToken: result.accessToken };
      } catch (error) {
        if (error instanceof InvalidRefreshTokenError) {
          reply.clearCookie(REFRESH_TOKEN_COOKIE, { path: "/auth" });
          throw app.httpErrors.unauthorized("Invalid refresh token");
        }
        throw error;
      }
    },
  });

  route.route({
    method: "GET",
    url: "/auth/me",
    preHandler: app.authenticate,
    schema: {
      response: { 200: meResponseSchema },
    },
    handler: async (request) => {
      try {
        return await getCurrentUser(request.userId);
      } catch (error) {
        if (error instanceof UserNotFoundError) {
          throw app.httpErrors.unauthorized();
        }
        throw error;
      }
    },
  });

  route.route({
    method: "PATCH",
    url: "/auth/me/preferences",
    preHandler: app.authenticate,
    schema: {
      body: updatePreferencesBodySchema,
      response: { 200: meResponseSchema },
    },
    handler: async (request) => {
      try {
        return await updatePreferences(request.userId, request.body);
      } catch (error) {
        if (error instanceof UserNotFoundError) {
          throw app.httpErrors.unauthorized();
        }
        throw error;
      }
    },
  });

  route.route({
    method: "POST",
    url: "/auth/logout",
    handler: async (request, reply) => {
      const refreshToken = request.cookies[REFRESH_TOKEN_COOKIE];
      if (refreshToken) {
        await logoutUser(refreshToken);
      }
      reply.clearCookie(REFRESH_TOKEN_COOKIE, { path: "/auth" });
      return reply.code(204).send();
    },
  });
};
