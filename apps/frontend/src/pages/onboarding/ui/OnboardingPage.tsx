import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useCurrentUser, type CefrLevel, type StrictnessMode } from "@/entities/user";
import { useCreateSession } from "@/entities/session";
import { useUpdatePreferences } from "@/features/update-preferences";
import { LevelSelect } from "@/features/assess-level";
import { StrictnessToggle } from "@/features/toggle-strictness";
import { ScenarioList, SCENARIOS } from "@/features/pick-scenario";
import { Button } from "@/shared/ui";
import styles from "./OnboardingPage.module.css";

type Step = 0 | 1;

export function OnboardingPage() {
  const { data: user, isPending } = useCurrentUser();
  const updatePreferences = useUpdatePreferences();
  const createSession = useCreateSession();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step | null>(null);
  const [scenarioId, setScenarioId] = useState<string | null>(null);

  // Computed once, from whichever field is still unset — resumes a wizard a
  // user abandoned partway (e.g. picked a level, closed the tab) instead of
  // restarting from scratch. Guarded so this never re-fires after the
  // wizard's own mutations refetch currentUser and move the step forward.
  useEffect(() => {
    if (step === null && user) {
      setStep(user.level === null ? 0 : 1);
    }
  }, [step, user]);

  function handlePickLevel(level: CefrLevel) {
    updatePreferences.mutate({ level }, { onSuccess: () => setStep(1) });
  }

  function handlePickStrictness(strictness: StrictnessMode) {
    // No step transition needed here — this handler only fires while
    // already on step 1, and the mutation invalidating currentUser is what
    // flips the rendered view from StrictnessToggle to ScenarioList below.
    updatePreferences.mutate({ strictness });
  }

  function handleStartSession() {
    const scenario = SCENARIOS.find((candidate) => candidate.id === scenarioId);
    if (!scenario) {
      return;
    }

    createSession.mutate(
      {
        scenarioId: scenario.id,
        scenarioTitle: scenario.title,
        scenarioTopic: scenario.topic,
        scenarioGoal: scenario.goal,
        scenarioPersona: scenario.persona,
      },
      { onSuccess: (session) => navigate(`/session/${session.id}`) },
    );
  }

  if (isPending || step === null) {
    return <p>Loading...</p>;
  }

  if (step === 0) {
    return (
      <div>
        <h1>What's your level?</h1>
        <p className={styles.subtitle}>
          This calibrates your AI partner's vocabulary and pace — you can change it later in your
          profile.
        </p>
        <LevelSelect value={user?.level ?? null} onChange={handlePickLevel} />
        {updatePreferences.isError && <p role="alert">{updatePreferences.error.message}</p>}
      </div>
    );
  }

  return (
    <div>
      {user?.strictness === null ? (
        <>
          <h1>How should we handle mistakes?</h1>
          <p className={styles.subtitle}>
            This is how your AI partner corrects you during the conversation — you can change it
            later in your profile.
          </p>
          <StrictnessToggle value={user?.strictness ?? null} onChange={handlePickStrictness} />
          {updatePreferences.isError && <p role="alert">{updatePreferences.error.message}</p>}
        </>
      ) : (
        <>
          <h1>Pick a scenario</h1>
          <ScenarioList value={scenarioId} onChange={setScenarioId} />
          <div className={styles.actions}>
            <Button disabled={scenarioId === null || createSession.isPending} onClick={handleStartSession}>
              {createSession.isPending ? "Starting..." : "Start session"}
            </Button>
            {createSession.isError && <p role="alert">{createSession.error.message}</p>}
          </div>
        </>
      )}
    </div>
  );
}
