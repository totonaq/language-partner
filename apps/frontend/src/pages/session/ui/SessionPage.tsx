import { useParams } from "react-router";
import { useSession } from "@/entities/session";
import { EndSessionButton } from "@/features/end-session";
import { SpeakReplyToggle, useSpeakReply } from "@/features/speak-reply";
import { ConversationPanel } from "@/widgets/conversation-panel";
import styles from "./SessionPage.module.css";

export function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const sessionId = id!;
  const { data, isPending, isError } = useSession(sessionId);
  const speakReply = useSpeakReply();

  if (isPending) {
    return <p>Loading session...</p>;
  }

  if (isError || !data) {
    return <p role="alert">Failed to load this session.</p>;
  }

  return (
    <div>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h1>{data.session.scenarioTitle}</h1>
          <p>{data.session.scenarioPersona}</p>
        </div>
        <div className={styles.headerActions}>
          {speakReply.isSupported && (
            <SpeakReplyToggle enabled={speakReply.enabled} onToggle={speakReply.toggle} />
          )}
          <EndSessionButton sessionId={sessionId} />
        </div>
      </div>
      <ConversationPanel
        sessionId={sessionId}
        initialMessages={data.messages}
        onAssistantReply={speakReply.speak}
      />
    </div>
  );
}
