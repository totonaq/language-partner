import { useMutation } from "@tanstack/react-query";
import { createSessionRequest } from "../api/sessionsApi";

export function useCreateSession() {
  return useMutation({
    mutationFn: createSessionRequest,
  });
}
