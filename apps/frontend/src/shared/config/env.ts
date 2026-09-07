const rawApiUrl = import.meta.env.VITE_API_URL;

if (!rawApiUrl) {
  throw new Error(
    "VITE_API_URL is not set. Copy apps/frontend/.env.example to .env and fill it in.",
  );
}

export const env = {
  apiUrl: rawApiUrl,
} as const;
