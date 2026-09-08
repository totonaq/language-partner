import { Link } from "react-router";
import { useSessions } from "@/entities/session";
import { Card } from "@/shared/ui";
import styles from "./SessionHistoryList.module.css";

export function SessionHistoryList() {
  const { data: sessions, isPending, isError } = useSessions();

  if (isPending) {
    return <p>Loading sessions...</p>;
  }

  if (isError) {
    return <p role="alert">Failed to load session history.</p>;
  }

  if (sessions.length === 0) {
    return <p>No sessions yet — start one to see it here.</p>;
  }

  return (
    <div className={styles.list}>
      {sessions.map((session) => (
        <Card key={session.id} className={styles.item}>
          <div>
            <h3>{session.scenarioTitle}</h3>
            <p className={styles.meta}>
              {session.level} · {session.strictness} ·{" "}
              {new Date(session.createdAt).toLocaleDateString()}
            </p>
          </div>
          <Link
            to={session.status === "completed" ? `/session/${session.id}/report` : `/session/${session.id}`}
          >
            {session.status === "completed" ? "View report" : "Continue"}
          </Link>
        </Card>
      ))}
    </div>
  );
}
