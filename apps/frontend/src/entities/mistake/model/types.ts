export interface TrackedMistake {
  mistake: string;
  totalOccurrences: number;
  sessionsCount: number;
  lastExample: string;
  lastCorrection: string;
  lastSeenAt: string;
}
