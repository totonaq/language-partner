import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { SCENARIOS, findScenarioById } from "./scenarios.js";

describe("findScenarioById", () => {
  it("returns the catalog entry for a known id", () => {
    expect(findScenarioById("coffee-order")).toMatchObject({
      id: "coffee-order",
      persona: "A friendly, chatty barista.",
    });
  });

  it("returns undefined for an unknown id", () => {
    expect(findScenarioById("not-a-scenario")).toBeUndefined();
  });
});

describe("SCENARIOS", () => {
  it("has unique ids", () => {
    const ids = SCENARIOS.map((scenario) => scenario.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  // The frontend keeps a display-only copy of this list and sends just the
  // id. If the two drift apart, picking the drifted scenario fails with 400
  // at runtime — this catches it at test time instead. Read as text rather
  // than imported: the frontend file uses Vite's `@/` alias and isn't part
  // of this package's TS project.
  it("uses the same ids as the frontend's display catalog", () => {
    const frontendFile = fileURLToPath(
      new URL(
        "../../../frontend/src/features/pick-scenario/config/scenarios.ts",
        import.meta.url,
      ),
    );
    const frontendIds = [...readFileSync(frontendFile, "utf8").matchAll(/\bid: "([^"]+)"/g)].map(
      (match) => match[1],
    );

    expect(frontendIds.sort()).toEqual(SCENARIOS.map((scenario) => scenario.id).sort());
  });
});
