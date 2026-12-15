/**
 * Title: Which levels use a community copy (TypeScript half) -- plan 107, lane M1
 *
 * Purpose: The Pull Models list tags a community copy and dims it when the licence setting would pass it over. That is
 * only right if the screen's idea of "would this level use it" is the back end's. tests/contracts/community-copy-levels.json
 * holds the two family lists the back end reads and one list of names with the answer at each level; this half checks
 * the screen's copy of the lists (communityCopy.ts) and its rule against it. The back end's half is
 * tests/test_community_copy_levels_contract.py.
 *
 * Used for: communityCopyKind, communityCopyPassedOver.
 *
 * Does not: draw anything (PullModelsModal.communityCopy.test.tsx shows the tag, the dimming and the words).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { repoRoot } from "../../../test-harness/repoPaths";
import type { ModelPolicyTierId } from "../modelPolicy";
import { communityCopyKind, communityCopyPassedOver, licenceLevelUsesName } from "./communityCopy";

const contract = JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "community-copy-levels.json"), "utf-8")) as {
  foss_families: string[];
  open_weight_families: string[];
  cases: { name: string; copy: boolean; passes: [boolean, boolean, boolean] }[];
};
const source = readFileSync(resolve(repoRoot(), "src", "features", "models", "pull-box", "communityCopy.ts"), "utf-8");
const LEVELS: ModelPolicyTierId[] = ["open_source_only", "open_weight", "non_foss"];

/** The quoted names of `const NAME = [ ... ] as const;` in the screen's own file. */
function listIn(constName: string): string[] {
  const found = new RegExp(`const ${constName} = \\[([\\s\\S]*?)\\] as const;`).exec(source);
  expect(found, `${constName} is no longer a list in communityCopy.ts`).not.toBeNull();
  return [...found![1]!.matchAll(/"([^"]+)"/g)].map((m) => m[1]!);
}

describe("the screen's community-copy rule is the back end's", () => {
  it("keeps the back end's two family lists", () => {
    expect(listIn("FOSS_FAMILIES")).toEqual(contract.foss_families);
    expect(listIn("OPEN_WEIGHT_FAMILIES")).toEqual(contract.open_weight_families);
  });

  it("says a name is a community copy exactly when the contract says so", () => {
    for (const c of contract.cases) {
      expect(communityCopyKind(c.name) !== null, c.name).toBe(c.copy);
    }
  });

  it("passes a copy over at exactly the levels the back end does not use it", () => {
    for (const c of contract.cases.filter((x) => x.copy)) {
      const kind = communityCopyKind(c.name)!;
      LEVELS.forEach((level, i) => {
        expect(!communityCopyPassedOver(kind, level), `${c.name} at ${level}`).toBe(c.passes[i]);
      });
    }
  });

  it("says which levels use any name, copy or not, as the back end does", () => {
    for (const c of contract.cases) expect(LEVELS.map((level) => licenceLevelUsesName(c.name, level)), c.name).toEqual(c.passes);
  });
});
