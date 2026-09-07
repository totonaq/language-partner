import { httpClient } from "@/shared/api";

export interface Credentials {
  email: string;
  password: string;
}

interface TokenResponse {
  accessToken: string;
}

export function registerRequest(credentials: Credentials) {
  return httpClient.post<TokenResponse>("/auth/register", credentials);
}

export function loginRequest(credentials: Credentials) {
  return httpClient.post<TokenResponse>("/auth/login", credentials);
}

export function logoutRequest() {
  return httpClient.post<void>("/auth/logout");
}
