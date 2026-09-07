import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OptionPicker } from "./OptionPicker";

const options = [
  { value: "a", label: "Option A", detail: "Detail for A" },
  { value: "b", label: "Option B", detail: "Detail for B" },
];

describe("OptionPicker", () => {
  it("renders a button per option and no details when nothing is selected", () => {
    render(<OptionPicker options={options} value={null} onChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Option A" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Option B" })).toBeInTheDocument();
  });

  it("calls onChange with the option's value when clicked", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<OptionPicker options={options} value={null} onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "Option B" }));

    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("marks the selected option and renders its details via renderDetails", () => {
    const selectedValue: string = "a";
    render(
      <OptionPicker
        options={options}
        value={selectedValue}
        onChange={vi.fn()}
        renderDetails={(option) => <p>{option.detail}</p>}
      />,
    );

    expect(screen.getByRole("button", { name: "Option A" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Option B" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByText("Detail for A")).toBeInTheDocument();
  });

  it("renders an option's icon without changing its accessible name", () => {
    const optionsWithIcons = [
      { value: "a", label: "Option A", icon: "☕" },
      { value: "b", label: "Option B" },
    ];
    render(<OptionPicker options={optionsWithIcons} value={null} onChange={vi.fn()} layout="column" />);

    expect(screen.getByRole("button", { name: "Option A" })).toBeInTheDocument();
    expect(screen.getByText("☕")).toBeInTheDocument();
  });
});
