import { useQuery } from "@tanstack/react-query";
import { listSessionsRequest } from "../api/sessionsApi";

export function useSessions() {
  return useQuery({
    queryKey: ["sessions"],
    queryFn: listSessionsRequest,
  });
}
