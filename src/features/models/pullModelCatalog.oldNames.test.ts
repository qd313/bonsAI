/**
 * Title: The model list uses today's names
 * Purpose: No heading or description in the model list names Speed, Strategy mode or Expert.
 * Used for: Guarding pullModelCatalog.ts.
 * Does not: Check the facts in the descriptions.
 */
import { describe, expect, it } from "vitest";
import { PULL_MODEL_CATALOG, PULL_MODEL_GROUP_LABELS } from "./pullModelCatalog";

describe("the words of the model list", () => {
  it("name no old mode", () => {
    const words = [...Object.values(PULL_MODEL_GROUP_LABELS), ...PULL_MODEL_CATALOG.map((e) => e.blurb)];
    expect(words.filter((w) => /strategy mode|\bexpert\b|speed mode/i.test(w))).toEqual([]);
  });
});
