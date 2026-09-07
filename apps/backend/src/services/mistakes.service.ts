import { findReportsByUserId } from "../repositories/session-reports.repository.js";

export interface TrackedMistake {
  mistake: string;
  totalOccurrences: number;
  sessionsCount: number;
  lastExample: string;
  lastCorrection: string;
  lastSeenAt: Date;
}

interface TrackedMistakeAccumulator {
  mistake: string;
  totalOccurrences: number;
  sessionIds: Set<string>;
  lastExample: string;
  lastCorrection: string;
  lastSeenAt: Date;
}

// A mistake only earns a spot here once it has shown up in more than one
// session — a single session's slip-ups are already covered by that
// session's own report (see session-reports.service.ts); this tracker's
// whole point is surfacing what keeps recurring *across* sessions.
export async function getMistakeTracker(userId: string): Promise<TrackedMistake[]> {
  const reports = await findReportsByUserId(userId);

  const byMistake = new Map<string, TrackedMistakeAccumulator>();
  for (const report of reports) {
    for (const item of report.repeatedMistakes) {
      const existing = byMistake.get(item.mistake);
      if (existing) {
        existing.totalOccurrences += item.occurrences;
        existing.sessionIds.add(report.sessionId);
        existing.lastExample = item.example;
        existing.lastCorrection = item.correction;
        existing.lastSeenAt = report.createdAt;
      } else {
        byMistake.set(item.mistake, {
          mistake: item.mistake,
          totalOccurrences: item.occurrences,
          sessionIds: new Set([report.sessionId]),
          lastExample: item.example,
          lastCorrection: item.correction,
          lastSeenAt: report.createdAt,
        });
      }
    }
  }

  return [...byMistake.values()]
    .map(({ sessionIds, ...tracked }) => ({ ...tracked, sessionsCount: sessionIds.size }))
    .filter((tracked) => tracked.sessionsCount > 1)
    .sort((a, b) => b.sessionsCount - a.sessionsCount || b.totalOccurrences - a.totalOccurrences);
}
