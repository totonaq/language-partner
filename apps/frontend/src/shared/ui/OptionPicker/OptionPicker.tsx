import type { ReactNode } from "react";
import styles from "./OptionPicker.module.css";

interface OptionPickerOption<T extends string> {
  value: T;
  label: string;
  icon?: string;
}

interface OptionPickerProps<T extends string, O extends OptionPickerOption<T>> {
  options: O[];
  value: T | null;
  onChange: (value: T) => void;
  renderDetails?: (option: O) => ReactNode;
  className?: string;
  layout?: "row" | "column";
}

export function OptionPicker<T extends string, O extends OptionPickerOption<T>>({
  options,
  value,
  onChange,
  renderDetails,
  className,
  layout = "row",
}: OptionPickerProps<T, O>) {
  const selected = options.find((option) => option.value === value);

  return (
    <div className={className}>
      <ul className={layout === "column" ? `${styles.list} ${styles.listColumn}` : styles.list}>
        {options.map((option) => (
          <li key={option.value}>
            <button
              type="button"
              aria-pressed={option.value === value}
              className={`${styles.option} ${option.value === value ? styles.optionSelected : ""}`}
              onClick={() => onChange(option.value)}
            >
              {option.icon && (
                <span className={styles.optionIcon} aria-hidden="true">
                  {option.icon}
                </span>
              )}
              {option.label}
            </button>
          </li>
        ))}
      </ul>
      {selected && renderDetails && <div className={styles.details}>{renderDetails(selected)}</div>}
    </div>
  );
}
