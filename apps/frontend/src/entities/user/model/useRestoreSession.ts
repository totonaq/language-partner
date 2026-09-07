import { useEffect } from "react";
import { httpClient, useAuthTokenStore } from "@/shared/api";

interface RefreshResponse {
  accessToken: string;
}

// The access token lives only in memory (Zustand, no persist middleware),
// so a page reload loses it even though the httpOnly refresh cookie is
// still valid. This silently trades that cookie for a fresh access token
// once, right after the app mounts.
export function useRestoreSession() {
  const setAccessToken = useAuthTokenStore((state) => state.setAccessToken);
  const setIsRestoring = useAuthTokenStore((state) => state.setIsRestoring);

  useEffect(() => {
    httpClient
      .post<RefreshResponse>("/auth/refresh")
      .then((data) => setAccessToken(data.accessToken))
      .catch(() => {
        // No valid refresh cookie — the visitor simply isn't logged in.
      })
      .finally(() => setIsRestoring(false));
  }, [setAccessToken, setIsRestoring]);
}
