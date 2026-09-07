import { useQuery } from "@tanstack/react-query";
import { getReportRequest } from "../api/sessionsApi";

export function useSessionReport(sessionId: string) {
  return useQuery({
    queryKey: ["sessionReport", sessionId],
    queryFn: () => getReportRequest(sessionId),
  });
}
