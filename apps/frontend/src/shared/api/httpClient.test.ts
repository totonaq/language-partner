import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthTokenStore } from "./authToken";
import { httpClient } from "./httpClient";

function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
    ...init,
  });
}

beforeEach(() => {
  useAuthTokenStore.getState().setAccessToken(null);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("httpClient", () => {
  it("attaches the Authorization header when an access token is set", async () => {
    useAuthTokenStore.getState().setAccessToken("my-token");
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    await httpClient.get("/health");

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer my-token");
  });

  it("sends credentials so the refresh cookie can flow cross-origin", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    await httpClient.get("/health");

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.credentials).toBe("include");
  });

  it("omits Content-Type on a bodyless POST (Fastify rejects an empty JSON body)", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await httpClient.post("/auth/refresh");

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)["Content-Type"]).toBeUndefined();
  });

  it("sets Content-Type when a POST has a body", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ accessToken: "token" }));
    vi.stubGlobal("fetch", fetchMock);

    await httpClient.post("/auth/login", { email: "a@b.com", password: "password123" });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe("application/json");
  });

  it("returns undefined for a 204 response instead of parsing a body", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 204 })));

    const result = await httpClient.post("/auth/logout");

    expect(result).toBeUndefined();
  });

  it("on a 401, refreshes the access token once and retries the original request", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(jsonResponse({ accessToken: "new-token" }))
      .mockResolvedValueOnce(jsonResponse({ id: "1", email: "a@b.com" }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await httpClient.get("/auth/me");

    expect(result).toEqual({ id: "1", email: "a@b.com" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(String(fetchMock.mock.calls[1]![0])).toContain("/auth/refresh");
    expect(useAuthTokenStore.getState().accessToken).toBe("new-token");
  });

  it("clears the access token and gives up when the refresh request itself fails", async () => {
    useAuthTokenStore.getState().setAccessToken("expiring-token");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(httpClient.get("/auth/me")).rejects.toThrow("GET /auth/me failed: 401");
    expect(useAuthTokenStore.getState().accessToken).toBeNull();
  });

  it("does not try to refresh when /auth/refresh itself returns 401", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 401 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(httpClient.post("/auth/refresh")).rejects.toThrow(
      "POST /auth/refresh failed: 401",
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("deduplicates concurrent refreshes triggered by parallel 401s", async () => {
    let refreshCallCount = 0;
    const fetchMock = vi.fn().mockImplementation((url: RequestInfo | URL) => {
      if (String(url).includes("/auth/refresh")) {
        refreshCallCount += 1;
        return Promise.resolve(jsonResponse({ accessToken: "new-token" }));
      }
      return Promise.resolve(new Response(null, { status: 401 }));
    });
    vi.stubGlobal("fetch", fetchMock);

    await Promise.allSettled([httpClient.get("/a"), httpClient.get("/b")]);

    expect(refreshCallCount).toBe(1);
  });
});
