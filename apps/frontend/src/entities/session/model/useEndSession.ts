import { useMutation } from "@tanstack/react-query";
import { endSessionRequest } from "../api/sessionsApi";

export function useEndSession() {
  return useMutation({
    mutationFn: endSessionRequest,
  });
}
