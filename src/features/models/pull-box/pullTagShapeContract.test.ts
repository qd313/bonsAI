/**
 * Title: What a typed model name may look like (TypeScript half) -- community copies, plan 107, lane M1
 *
 * Purpose: A community copy is named with a slash (someone/mistral:7b, or hf.co/someone/model:Q4_K_M). The shape rule
 * that lets such a name through and still refuses anything that is not a model name is written once as data,
 * tests/contracts/pull-tag-shape.json: the patterns, the two sites, the words shown for each refusal and one hostile
 * list. This half checks the name box's rule (mergePullModelCatalog.ts) against it; the back end's half is
 * tests/test_pull_tag_shape_contract.py. Neither test shells out to the other toolchain.
 *
 * Used for: pullTagProblem, pullTagHost, PULL_TAG_ALLOWED_HOSTS, PULL_TAG_PROBLEM_TEXT.
 *
 * Does not: draw anything (PullModelsCustomTagEntry.communityCopy.test.tsx shows the words on screen).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { repoRoot } from "../../../test-harness/repoPaths";
import {
  MAX_PULL_TAG_LENGTH,
  PULL_TAG_ALLOWED_HOSTS,
  PULL_TAG_PROBLEM_TEXT,
  isPlausibleOllamaPullTag,
  pullTagHost,
  pullTagProblem,
} from "./mergePullModelCatalog";

const contract = JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "pull-tag-shape.json"), "utf-8")) as {
  max_length: number;
  allowed_hosts: string[];
  patterns: Record<"bare" | "part" | "tag" | "host", string>;
  messages: Record<string, string>;
  cases: { name: string; reason: string; host?: string }[];
};
const source = readFileSync(resolve(repoRoot(), "src", "features", "models", "pull-box", "mergePullModelCatalog.ts"), "utf-8");

/** The pattern text of `const NAME = /.../;` in the rule's own file. */
function patternIn(constName: string): string {
  const found = new RegExp(`const ${constName} = /(.*)/;`).exec(source);
  expect(found, `${constName} is no longer a regular expression in mergePullModelCatalog.ts`).not.toBeNull();
  return found![1]!;
}

describe("the name box's rule is the contract's", () => {
  it("uses the contract's patterns, length, sites and words", () => {
    expect(patternIn("BARE_RE")).toBe(contract.patterns.bare);
    expect(patternIn("COPY_PART_RE")).toBe(contract.patterns.part);
    expect(patternIn("COPY_TAG_RE")).toBe(contract.patterns.tag);
    expect(patternIn("COPY_HOST_RE")).toBe(contract.patterns.host);
    expect(MAX_PULL_TAG_LENGTH).toBe(contract.max_length);
    expect([...PULL_TAG_ALLOWED_HOSTS]).toEqual(contract.allowed_hosts);
    expect(PULL_TAG_PROBLEM_TEXT).toEqual(contract.messages);
  });

  it("gives every case the same answer as the back end", () => {
    for (const c of contract.cases) {
      expect(pullTagProblem(c.name), JSON.stringify(c.name)).toBe(c.reason);
      expect(isPlausibleOllamaPullTag(c.name), JSON.stringify(c.name)).toBe(c.reason === "");
      if (c.reason === "") expect(pullTagHost(c.name), JSON.stringify(c.name)).toBe(c.host);
    }
  });

  it("accepts the two names the maintainer named", () => {
    expect(isPlausibleOllamaPullTag("someone/mistral:7b")).toBe(true);
    expect(isPlausibleOllamaPullTag("hf.co/someone/model:Q4_K_M")).toBe(true);
  });

  it("refuses every shape of the hostile list with a reason, and every reason has words", () => {
    const refused = contract.cases.filter((c) => c.reason !== "" && c.reason !== "empty");
    expect(refused.length).toBeGreaterThan(40);
    for (const c of refused) {
      const reason = pullTagProblem(c.name);
      expect(reason, JSON.stringify(c.name)).not.toBe("");
      expect(PULL_TAG_PROBLEM_TEXT[reason as keyof typeof PULL_TAG_PROBLEM_TEXT], JSON.stringify(c.name)).toBeTruthy();
    }
  });

  it("lets nothing through that could be read as an option, a path or a command", () => {
    for (const c of contract.cases.filter((x) => x.reason === "")) {
      const name = c.name.trim();
      expect(name).toMatch(/^[A-Za-z0-9][A-Za-z0-9._:/-]*$/);
      for (const bad of ["..", "://", "@", "?", "#", " ", ";", "|", "&", "$", "`", "\\", "%"]) expect(name).not.toContain(bad);
    }
  });
});
