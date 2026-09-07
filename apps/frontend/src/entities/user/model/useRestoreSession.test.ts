import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { httpClient, useAuthTokenStore } from "@/shared/api";
import { useRestoreSession } from "./useRestoreSession";

vi.mock("@/shared/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/shared/api")>();
  return { ...actual, httpClient: { post: vi.fn() } };
});

beforeEach(() => {
  useAuthTokenStore.getState().setAccessToken(null);
  useAuthTokenStore.setState({ isRestoring: true });
  vi.mocked(httpClient.post).mockReset();
});

describe("useRestoreSession", () => {
  it("starts in the restoring state", () => {
    vi.mocked(httpClient.post).mockReturnValue(new Promise(() => {}));

    renderHook(() => useRestoreSession());

    expect(useAuthTokenStore.getState().isRestoring).toBe(true);
  });

  it("stores the access token and stops restoring once the refresh succeeds", async () => {
    vi.mocked(httpClient.post).mockResolvedValue({ accessToken: "new-token" });

    renderHook(() => useRestoreSession());

    await waitFor(() => expect(useAuthTokenStore.getState().isRestoring).toBe(false));
    expect(useAuthTokenStore.getState().accessToken).toBe("new-token");
  });

  it("stops restoring without an access token when there is no valid refresh cookie", async () => {
    vi.mocked(httpClient.post).mockRejectedValue(new Error("POST /auth/refresh failed: 401"));

    renderHook(() => useRestoreSession());

    await waitFor(() => expect(useAuthTokenStore.getState().isRestoring).toBe(false));
    expect(useAuthTokenStore.getState().accessToken).toBeNull();
  });
});
