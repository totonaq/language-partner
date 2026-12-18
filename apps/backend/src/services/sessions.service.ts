import type Anthropic from "@anthropic-ai/sdk";
import {
  createSession as createSessionRow,
  findSessionById,
  findSessionsByUserId,
  type NewSession,
} from "../repositories/sessions.repository.js";
import { findUserById } from "../repositories/users.repository.js";
import { createMessage, findMessagesBySessionId } from "../repositories/messages.repository.js";
import { anthropic } from "../lib/anthropic.js";
import { findScenarioById } from "../config/scenarios.js";
import type { sessionsTable } from "../db/schema/sessions.schema.js";

export class SessionNotFoundError extends Error {}
export class OnboardingIncompleteError extends Error {}
export class UnknownScenarioError extends Error {}

type StrictnessMode = (typeof sessionsTable.$inferInsert)["strictness"];

// Only the id comes from the client. Everything that shapes the system
// prompt (title/topic/goal/persona, level, strictness) is looked up
// server-side, so a crafted request can't smuggle instructions into it.
export type CreateSessionInput = Pick<NewSession, "userId" | "scenarioId">;

export async function createSession({ userId, scenarioId }: CreateSessionInput) {
  const scenario = findScenarioById(scenarioId);
  if (!scenario) {
    throw new UnknownScenarioError();
  }

  const user = await findUserById(userId);
  if (!user || user.level === null || user.strictness === null) {
    throw new OnboardingIncompleteError();
  }

  return createSessionRow({
    userId,
    scenarioId: scenario.id,
    scenarioTitle: scenario.title,
    scenarioTopic: scenario.topic,
    scenarioGoal: scenario.goal,
    scenarioPersona: scenario.persona,
    level: user.level,
    strictness: user.strictness,
  });
}

export async function listSessions(userId: string) {
  return findSessionsByUserId(userId);
}

export async function getSessionWithMessages(userId: string, sessionId: string) {
  const session = await findSessionById(sessionId);
  if (!session || session.userId !== userId) {
    throw new SessionNotFoundError();
  }

  const messages = await findMessagesBySessionId(sessionId);
  return { session, messages };
}

export const STRICTNESS_INSTRUCTIONS: Record<StrictnessMode, string> = {
  silent:
    "Never call out mistakes explicitly. When the learner makes an error, simply rephrase " +
    "what they meant correctly later in your own reply, as a natural recast — don't mention " +
    "that a correction happened.",
  gentle:
    "When the learner makes a clear mistake, add a short, friendly note about it after your " +
    "in-character reply, without breaking the flow of the conversation.",
  moderate:
    "Whenever the learner makes a mistake — don't skip it just to keep the conversation " +
    "moving — briefly correct it with a short explanation, then continue in character, " +
    "keeping the tone light rather than exhaustive.",
  strict:
    "Actively correct every mistake the learner makes, with a brief explanation of the " +
    "correction, before continuing in character.",
};

type SessionRow = Awaited<ReturnType<typeof findSessionById>>;

function buildSystemPrompt(session: SessionRow) {
  return `You are role-playing as: ${session!.scenarioPersona}
Scenario: ${session!.scenarioTitle} (${session!.scenarioTopic})
Conversation goal for the learner: ${session!.scenarioGoal}

The learner's self-assessed level is ${session!.level} (CEFR) — calibrate your vocabulary, sentence complexity, and pace for that level.

What counts as a mistake here: grammar, vocabulary, and word choice — nothing else. This is spoken-conversation practice, and the learner's turns reach you through voice input, which produces no capitalization and no punctuation at all. Written form is therefore not something the learner controls, and it is never a mistake. Read every learner turn as if you had heard it spoken aloud with natural intonation, and never comment on, correct, hint at, or "tip" about: capitalization, commas, terminal punctuation (., ?, !), dashes, run-on sentences, missing pauses, or how a turn would "read"/"flow better" written out. This exclusion outranks the correction style below — under every style, including the strictest, written-form issues simply do not exist.

Correction style: ${STRICTNESS_INSTRUCTIONS[session!.strictness]}

Stay in character. Keep replies natural and conversational, like a real person in this situation — not like a language lesson.`;
}

// Takes an already-validated session + its history (see getSessionWithMessages)
// rather than a userId/sessionId pair. Ownership must be checked *before* the
// route hijacks the response for SSE — an async generator doesn't run any of
// its body (including a thrown error) until the first `next()` call, so
// wrapping `streamReply(...)` itself in try/catch would never see the error.
export async function* streamReply(
  session: NonNullable<SessionRow>,
  history: { role: "user" | "assistant"; content: string }[],
  content: string,
) {
  await createMessage(session.id, "user", content);

  // Explicitly picking role/content (not just spreading `history`) matters:
  // the caller actually passes raw DB rows here (id, sessionId, createdAt
  // and all), which are structurally compatible with the narrower param
  // type below — TS's excess-property check only fires for object literals,
  // not variables, so it won't catch this. Left as a spread, those extra
  // fields ride along at runtime and Anthropic's API rejects the request
  // with "Extra inputs are not permitted" as soon as there's any history.
  const messages: Anthropic.MessageParam[] = [
    ...history.map(({ role, content }) => ({ role, content })),
    { role: "user", content },
  ];

  const stream = anthropic.messages.stream({
    model: "claude-sonnet-5",
    max_tokens: 1024,
    output_config: { effort: "low" },
    system: [
      {
        type: "text",
        text: buildSystemPrompt(session),
        cache_control: { type: "ephemeral" },
      },
    ],
    messages,
  });

  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield event.delta.text;
    }
  }

  const finalMessage = await stream.finalMessage();
  const replyText = finalMessage.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");

  await createMessage(session.id, "assistant", replyText);
}
