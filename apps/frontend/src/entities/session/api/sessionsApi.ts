import { httpClient } from "@/shared/api";
import type { Session, SessionMessage, SessionReport } from "../model/types";

// Only the id — the backend looks up the scenario's prompt fields
// (title/topic/goal/persona) in its own catalog and never trusts them from
// the client, since they end up in Claude's system prompt.
export interface CreateSessionInput {
  scenarioId: string;
}

export function createSessionRequest(input: CreateSessionInput) {
  return httpClient.post<Session>("/sessions", input);
}

export function listSessionsRequest() {
  return httpClient.get<Session[]>("/sessions");
}

export function getSessionRequest(sessionId: string) {
  return httpClient.get<{ session: Session; messages: SessionMessage[] }>(`/sessions/${sessionId}`);
}

export function endSessionRequest(sessionId: string) {
  return httpClient.post<SessionReport>(`/sessions/${sessionId}/end`);
}

export function getReportRequest(sessionId: string) {
  return httpClient.get<SessionReport>(`/sessions/${sessionId}/report`);
}
