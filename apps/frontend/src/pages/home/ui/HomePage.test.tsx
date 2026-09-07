import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthTokenStore } from "@/shared/api";
import { HomePage } from "./HomePage";

vi.mock("@/shared/api", () => ({
  useAuthTokenStore: vi.fn(),
}));

function mockAuthState(accessToken: string | null) {
  vi.mocked(useAuthTokenStore).mockImplementation(
    (selector) =>
      selector({
        accessToken,
        isRestoring: false,
        setAccessToken: vi.fn(),
        setIsRestoring: vi.fn(),
      }) as never,
  );
}

function renderHomePage() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe("HomePage", () => {
  beforeEach(() => {
    mockAuthState(null);
  });

  it("links a logged-out visitor to registration", () => {
    renderHomePage();

    expect(screen.getByRole("link", { name: "Get started" })).toHaveAttribute(
      "href",
      "/register",
    );
  });

  it("links a logged-in user straight to starting a session", () => {
    mockAuthState("access-token");

    renderHomePage();

    expect(screen.getByRole("link", { name: "Start a session" })).toHaveAttribute(
      "href",
      "/scenarios",
    );
  });
});
