import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useEndSession } from "@/entities/session";
import { EndSessionButton } from "./EndSessionButton";

vi.mock("@/entities/session", () => ({
  useEndSession: vi.fn(),
}));

const navigateMock = vi.fn();
vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return { ...actual, useNavigate: () => navigateMock };
});

beforeEach(() => {
  navigateMock.mockReset();
});

describe("EndSessionButton", () => {
  it("ends the session and navigates to its report on success", async () => {
    const mutate = vi.fn((_sessionId, options: { onSuccess: () => void }) => {
      options.onSuccess();
    });
    vi.mocked(useEndSession).mockReturnValue({
      mutate,
      isPending: false,
    } as unknown as ReturnType<typeof useEndSession>);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <EndSessionButton sessionId="s1" />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: "End session" }));

    expect(mutate).toHaveBeenCalledWith(
      "s1",
      expect.objectContaining({
        onSuccess: expect.any(Function),
      }),
    );
    expect(navigateMock).toHaveBeenCalledWith("/session/s1/report");
  });

  it("shows a pending state while the report is being generated", () => {
    vi.mocked(useEndSession).mockReturnValue({
      mutate: vi.fn(),
      isPending: true,
    } as unknown as ReturnType<typeof useEndSession>);
    render(
      <MemoryRouter>
        <EndSessionButton sessionId="s1" />
      </MemoryRouter>,
    );

    expect(screen.getByRole("button", { name: "Generating report..." })).toBeDisabled();
  });
});
