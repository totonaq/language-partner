import { useEffect, useState } from "react";
import { useCurrentUser } from "@/entities/user";
import { useUpdatePreferences } from "@/features/update-preferences";
import { LevelSelect, type CefrLevelOption } from "@/features/assess-level";
import { StrictnessToggle, type StrictnessOption } from "@/features/toggle-strictness";
import { Button } from "@/shared/ui";
import styles from "./ProfilePage.module.css";

export function ProfilePage() {
  const { data: user, isPending, isError } = useCurrentUser();
  const updatePreferences = useUpdatePreferences();
  const [level, setLevel] = useState<CefrLevelOption["value"] | null>(null);
  const [strictness, setStrictness] = useState<StrictnessOption["value"] | null>(null);

  useEffect(() => {
    if (user) {
      setLevel(user.level);
      setStrictness(user.strictness);
    }
  }, [user]);

  function handleSave() {
    if (level === null || strictness === null) {
      return;
    }
    updatePreferences.mutate({ level, strictness });
  }

  if (isPending) {
    return <p>Loading...</p>;
  }

  if (isError || !user) {
    return <p role="alert">Failed to load profile.</p>;
  }

  return (
    <div>
      <h1>Profile</h1>
      <p className={styles.value}>Email: {user.email}</p>

      <section className={styles.section}>
        <h2>Level</h2>
        <LevelSelect value={level} onChange={setLevel} />
      </section>
      <section className={styles.section}>
        <h2>Correction strictness</h2>
        <StrictnessToggle value={strictness} onChange={setStrictness} />
      </section>

      <div className={styles.actions}>
        <Button
          onClick={handleSave}
          disabled={level === null || strictness === null || updatePreferences.isPending}
        >
          {updatePreferences.isPending ? "Saving..." : "Save"}
        </Button>
        {updatePreferences.isError && <p role="alert">{updatePreferences.error.message}</p>}
        {updatePreferences.isSuccess && <p>Saved.</p>}
      </div>
    </div>
  );
}
