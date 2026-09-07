import { Link } from "react-router";
import { useAuthTokenStore } from "@/shared/api";
import { buttonClassName } from "@/shared/ui";
import styles from "./HomePage.module.css";

export function HomePage() {
  const accessToken = useAuthTokenStore((state) => state.accessToken);

  return (
    <div className={styles.hero}>
      <h1>Practice speaking, not drilling flashcards</h1>
      <p className={styles.subtitle}>
        Language Partner is an AI conversation partner: pick a scenario, talk it out loud or in
        text, and get a clear report on what to work on next.
      </p>
      <Link to={accessToken ? "/scenarios" : "/register"} className={buttonClassName()}>
        {accessToken ? "Start a session" : "Get started"}
      </Link>
    </div>
  );
}
