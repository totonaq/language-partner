import { MistakeTracker } from "@/widgets/mistake-tracker";
import { SessionHistoryList } from "@/widgets/session-history-list";
import styles from "./HistoryPage.module.css";

export function HistoryPage() {
  return (
    <div>
      <h1>History</h1>
      <section className={styles.section}>
        <h2>Recurring mistakes</h2>
        <MistakeTracker />
      </section>
      <section className={styles.section}>
        <h2>Past sessions</h2>
        <SessionHistoryList />
      </section>
    </div>
  );
}
