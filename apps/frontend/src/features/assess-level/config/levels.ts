import type { CefrLevelOption } from "../model/types";

// Standard CEFR scale, used as-is to calibrate the AI partner's vocabulary
// and pace (see root CLAUDE.md, section 1).
export const CEFR_LEVELS: CefrLevelOption[] = [
  {
    value: "A1",
    label: "A1 — Beginner",
    description: "Can understand and use simple, everyday expressions.",
  },
  {
    value: "A2",
    label: "A2 — Elementary",
    description: "Can communicate in simple, routine situations.",
  },
  {
    value: "B1",
    label: "B1 — Intermediate",
    description: "Can deal with most situations while travelling or working.",
  },
  {
    value: "B2",
    label: "B2 — Upper Intermediate",
    description: "Can interact fluently with native speakers on familiar topics.",
  },
  {
    value: "C1",
    label: "C1 — Advanced",
    description: "Can use language flexibly for social, academic, and professional purposes.",
  },
  {
    value: "C2",
    label: "C2 — Mastery",
    description: "Can understand virtually everything and express nuance with ease.",
  },
];
