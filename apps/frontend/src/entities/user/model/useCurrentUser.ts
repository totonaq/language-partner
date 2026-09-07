import { useQuery } from "@tanstack/react-query";
import { httpClient, useAuthTokenStore } from "@/shared/api";
import type { User } from "./types";

export function useCurrentUser() {
  const accessToken = useAuthTokenStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["currentUser"],
    queryFn: () => httpClient.get<User>("/auth/me"),
    enabled: accessToken !== null,
  });
}
