import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CEFR_LEVELS } from "../config/levels";
import { LevelSelect } from "./LevelSelect";

describe("LevelSelect", () => {
  it("renders a button for every CEFR level", () => {
    render(<LevelSelect value={null} onChange={vi.fn()} />);

    for (const option of CEFR_LEVELS) {
      expect(screen.getByRole("button", { name: option.label })).toBeInTheDocument();
    }
  });

  it("calls onChange with the level clicked", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const option = CEFR_LEVELS.find((level) => level.value === "B1")!;
    render(<LevelSelect value={null} onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: option.label }));

    expect(onChange).toHaveBeenCalledWith("B1");
  });

  it("shows the description for the selected level", () => {
    const option = CEFR_LEVELS.find((level) => level.value === "B1")!;
    render(<LevelSelect value="B1" onChange={vi.fn()} />);

    expect(screen.getByText(option.description)).toBeInTheDocument();
  });
});
