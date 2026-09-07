import { useNavigate } from "react-router";
import { useEndSession } from "@/entities/session";
import { Button } from "@/shared/ui";

interface EndSessionButtonProps {
  sessionId: string;
}

export function EndSessionButton({ sessionId }: EndSessionButtonProps) {
  const navigate = useNavigate();
  const endSession = useEndSession();

  function handleClick() {
    endSession.mutate(sessionId, {
      onSuccess: () => navigate(`/session/${sessionId}/report`),
    });
  }

  return (
    <Button variant="secondary" onClick={handleClick} disabled={endSession.isPending}>
      {endSession.isPending ? "Generating report..." : "End session"}
    </Button>
  );
}
