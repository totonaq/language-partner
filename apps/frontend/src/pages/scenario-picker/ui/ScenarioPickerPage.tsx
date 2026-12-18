import { useState } from "react";
import { useNavigate } from "react-router";
import { ScenarioList } from "@/features/pick-scenario";
import { useCreateSession } from "@/entities/session";
import { Button } from "@/shared/ui";
import styles from "./ScenarioPickerPage.module.css";

export function ScenarioPickerPage() {
  const [scenarioId, setScenarioId] = useState<string | null>(null);

  const navigate = useNavigate();
  const createSession = useCreateSession();

  function handleStart() {
    if (scenarioId === null) {
      return;
    }

    createSession.mutate(
      { scenarioId },
      {
        onSuccess: (session) => navigate(`/session/${session.id}`),
      },
    );
  }

  return (
    <div>
      <h1>Start a new session</h1>
      <section className={styles.section}>
        <h2>Scenario</h2>
        <ScenarioList value={scenarioId} onChange={setScenarioId} />
      </section>
      <div className={styles.actions}>
        <Button disabled={scenarioId === null || createSession.isPending} onClick={handleStart}>
          {createSession.isPending ? "Starting..." : "Start session"}
        </Button>
        {createSession.isError && <p role="alert">{createSession.error.message}</p>}
      </div>
    </div>
  );
}
