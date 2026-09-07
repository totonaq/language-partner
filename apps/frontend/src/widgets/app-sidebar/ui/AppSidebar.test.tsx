import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthTokenStore } from "@/shared/api";
import { useCurrentUser } from "@/entities/user";
import { useLogout } from "@/features/auth-by-email";
import { AppSidebar } from "./AppSidebar";

vi.mock("@/shared/api", () => ({
  useAuthTokenStore: vi.fn(),
}));

vi.mock("@/entities/user", () => ({
  useCurrentUser: vi.fn(),
}));

vi.mock("@/features/auth-by-email", () => ({
  useLogout: vi.fn(),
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

function renderAppSidebar() {
  return render(
    <MemoryRouter>
      <AppSidebar />
    </MemoryRouter>,
  );
}

describe("AppSidebar", () => {
  beforeEach(() => {
    vi.mocked(useLogout).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useLogout>);
  });

  it("shows login/register links when logged out", () => {
    mockAuthState(null);
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderAppSidebar();

    expect(screen.getByRole("link", { name: /Log in/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Register/ })).toBeInTheDocument();
  });

  it("shows the current user's email and a logout button when logged in", () => {
    mockAuthState("access-token");
    vi.mocked(useCurrentUser).mockReturnValue({
      data: { id: "1", email: "a@b.com" },
    } as unknown as ReturnType<typeof useCurrentUser>);

    renderAppSidebar();

    expect(screen.getByText("a@b.com")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /History/ })).toHaveAttribute("href", "/history");
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("calls logout when the button is clicked", async () => {
    mockAuthState("access-token");
    vi.mocked(useCurrentUser).mockReturnValue({
      data: { id: "1", email: "a@b.com" },
    } as unknown as ReturnType<typeof useCurrentUser>);
    const mutate = vi.fn();
    vi.mocked(useLogout).mockReturnValue({
      mutate,
      isPending: false,
    } as unknown as ReturnType<typeof useLogout>);

    const user = userEvent.setup();
    renderAppSidebar();

    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(mutate).toHaveBeenCalled();
  });
});
