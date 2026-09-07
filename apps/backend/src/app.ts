import Fastify from "fastify";
import sensible from "@fastify/sensible";
import { registerCors } from "./plugins/cors.js";
import { registerSecurity } from "./plugins/security.js";
import { registerCookies } from "./plugins/cookies.js";
import { registerZodTypeProvider } from "./plugins/zod-type-provider.js";
import { registerAuth } from "./plugins/auth.js";
import { healthRoute } from "./routes/health.route.js";
import { authRoute } from "./routes/auth.route.js";
import { sessionsRoute } from "./routes/sessions.route.js";
import { sessionReportsRoute } from "./routes/session-reports.route.js";
import { mistakesRoute } from "./routes/mistakes.route.js";
import { ttsRoute } from "./routes/tts.route.js";

export async function buildApp() {
  const app = Fastify({ logger: true });

  // Called directly (not app.register(...)) so the validator/serializer
  // compilers land on the root instance itself — routes registered below
  // inherit them. Registering it as a plugin instead would scope it to
  // that plugin's own encapsulation context and routes wouldn't see it.
  registerZodTypeProvider(app);

  await app.register(sensible);
  await registerCors(app);
  await registerSecurity(app);
  await registerCookies(app);
  registerAuth(app);

  await app.register(healthRoute);
  await app.register(authRoute);
  await app.register(sessionsRoute);
  await app.register(sessionReportsRoute);
  await app.register(mistakesRoute);
  await app.register(ttsRoute);

  return app;
}
