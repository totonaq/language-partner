import type { StrictnessOption } from "../model/types";

// The spectrum from root CLAUDE.md, section 1: Silent (pure recast, no
// explicit mention) to Strict (active in-chat correction). A written
// report is always produced regardless of the mode chosen here.
export const STRICTNESS_MODES: StrictnessOption[] = [
  {
    value: "silent",
    label: "Silent",
    description: "Mistakes are folded into a natural rephrase — never called out directly.",
  },
  {
    value: "gentle",
    label: "Gentle",
    description: "A short note appears after a clear mistake, without breaking the flow.",
  },
  {
    value: "moderate",
    label: "Moderate",
    description: "Mistakes get a brief inline correction with a short explanation.",
  },
  {
    value: "strict",
    label: "Strict",
    description: "Every mistake is corrected and explained right in the chat.",
  },
];
