import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { useSessionReport } from "@/entities/session";
import { SessionReportPage } from "./SessionReportPage";

vi.mock("@/entities/session", () => ({
  useSessionReport: vi.fn(),
}));

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/session/s1/report"]}>
      <Routes>
        <Route path="/session/:id/report" element={<SessionReportPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("SessionReportPage", () => {
  it("shows a loading state while the report is pending", () => {
    vi.mocked(useSessionReport).mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
    } as unknown as ReturnType<typeof useSessionReport>);

    renderPage();

    expect(screen.getByText("Loading report...")).toBeInTheDocument();
  });

  it("renders every section of a loaded report", () => {
    vi.mocked(useSessionReport).mockReturnValue({
      data: {
        id: "r1",
        sessionId: "s1",
        repeatedMistakes: [
          {
            mistake: "Article omission",
            example: "I want coffee",
            correction: "I want a coffee",
            occurrences: 2,
          },
        ],
        correctedPhrases: [{ said: "I want coffee", corrected: "I want a coffee" }],
        newVocabulary: [{ phrase: "to go", meaning: "for takeaway" }],
        focusForNextTime: "Practice using articles before countable nouns.",
        createdAt: new Date().toISOString(),
      },
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useSessionReport>);

    renderPage();

    expect(screen.getByRole("heading", { name: "Session report" })).toBeInTheDocument();
    expect(screen.getByText(/Article omission/)).toBeInTheDocument();
    expect(screen.getAllByText(/I want coffee/).length).toBeGreaterThan(0);
    expect(screen.getByText("to go")).toBeInTheDocument();
    expect(screen.getByText("Practice using articles before countable nouns.")).toBeInTheDocument();
  });

  it("shows an empty state when there are no repeated mistakes", () => {
    vi.mocked(useSessionReport).mockReturnValue({
      data: {
        id: "r1",
        sessionId: "s1",
        repeatedMistakes: [],
        correctedPhrases: [],
        newVocabulary: [],
        focusForNextTime: "Keep it up.",
        createdAt: new Date().toISOString(),
      },
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useSessionReport>);

    renderPage();

    expect(screen.getByText("No repeated mistakes — nice work.")).toBeInTheDocument();
  });
});
