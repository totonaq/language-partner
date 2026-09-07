import type { CefrLevel, StrictnessMode } from "@/shared/config";

export type { CefrLevel, StrictnessMode };

export interface User {
  id: string;
  email: string;
  level: CefrLevel | null;
  strictness: StrictnessMode | null;
}
