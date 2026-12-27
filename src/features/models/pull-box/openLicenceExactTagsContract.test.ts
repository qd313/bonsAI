/**
 * Title: The names classed open source by their whole tag (TypeScript half) -- plan 118, package 34
 *
 * Purpose: A few models are open source although their family is not on the open-source list (mistral:7b, two DeepSeek
 * sizes, moondream). The screen and the back end each keep their own list of those names.
 * tests/contracts/community-copy-levels.json holds the one list both must equal; this half checks the screen's copy in
 * communityCopy.ts. The back end's half is tests/test_open_licence_exact_tags_contract.py.
 *
 * Used for: OPEN_LICENCE_EXACT_TAGS, through licenceLevelUsesName.
 *
 * Does not: check the answer at each licence level (communityCopyLevelsContract.test.ts does, for every case in the
 * same file).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { repoRoot } from "../../../test-harness/repoPaths";

const contract = JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "community-copy-levels.json"), "utf-8")) as {
  open_licence_exact_tags: string[];
};
const source = readFileSync(resolve(repoRoot(), "src", "features", "models", "pull-box", "communityCopy.ts"), "utf-8");

describe("the screen's open-licence names are the back end's", () => {
  it("keeps the contract's list, no more and no fewer", () => {
    const found = /const OPEN_LICENCE_EXACT_TAGS = \[([^\]]*)\];/.exec(source);
    expect(found, "OPEN_LICENCE_EXACT_TAGS is no longer a list in communityCopy.ts").not.toBeNull();
    const names = [...found![1]!.matchAll(/"([^"]+)"/g)].map((m) => m[1]!);
    expect([...names].sort()).toEqual([...contract.open_licence_exact_tags].sort());
  });
});
