import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HistoryPage } from "./HistoryPage";

vi.mock("@/widgets/mistake-tracker", () => ({
  MistakeTracker: () => <div>mistake-tracker-widget</div>,
}));

vi.mock("@/widgets/session-history-list", () => ({
  SessionHistoryList: () => <div>session-history-list-widget</div>,
}));

describe("HistoryPage", () => {
  it("renders both the mistake tracker and the session history list", () => {
    render(<HistoryPage />);

    expect(screen.getByRole("heading", { name: "History" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Recurring mistakes" })).toBeInTheDocument();
    expect(screen.getByText("mistake-tracker-widget")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Past sessions" })).toBeInTheDocument();
    expect(screen.getByText("session-history-list-widget")).toBeInTheDocument();
  });
});
