import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSendMessage } from "@/features/send-message";
import { ConversationPanel } from "./ConversationPanel";

vi.mock("@/features/send-message", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/features/send-message")>();
  return { ...actual, useSendMessage: vi.fn() };
});

const baseMessages = [
  { id: "m1", role: "user" as const, content: "Hi", createdAt: new Date().toISOString() },
];

beforeEach(() => {
  vi.mocked(useSendMessage).mockReturnValue({
    streamingText: "",
    isSending: false,
    error: null,
    sendMessage: vi.fn(),
  });
});

describe("ConversationPanel", () => {
  it("seeds the initial messages", () => {
    render(<ConversationPanel sessionId="s1" initialMessages={baseMessages} />);

    expect(screen.getByText("Hi")).toBeInTheDocument();
  });

  it("shows the live streaming text while a reply is in flight", () => {
    vi.mocked(useSendMessage).mockReturnValue({
      streamingText: "Hi the",
      isSending: true,
      error: null,
      sendMessage: vi.fn(),
    });

    render(<ConversationPanel sessionId="s1" initialMessages={[]} />);

    expect(screen.getByText("Hi the")).toBeInTheDocument();
  });

  it("shows the error surfaced by useSendMessage", () => {
    vi.mocked(useSendMessage).mockReturnValue({
      streamingText: "",
      isSending: false,
      error: "boom",
      sendMessage: vi.fn(),
    });

    render(<ConversationPanel sessionId="s1" initialMessages={[]} />);

    expect(screen.getByRole("alert")).toHaveTextContent("boom");
  });

  it("sends a message, appends the reply, and notifies onAssistantReply", async () => {
    const sendMessage = vi.fn().mockResolvedValue("Hi there!");
    vi.mocked(useSendMessage).mockReturnValue({
      streamingText: "",
      isSending: false,
      error: null,
      sendMessage,
    });
    const onAssistantReply = vi.fn();
    const user = userEvent.setup();

    render(
      <ConversationPanel sessionId="s1" initialMessages={[]} onAssistantReply={onAssistantReply} />,
    );

    await user.type(screen.getByLabelText("Message"), "One latte please");
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(sendMessage).toHaveBeenCalledWith("s1", "One latte please");
    expect(await screen.findByText("Hi there!")).toBeInTheDocument();
    expect(onAssistantReply).toHaveBeenCalledWith("Hi there!");
  });

  it("leaves the failed message visible and surfaces the error without an assistant reply", async () => {
    const sendMessage = vi.fn().mockRejectedValue(new Error("boom"));
    vi.mocked(useSendMessage).mockReturnValue({
      streamingText: "",
      isSending: false,
      error: "boom",
      sendMessage,
    });
    const onAssistantReply = vi.fn();
    const user = userEvent.setup();

    render(
      <ConversationPanel sessionId="s1" initialMessages={[]} onAssistantReply={onAssistantReply} />,
    );

    await user.type(screen.getByLabelText("Message"), "Hello");
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(await screen.findByText("Hello")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("boom");
    expect(onAssistantReply).not.toHaveBeenCalled();
  });
});
