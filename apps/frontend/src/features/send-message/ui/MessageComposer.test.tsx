import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MessageComposer } from "./MessageComposer";

describe("MessageComposer", () => {
  it("calls onChange as the user types", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<MessageComposer value="" onChange={onChange} onSubmit={vi.fn()} />);

    await user.type(screen.getByLabelText("Message"), "Hi");

    expect(onChange).toHaveBeenCalled();
  });

  it("submits the trimmed value", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<MessageComposer value="  Hello  " onChange={vi.fn()} onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(onSubmit).toHaveBeenCalledWith("Hello");
  });

  it("does not submit an empty or whitespace-only value", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<MessageComposer value="   " onChange={vi.fn()} onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("disables the submit button while sending", () => {
    render(<MessageComposer value="Hi" onChange={vi.fn()} onSubmit={vi.fn()} disabled />);

    expect(screen.getByRole("button", { name: "Sending..." })).toBeDisabled();
  });

  it("renders extra controls passed as children", () => {
    render(
      <MessageComposer value="" onChange={vi.fn()} onSubmit={vi.fn()}>
        <button>🎤</button>
      </MessageComposer>,
    );

    expect(screen.getByRole("button", { name: "🎤" })).toBeInTheDocument();
  });
});
