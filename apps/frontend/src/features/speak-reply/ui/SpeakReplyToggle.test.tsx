import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SpeakReplyToggle } from "./SpeakReplyToggle";

describe("SpeakReplyToggle", () => {
  it("shows the off state and label", () => {
    render(<SpeakReplyToggle enabled={false} onToggle={vi.fn()} />);

    const button = screen.getByRole("button", { name: "🔇 Voice off" });
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("shows the on state and label", () => {
    render(<SpeakReplyToggle enabled={true} onToggle={vi.fn()} />);

    expect(screen.getByRole("button", { name: "🔊 Voice on" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("calls onToggle when clicked", async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(<SpeakReplyToggle enabled={false} onToggle={onToggle} />);

    await user.click(screen.getByRole("button"));

    expect(onToggle).toHaveBeenCalled();
  });
});
