import { httpClient } from "@/shared/api";
import type { CefrLevel, StrictnessMode, User } from "@/entities/user";

export interface UpdatePreferencesInput {
  level?: CefrLevel;
  strictness?: StrictnessMode;
}

export function updatePreferencesRequest(input: UpdatePreferencesInput) {
  return httpClient.patch<User>("/auth/me/preferences", input);
}
