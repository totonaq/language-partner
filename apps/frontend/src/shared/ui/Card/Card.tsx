import type { HTMLAttributes } from "react";
import styles from "./Card.module.css";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  narrow?: boolean;
}

export function Card({ narrow, className, ...props }: CardProps) {
  const classes = [styles.card, narrow && styles.narrow, className].filter(Boolean).join(" ");
  return <div className={classes} {...props} />;
}
