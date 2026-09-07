import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { updatePreferencesRequest } from "../api/preferencesApi";
import { useUpdatePreferences } from "./useUpdatePreferences";

vi.mock("../api/preferencesApi", () => ({
  updatePreferencesRequest: vi.fn(),
}));

function renderWithClient() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

  const { result } = renderHook(() => useUpdatePreferences(), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });

  return { result, invalidateSpy };
}

beforeEach(() => {
  vi.mocked(updatePreferencesRequest).mockReset();
});

describe("useUpdatePreferences", () => {
  it("invalidates the currentUser query on success", async () => {
    vi.mocked(updatePreferencesRequest).mockResolvedValue({
      id: "1",
      email: "a@b.com",
      level: "B1",
      strictness: null,
    });
    const { result, invalidateSpy } = renderWithClient();

    result.current.mutate({ level: "B1" });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["currentUser"] });
  });
});
