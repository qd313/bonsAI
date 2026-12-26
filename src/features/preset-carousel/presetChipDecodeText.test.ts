/**
 * Title: The scramble effect's random letters cannot spell a word
 *
 * Purpose: Pin that no vowel is among the random letters every scramble draws from (chips, thumbs, the streaming
 * answer), since a frame of them once showed a real word.
 *
 * How it works: the random number is swept across its whole range, so every letter of the pool is drawn.
 *
 * Does not: Check the scramble's timing or where it is drawn.
 */
import { afterEach, expect, it, vi } from "vitest";

import { makeDecodeChurn } from "./presetChipDecodeText";

afterEach(() => vi.restoreAllMocks());

it("never draws a vowel, and still draws the other letters and marks", () => {
  let n = 0;
  const steps = 2000;
  vi.spyOn(Math, "random").mockImplementation(() => (n++ % steps) / steps);
  const drawn = new Set(makeDecodeChurn(steps));

  expect([...drawn].filter((c) => /[aeiou]/i.test(c))).toEqual([]);
  for (const kept of ["b", "Z", "7", "#", "\uff71"]) expect(drawn.has(kept), kept).toBe(true);
});
