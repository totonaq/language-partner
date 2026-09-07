import { OptionPicker } from "@/shared/ui";
import { CEFR_LEVELS } from "../config/levels";
import type { CefrLevelOption } from "../model/types";

interface LevelSelectProps {
  value: CefrLevelOption["value"] | null;
  onChange: (value: CefrLevelOption["value"]) => void;
}

export function LevelSelect({ value, onChange }: LevelSelectProps) {
  return (
    <OptionPicker
      options={CEFR_LEVELS}
      value={value}
      onChange={onChange}
      renderDetails={(option) => <p>{option.description}</p>}
    />
  );
}
