import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost";

// Exported so a non-<button> element (e.g. a react-router Link styled as a
// CTA) can look like a button without nesting a real <button> inside an
// <a> — that nesting is invalid HTML and breaks keyboard/AT navigation.
export function buttonClassName(variant: ButtonVariant = "primary", className?: string) {
  return [styles.button, styles[variant], className].filter(Boolean).join(" ");
}
