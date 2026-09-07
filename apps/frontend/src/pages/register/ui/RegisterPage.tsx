import { Link } from "react-router";
import { RegisterForm } from "@/features/auth-by-email";
import { Card } from "@/shared/ui";
import styles from "./RegisterPage.module.css";

export function RegisterPage() {
  return (
    <Card narrow>
      <h1>Register</h1>
      <RegisterForm />
      <p className={styles.footer}>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </Card>
  );
}
