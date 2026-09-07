import { Link } from "react-router";
import { useAuthTokenStore } from "@/shared/api";
import { Button } from "@/shared/ui";
import { useCurrentUser } from "@/entities/user";
import { useLogout } from "@/features/auth-by-email";
import styles from "./AppSidebar.module.css";

export function AppSidebar() {
  const accessToken = useAuthTokenStore((state) => state.accessToken);
  const { data: user } = useCurrentUser();
  const logout = useLogout();

  return (
    <aside className={styles.sidebar}>
      <Link to="/" className={styles.logo}>
        <span aria-hidden="true">🗣️</span>
        Language Partner
      </Link>
      <nav className={styles.nav}>
        {accessToken ? (
          <>
            <Link to="/scenarios">
              <span aria-hidden="true">💬</span>
              Start a session
            </Link>
            <Link to="/history">
              <span aria-hidden="true">🕒</span>
              History
            </Link>
            <Link to="/profile">
              <span aria-hidden="true">👤</span>
              Profile
            </Link>
          </>
        ) : (
          <>
            <Link to="/login">
              <span aria-hidden="true">🔑</span>
              Log in
            </Link>
            <Link to="/register">
              <span aria-hidden="true">✍️</span>
              Register
            </Link>
          </>
        )}
      </nav>
      {accessToken && (
        <div className={styles.account}>
          {user && <span className={styles.email}>{user.email}</span>}
          <Button variant="secondary" onClick={() => logout.mutate()} disabled={logout.isPending}>
            Log out
          </Button>
        </div>
      )}
    </aside>
  );
}
