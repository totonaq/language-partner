import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SCENARIOS } from "../config/scenarios";
import { ScenarioList } from "./ScenarioList";

describe("ScenarioList", () => {
  it("renders a button for every scenario", () => {
    render(<ScenarioList value={null} onChange={vi.fn()} />);

    for (const scenario of SCENARIOS) {
      expect(screen.getByRole("button", { name: scenario.title })).toBeInTheDocument();
    }
  });

  it("calls onChange with the scenario's id when clicked", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<ScenarioList value={null} onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: SCENARIOS[0]!.title }));

    expect(onChange).toHaveBeenCalledWith(SCENARIOS[0]!.id);
  });

  it("shows the goal and persona for the selected scenario", () => {
    const scenario = SCENARIOS[0]!;
    render(<ScenarioList value={scenario.id} onChange={vi.fn()} />);

    expect(screen.getByText(`Goal: ${scenario.goal}`)).toBeInTheDocument();
    expect(screen.getByText(`Persona: ${scenario.persona}`)).toBeInTheDocument();
  });
});
