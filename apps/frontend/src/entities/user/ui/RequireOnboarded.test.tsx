import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { useCurrentUser } from "../model/useCurrentUser";
import { RequireOnboarded } from "./RequireOnboarded";

vi.mock("../model/useCurrentUser", () => ({
  useCurrentUser: vi.fn(),
}));

function renderRequireOnboarded() {
  return render(
    <MemoryRouter initialEntries={["/scenarios"]}>
      <Routes>
        <Route
          path="/scenarios"
          element={
            <RequireOnboarded>
              <p>secret content</p>
            </RequireOnboarded>
          }
        />
        <Route path="/onboarding" element={<p>onboarding page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("RequireOnboarded", () => {
  it("shows a loading state while the profile is pending", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isPending: true,
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderRequireOnboarded();

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("redirects to /onboarding when level is not set", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: { id: "1", email: "a@b.com", level: null, strictness: null },
      isPending: false,
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderRequireOnboarded();

    expect(screen.getByText("onboarding page")).toBeInTheDocument();
  });

  it("redirects to /onboarding when strictness is not set", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: { id: "1", email: "a@b.com", level: "B1", strictness: null },
      isPending: false,
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderRequireOnboarded();

    expect(screen.getByText("onboarding page")).toBeInTheDocument();
  });

  it("renders the protected content once both are set", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: { id: "1", email: "a@b.com", level: "B1", strictness: "moderate" },
      isPending: false,
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderRequireOnboarded();

    expect(screen.getByText("secret content")).toBeInTheDocument();
  });
});
