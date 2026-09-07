import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCreateSession } from "@/entities/session";
import { ScenarioPickerPage } from "./ScenarioPickerPage";

vi.mock("@/entities/session", () => ({
  useCreateSession: vi.fn(),
}));

const navigateMock = vi.fn();
vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return { ...actual, useNavigate: () => navigateMock };
});

function renderPage() {
  return render(
    <MemoryRouter>
      <ScenarioPickerPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  navigateMock.mockReset();
  vi.mocked(useCreateSession).mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
  } as unknown as ReturnType<typeof useCreateSession>);
});

describe("ScenarioPickerPage", () => {
  it("renders the scenario section with the start button disabled", () => {
    renderPage();

    expect(screen.getByRole("heading", { name: "Start a new session" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ordering at a Coffee Shop" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start session" })).toBeDisabled();
  });

  it("enables the start button once a scenario is picked", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "Ordering at a Coffee Shop" }));

    expect(screen.getByRole("button", { name: "Start session" })).toBeEnabled();
  });

  it("creates a session with only the scenario fields and navigates to it on success", async () => {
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
    const [input] = mutate.mock.calls[0]!;
    expect(input).not.toHaveProperty("level");
    expect(input).not.toHaveProperty("strictness");
    expect(navigateMock).toHaveBeenCalledWith("/session/s1");
  });
});
