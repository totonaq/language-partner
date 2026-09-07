import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { registerRequest } from "../api/authApi";
import { RegisterForm } from "./RegisterForm";

vi.mock("../api/authApi", () => ({
  registerRequest: vi.fn(),
}));

const navigateMock = vi.fn();
vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return { ...actual, useNavigate: () => navigateMock };
});

function renderRegisterForm() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <RegisterForm />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  navigateMock.mockReset();
  vi.mocked(registerRequest).mockReset();
});

describe("RegisterForm", () => {
  it("submits credentials and navigates to onboarding on success", async () => {
    vi.mocked(registerRequest).mockResolvedValue({ accessToken: "token" });
    const user = userEvent.setup();
    renderRegisterForm();

    await user.type(screen.getByLabelText("Email"), "a@b.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(registerRequest).toHaveBeenCalledWith(
      { email: "a@b.com", password: "password123" },
      expect.anything(),
    );
    await vi.waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/onboarding"));
  });

  it("shows an error message when the email is already taken", async () => {
    vi.mocked(registerRequest).mockRejectedValue(new Error("POST /auth/register failed: 409"));
    const user = userEvent.setup();
    renderRegisterForm();

    await user.type(screen.getByLabelText("Email"), "a@b.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("POST /auth/register failed: 409");
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
