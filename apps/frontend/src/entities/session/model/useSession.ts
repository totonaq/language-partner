import { useQuery } from "@tanstack/react-query";
import { getSessionRequest } from "../api/sessionsApi";

export function useSession(sessionId: string) {
  return useQuery({
    queryKey: ["session", sessionId],
    queryFn: () => getSessionRequest(sessionId),
  });
}
