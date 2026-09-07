import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCurrentUser } from "@/entities/user";
import { useCreateSession } from "@/entities/session";
import { useUpdatePreferences } from "@/features/update-preferences";
import { OnboardingPage } from "./OnboardingPage";

vi.mock("@/entities/user", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/entities/user")>();
  return { ...actual, useCurrentUser: vi.fn() };
});

vi.mock("@/entities/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/entities/session")>();
  return { ...actual, useCreateSession: vi.fn() };
});

vi.mock("@/features/update-preferences", () => ({
  useUpdatePreferences: vi.fn(),
}));

const navigateMock = vi.fn();
vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return { ...actual, useNavigate: () => navigateMock };
});

function mockUser(level: string | null, strictness: string | null) {
  vi.mocked(useCurrentUser).mockReturnValue({
    data: { id: "1", email: "a@b.com", level, strictness },
    isPending: false,
  } as unknown as ReturnType<typeof useCurrentUser>);
}

function renderPage() {
  return render(
    <MemoryRouter>
      <OnboardingPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  navigateMock.mockReset();
  vi.mocked(useUpdatePreferences).mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
  } as unknown as ReturnType<typeof useUpdatePreferences>);
  vi.mocked(useCreateSession).mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
  } as unknown as ReturnType<typeof useCreateSession>);
});

describe("OnboardingPage", () => {
  it("starts at the level step for a brand-new user", () => {
    mockUser(null, null);

    renderPage();

    expect(screen.getByRole("heading", { name: "What's your level?" })).toBeInTheDocument();
  });

  it("resumes at the strictness step when a level is already set", () => {
    mockUser("B1", null);

    renderPage();

    expect(
      screen.getByRole("heading", { name: "How should we handle mistakes?" }),
    ).toBeInTheDocument();
  });

  it("resumes at the scenario step when both are already set", () => {
    mockUser("B1", "moderate");

    renderPage();

    expect(screen.getByRole("heading", { name: "Pick a scenario" })).toBeInTheDocument();
  });

  it("saves the picked level immediately", async () => {
    mockUser(null, null);
    const mutate = vi.fn();
    vi.mocked(useUpdatePreferences).mockReturnValue({
      mutate,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useUpdatePreferences>);
    const user = userEvent.setup();

    renderPage();
    await user.click(screen.getByRole("button", { name: "B1 — Intermediate" }));

    expect(mutate).toHaveBeenCalledWith(
      { level: "B1" },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it("saves the picked strictness immediately", async () => {
    mockUser("B1", null);
    const mutate = vi.fn();
    vi.mocked(useUpdatePreferences).mockReturnValue({
      mutate,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useUpdatePreferences>);
    const user = userEvent.setup();

    renderPage();
    await user.click(screen.getByRole("button", { name: "Strict" }));

    expect(mutate).toHaveBeenCalledWith({ strictness: "strict" });
  });

  it("creates a session with only the scenario fields and navigates to it", async () => {
    mockUser("B1", "moderate");
    const mutate = vi.fn((_input, options: { onSuccess: (session: { id: string }) => void }) => {
      options.onSuccess({ id: "s1" });
    });
    vi.mocked(useCreateSession).mockReturnValue({
      mutate,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useCreateSession>);
    const user = userEvent.setup();

    renderPage();
    await user.click(screen.getByRole("button", { name: "Ordering at a Coffee Shop" }));
    await user.click(screen.getByRole("button", { name: "Start session" }));

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ scenarioId: "coffee-order" }),
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(navigateMock).toHaveBeenCalledWith("/session/s1");
  });
});
