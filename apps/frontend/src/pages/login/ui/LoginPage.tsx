import { Link } from "react-router";
import { LoginForm } from "@/features/auth-by-email";
import { Card } from "@/shared/ui";
import styles from "./LoginPage.module.css";

export function LoginPage() {
  return (
    <Card narrow>
      <h1>Log in</h1>
      <LoginForm />
      <p className={styles.footer}>
        No account? <Link to="/register">Register</Link>
      </p>
    </Card>
  );
}
