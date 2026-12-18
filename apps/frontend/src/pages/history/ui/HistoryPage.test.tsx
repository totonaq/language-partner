import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HistoryPage } from "./HistoryPage";

vi.mock("./MistakeTracker", () => ({
  MistakeTracker: () => <div>mistake-tracker</div>,
}));

vi.mock("./SessionHistoryList", () => ({
  SessionHistoryList: () => <div>session-history-list</div>,
}));

describe("HistoryPage", () => {
  it("renders both the mistake tracker and the session history list", () => {
    render(<HistoryPage />);

    expect(screen.getByRole("heading", { name: "History" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Recurring mistakes" })).toBeInTheDocument();
    expect(screen.getByText("mistake-tracker")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Past sessions" })).toBeInTheDocument();
    expect(screen.getByText("session-history-list")).toBeInTheDocument();
  });
});
