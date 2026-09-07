import { useParams } from "react-router";
import { useSessionReport } from "@/entities/session";
import { Card } from "@/shared/ui";
import styles from "./SessionReportPage.module.css";

export function SessionReportPage() {
  const { id } = useParams<{ id: string }>();
  const sessionId = id!;
  const { data: report, isPending, isError } = useSessionReport(sessionId);

  if (isPending) {
    return <p>Loading report...</p>;
  }

  if (isError || !report) {
    return <p role="alert">Failed to load this report.</p>;
  }

  return (
    <div>
      <h1>Session report</h1>

      <Card className={styles.section}>
        <h2>Repeated mistakes</h2>
        {report.repeatedMistakes.length === 0 ? (
          <p>No repeated mistakes — nice work.</p>
        ) : (
          report.repeatedMistakes.map((item, index) => (
            <div key={index} className={styles.item}>
              <p>
                <strong>{item.mistake}</strong> <span className={styles.count}>×{item.occurrences}</span>
              </p>
              <p className={styles.correction}>
                <span className={styles.said}>&ldquo;{item.example}&rdquo;</span> →{" "}
                <span className={styles.corrected}>&ldquo;{item.correction}&rdquo;</span>
              </p>
            </div>
          ))
        )}
      </Card>

      <Card className={styles.section}>
        <h2>Corrected phrases</h2>
        {report.correctedPhrases.map((item, index) => (
          <p key={index} className={styles.item}>
            <span className={styles.said}>&ldquo;{item.said}&rdquo;</span> →{" "}
            <span className={styles.corrected}>&ldquo;{item.corrected}&rdquo;</span>
          </p>
        ))}
      </Card>

      <Card className={styles.section}>
        <h2>New vocabulary</h2>
        {report.newVocabulary.map((item, index) => (
          <p key={index} className={styles.item}>
            <strong>{item.phrase}</strong> — {item.meaning}
          </p>
        ))}
      </Card>

      <Card className={styles.section}>
        <h2>Focus for next time</h2>
        <p className={styles.focus}>{report.focusForNextTime}</p>
      </Card>
    </div>
  );
}
