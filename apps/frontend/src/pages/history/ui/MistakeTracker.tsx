import { useMistakes } from "@/entities/mistake";
import { Card } from "@/shared/ui";
import styles from "./MistakeTracker.module.css";

export function MistakeTracker() {
  const { data: mistakes, isPending, isError } = useMistakes();

  if (isPending) {
    return <p>Loading mistake tracker...</p>;
  }

  if (isError) {
    return <p role="alert">Failed to load your mistake tracker.</p>;
  }

  if (mistakes.length === 0) {
    return <p>No recurring mistakes yet — keep practicing and patterns will show up here.</p>;
  }

  return (
    <div className={styles.list}>
      {mistakes.map((item) => (
        <Card key={item.mistake} className={styles.item}>
          <p>
            <strong>{item.mistake}</strong>{" "}
            <span className={styles.count}>
              ×{item.totalOccurrences} across {item.sessionsCount} sessions
            </span>
          </p>
          <p className={styles.correction}>
            <span className={styles.said}>&ldquo;{item.lastExample}&rdquo;</span> →{" "}
            <span className={styles.corrected}>&ldquo;{item.lastCorrection}&rdquo;</span>
          </p>
        </Card>
      ))}
    </div>
  );
}
