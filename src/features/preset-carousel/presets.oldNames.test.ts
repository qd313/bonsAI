/**
 * Title: The suggested questions use today's names
 * Purpose: No suggestion offers Speed, Strategy mode, Expert, Deep, Thinking mode or a Caveman reply style: none of
 *          them is a control a person can find any more.
 * Used for: Guarding presets.ts.
 * Does not: Check what the AI answers to them.
 */
import { describe, expect, it } from "vitest";
import { getRandomPresets, TEMP_CAROUSEL_FROZEN_TEXTS } from "./presets";

const OLD_NAMES = /\bspeed\b|strategy mode|\bexpert\b|thinking mode|reply style|ollama tab|game notes|model policy|policy tiers?|\bdeep\b/i;
const texts = () => getRandomPresets(1000).map((p) => p.text);

describe("suggested questions", () => {
  it("name no old control", () => {
    expect([...texts(), ...TEMP_CAROUSEL_FROZEN_TEXTS].filter((t) => OLD_NAMES.test(t))).toEqual([]);
  });

  it("do not ask how to make it think: that is switched on the Developer tab only", () => {
    expect(texts().filter((t) => /make it think/i.test(t))).toEqual([]);
  });

  it("ask about Quick and Auto, steps for a boss and Caveman", () => {
    expect(texts()).toEqual(
      expect.arrayContaining([
        "When is Quick better than Auto?",
        "How do I get steps for a boss?",
        "How do I get Caveman to answer me?",
        "What does “Open source only” allow?",
      ]),
    );
  });
});
