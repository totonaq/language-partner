import type { InputHTMLAttributes } from "react";
import styles from "./Field.module.css";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  containerClassName?: string;
}

export function Field({ label, containerClassName, className, ...props }: FieldProps) {
  const labelClasses = [styles.field, containerClassName].filter(Boolean).join(" ");
  const inputClasses = [styles.input, className].filter(Boolean).join(" ");

  return (
    <label className={labelClasses}>
      {label}
      <input className={inputClasses} {...props} />
    </label>
  );
}
