import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { useAuthTokenStore } from "@/shared/api";
import { ProtectedRoute } from "./ProtectedRoute";

vi.mock("@/shared/api", () => ({
  useAuthTokenStore: vi.fn(),
}));

function mockAuthState(accessToken: string | null, isRestoring: boolean) {
  vi.mocked(useAuthTokenStore).mockImplementation(
    (selector) =>
      selector({
        accessToken,
        isRestoring,
        setAccessToken: vi.fn(),
        setIsRestoring: vi.fn(),
      }) as never,
  );
}

function renderProtectedRoute() {
  return render(
    <MemoryRouter initialEntries={["/profile"]}>
      <Routes>
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <p>secret content</p>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<p>login page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  it("shows a checking message while the session is still restoring", () => {
    mockAuthState(null, true);

    renderProtectedRoute();

    expect(screen.getByText("Checking session...")).toBeInTheDocument();
    expect(screen.queryByText("secret content")).not.toBeInTheDocument();
    expect(screen.queryByText("login page")).not.toBeInTheDocument();
  });

  it("redirects to /login once restoring has finished with no access token", () => {
    mockAuthState(null, false);

    renderProtectedRoute();

    expect(screen.getByText("login page")).toBeInTheDocument();
    expect(screen.queryByText("secret content")).not.toBeInTheDocument();
  });

  it("renders the protected content when an access token is present", () => {
    mockAuthState("some-token", false);

    renderProtectedRoute();

    expect(screen.getByText("secret content")).toBeInTheDocument();
  });
});
