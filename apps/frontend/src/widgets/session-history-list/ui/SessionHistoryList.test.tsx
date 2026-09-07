import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { useSessions } from "@/entities/session";
import { SessionHistoryList } from "./SessionHistoryList";

vi.mock("@/entities/session", () => ({
  useSessions: vi.fn(),
}));

function renderWidget() {
  return render(
    <MemoryRouter>
      <SessionHistoryList />
    </MemoryRouter>,
  );
}

const activeSession = {
  id: "s1",
  scenarioTitle: "Ordering at a Coffee Shop",
  level: "B1",
  strictness: "moderate",
  status: "active",
  createdAt: new Date("2026-01-01").toISOString(),
};

const completedSession = {
  ...activeSession,
  id: "s2",
  status: "completed",
};

describe("SessionHistoryList", () => {
  it("shows a loading state", () => {
    vi.mocked(useSessions).mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
    } as unknown as ReturnType<typeof useSessions>);

    renderWidget();

    expect(screen.getByText("Loading sessions...")).toBeInTheDocument();
  });

  it("shows an error state", () => {
    vi.mocked(useSessions).mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
    } as unknown as ReturnType<typeof useSessions>);

    renderWidget();

    expect(screen.getByRole("alert")).toHaveTextContent("Failed to load session history.");
  });

  it("shows an empty state", () => {
    vi.mocked(useSessions).mockReturnValue({
      data: [],
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useSessions>);

    renderWidget();

    expect(screen.getByText("No sessions yet — start one to see it here.")).toBeInTheDocument();
  });

  it("links an active session to continue it", () => {
    vi.mocked(useSessions).mockReturnValue({
      data: [activeSession],
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useSessions>);

    renderWidget();

    expect(screen.getByRole("link", { name: "Continue" })).toHaveAttribute("href", "/session/s1");
  });

  it("links a completed session to its report", () => {
    vi.mocked(useSessions).mockReturnValue({
      data: [completedSession],
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useSessions>);

    renderWidget();

    expect(screen.getByRole("link", { name: "View report" })).toHaveAttribute(
      "href",
      "/session/s2/report",
    );
  });
});
