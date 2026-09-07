import { OptionPicker } from "@/shared/ui";
import { SCENARIOS } from "../config/scenarios";

const options = SCENARIOS.map((scenario) => ({
  value: scenario.id,
  label: scenario.title,
  icon: scenario.icon,
  scenario,
}));

interface ScenarioListProps {
  value: string | null;
  onChange: (value: string) => void;
}

export function ScenarioList({ value, onChange }: ScenarioListProps) {
  return (
    <OptionPicker
      options={options}
      value={value}
      onChange={onChange}
      layout="column"
      renderDetails={(option) => (
        <>
          <h3>{option.scenario.title}</h3>
          <p>Goal: {option.scenario.goal}</p>
          <p>Persona: {option.scenario.persona}</p>
        </>
      )}
    />
  );
}
