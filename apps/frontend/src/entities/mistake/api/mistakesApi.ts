import { httpClient } from "@/shared/api";
import type { TrackedMistake } from "../model/types";

export function listMistakesRequest() {
  return httpClient.get<TrackedMistake[]>("/mistakes");
}
