import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSession } from "@/entities/session";
import { ConversationPanel } from "@/widgets/conversation-panel";
import { SessionPage } from "./SessionPage";

vi.mock("@/entities/session", () => ({
  useSession: vi.fn(),
  useEndSession: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
}));

vi.mock("@/widgets/conversation-panel", () => ({
  ConversationPanel: vi.fn(() => <div>conversation-panel</div>),
}));

function renderSessionPage() {
  return render(
    <MemoryRouter initialEntries={["/session/s1"]}>
      <Routes>
        <Route path="/session/:id" element={<SessionPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

const sessionData = {
  session: {
    id: "s1",
    scenarioId: "coffee-order",
    scenarioTitle: "Ordering at a Coffee Shop",
    scenarioTopic: "Ordering food and drinks",
    scenarioGoal: "Practice ordering.",
    scenarioPersona: "A friendly, chatty barista.",
    level: "B1",
    strictness: "moderate",
    status: "active",
    createdAt: new Date().toISOString(),
  },
  messages: [{ id: "m1", role: "user", content: "Hi", createdAt: new Date().toISOString() }],
};

beforeEach(() => {
  vi.mocked(ConversationPanel).mockClear();
  vi.mocked(useSession).mockReturnValue({
    data: sessionData,
    isPending: false,
    isError: false,
  } as unknown as ReturnType<typeof useSession>);
});

describe("SessionPage", () => {
  it("shows a loading state while the session is pending", () => {
    vi.mocked(useSession).mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
    } as unknown as ReturnType<typeof useSession>);

    renderSessionPage();

    expect(screen.getByText("Loading session...")).toBeInTheDocument();
  });

  it("shows an error state when the session fails to load", () => {
    vi.mocked(useSession).mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
    } as unknown as ReturnType<typeof useSession>);

    renderSessionPage();

    expect(screen.getByRole("alert")).toHaveTextContent("Failed to load this session.");
  });

  it("shows the scenario title and persona", () => {
    renderSessionPage();

    expect(screen.getByRole("heading", { name: "Ordering at a Coffee Shop" })).toBeInTheDocument();
    expect(screen.getByText("A friendly, chatty barista.")).toBeInTheDocument();
  });

  it("hands the session id and seeded messages to the conversation panel", () => {
    renderSessionPage();

    expect(ConversationPanel).toHaveBeenCalledWith(
      expect.objectContaining({ sessionId: "s1", initialMessages: sessionData.messages }),
      undefined,
    );
  });

  it("wires an onAssistantReply callback into the conversation panel", () => {
    renderSessionPage();

    expect(ConversationPanel).toHaveBeenCalledWith(
      expect.objectContaining({ onAssistantReply: expect.any(Function) }),
      undefined,
    );
  });
});
