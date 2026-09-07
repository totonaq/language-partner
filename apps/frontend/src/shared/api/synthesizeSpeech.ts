import { env } from "@/shared/config";
import { useAuthTokenStore } from "./authToken";

// A binary audio response, not JSON — kept separate from httpClient for the
// same reason as streamChatReply.
export async function synthesizeSpeech(text: string): Promise<Blob> {
  const accessToken = useAuthTokenStore.getState().accessToken;

  const response = await fetch(`${env.apiUrl}/tts`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    throw new Error(`POST /tts failed: ${response.status}`);
  }

  return response.blob();
}
