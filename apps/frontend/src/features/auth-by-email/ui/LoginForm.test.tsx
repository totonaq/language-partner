import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loginRequest } from "../api/authApi";
import { LoginForm } from "./LoginForm";

vi.mock("../api/authApi", () => ({
  loginRequest: vi.fn(),
}));

const navigateMock = vi.fn();
vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return { ...actual, useNavigate: () => navigateMock };
});

function renderLoginForm() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <LoginForm />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  navigateMock.mockReset();
  vi.mocked(loginRequest).mockReset();
});

describe("LoginForm", () => {
  it("submits credentials and navigates home on success", async () => {
    vi.mocked(loginRequest).mockResolvedValue({ accessToken: "token" });
    const user = userEvent.setup();
    renderLoginForm();

    await user.type(screen.getByLabelText("Email"), "a@b.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(loginRequest).toHaveBeenCalledWith(
      { email: "a@b.com", password: "password123" },
      expect.anything(),
    );
    await vi.waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/"));
  });

  it("shows an error message when login fails", async () => {
    vi.mocked(loginRequest).mockRejectedValue(new Error("POST /auth/login failed: 401"));
    const user = userEvent.setup();
    renderLoginForm();

    await user.type(screen.getByLabelText("Email"), "a@b.com");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("POST /auth/login failed: 401");
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
