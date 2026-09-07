import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { STRICTNESS_MODES } from "../config/strictnessModes";
import { StrictnessToggle } from "./StrictnessToggle";

describe("StrictnessToggle", () => {
  it("renders a button for every strictness mode", () => {
    render(<StrictnessToggle value={null} onChange={vi.fn()} />);

    for (const option of STRICTNESS_MODES) {
      expect(screen.getByRole("button", { name: option.label })).toBeInTheDocument();
    }
  });

  it("calls onChange with the mode clicked", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const option = STRICTNESS_MODES.find((mode) => mode.value === "strict")!;
    render(<StrictnessToggle value={null} onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: option.label }));

    expect(onChange).toHaveBeenCalledWith("strict");
  });

  it("shows the description for the selected mode", () => {
    const option = STRICTNESS_MODES.find((mode) => mode.value === "strict")!;
    render(<StrictnessToggle value="strict" onChange={vi.fn()} />);

    expect(screen.getByText(option.description)).toBeInTheDocument();
  });
});
