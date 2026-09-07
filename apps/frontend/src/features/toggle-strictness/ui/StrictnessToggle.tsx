import { OptionPicker } from "@/shared/ui";
import { STRICTNESS_MODES } from "../config/strictnessModes";
import type { StrictnessOption } from "../model/types";

interface StrictnessToggleProps {
  value: StrictnessOption["value"] | null;
  onChange: (value: StrictnessOption["value"]) => void;
}

export function StrictnessToggle({ value, onChange }: StrictnessToggleProps) {
  return (
    <OptionPicker
      options={STRICTNESS_MODES}
      value={value}
      onChange={onChange}
      renderDetails={(option) => <p>{option.description}</p>}
    />
  );
}
