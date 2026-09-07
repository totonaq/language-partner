import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePreferencesRequest } from "../api/preferencesApi";

export function useUpdatePreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePreferencesRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["currentUser"] }),
  });
}
