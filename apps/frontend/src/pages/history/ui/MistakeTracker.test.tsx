import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useMistakes } from "@/entities/mistake";
import { MistakeTracker } from "./MistakeTracker";

vi.mock("@/entities/mistake", () => ({
  useMistakes: vi.fn(),
}));

const trackedMistake = {
  mistake: "Article omission",
  totalOccurrences: 5,
  sessionsCount: 2,
  lastExample: "I need pen",
  lastCorrection: "I need a pen",
  lastSeenAt: new Date("2026-01-08").toISOString(),
};

describe("MistakeTracker", () => {
  it("shows a loading state", () => {
    vi.mocked(useMistakes).mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
    } as unknown as ReturnType<typeof useMistakes>);

    render(<MistakeTracker />);

    expect(screen.getByText("Loading mistake tracker...")).toBeInTheDocument();
  });

  it("shows an error state", () => {
    vi.mocked(useMistakes).mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
    } as unknown as ReturnType<typeof useMistakes>);

    render(<MistakeTracker />);

    expect(screen.getByRole("alert")).toHaveTextContent("Failed to load your mistake tracker.");
  });

  it("shows an empty state", () => {
    vi.mocked(useMistakes).mockReturnValue({
      data: [],
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useMistakes>);

    render(<MistakeTracker />);

    expect(
      screen.getByText("No recurring mistakes yet — keep practicing and patterns will show up here."),
    ).toBeInTheDocument();
  });

  it("shows a tracked mistake with its occurrence and session counts", () => {
    vi.mocked(useMistakes).mockReturnValue({
      data: [trackedMistake],
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useMistakes>);

    render(<MistakeTracker />);

    expect(screen.getByText("Article omission")).toBeInTheDocument();
    expect(screen.getByText("×5 across 2 sessions")).toBeInTheDocument();
    expect(screen.getByText(/I need pen/)).toBeInTheDocument();
    expect(screen.getByText(/I need a pen/)).toBeInTheDocument();
  });
});
