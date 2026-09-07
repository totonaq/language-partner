import { env } from "@/shared/config";
import { useAuthTokenStore } from "./authToken";

const NO_REFRESH_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
]);

interface RefreshResponse {
  accessToken: string;
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  // Several requests can 401 at once (one expired token, several in-flight
  // calls) — without this dedup, each would rotate the refresh token and
  // invalidate the others' attempt. Sharing one in-flight promise means
  // only the first caller actually hits /auth/refresh.
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${env.apiUrl}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });

        if (!response.ok) {
          useAuthTokenStore.getState().setAccessToken(null);
          return false;
        }

        const data = (await response.json()) as RefreshResponse;
        useAuthTokenStore.getState().setAccessToken(data.accessToken);
        return true;
      } catch {
        useAuthTokenStore.getState().setAccessToken(null);
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

async function request<T>(path: string, init?: RequestInit, isRetry = false): Promise<T> {
  const accessToken = useAuthTokenStore.getState().accessToken;

  const response = await fetch(`${env.apiUrl}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      // Fastify's JSON body parser rejects an empty body when this header
      // is set at all — only send it when there's actually a body (POST
      // /auth/refresh and /auth/logout have none).
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...init?.headers,
    },
  });

  if (response.status === 401 && !isRetry && !NO_REFRESH_PATHS.has(path)) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return request<T>(path, init, true);
    }
  }

  if (!response.ok) {
    throw new Error(`${init?.method ?? "GET"} ${path} failed: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const httpClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
};
