/**
 * Title: Counting a "1." list on costs one long read, however long the answer goes on writing
 * Purpose: The number of a list item is read from the whole answer up to it. That read must happen
 *   once for each list that crosses a cut, not again for every word that arrives after it: a Deck
 *   busy answering has no time to spare for it on each redraw.
 * Used for: continueListNumbers.ts, on the sections cutAnswerSections gives.
 * Solves: the number was kept with the whole drawn part, so the growing part, a new text on every
 *   word, read the answer again every time.
 * Does not: Check the drawn numbers; answerListNumbers.test.tsx does.
 */
import { describe, expect, it, vi } from "vitest";

const reads = vi.hoisted(() => [] as string[]);
vi.mock("./markdownFenceReader", async (importOriginal) => {
  const real = await importOriginal<typeof import("./markdownFenceReader")>();
  return {
    ...real,
    parseLikeThePanel: (text: string) => {
      reads.push(text);
      return real.parseLikeThePanel(text);
    },
  };
});

import { continueListNumbers } from "./continueListNumbers";
import { cutAnswerSections } from "./splitResponseIntoChunks";

const SENTENCE = "It pays for weapons and armor, so keep mining it whenever a node is close to you. ";
const START = "Follow this order:";
const items = Array.from({ length: 8 }, (_, i) => `1. **Upgrade ${i + 1}:** ${SENTENCE.repeat(3).trim()}`);
const WHOLE = `${START}\n\n${items.join("\n")}`;

/** Every redraw of the answer as it is written, one word more each time. */
function writeWordByWord(whole: string): string[] {
  const words = whole.split(" ");
  let parts: string[] = [];
  for (let n = 1; n <= words.length; n += 1) {
    const text = words.slice(0, n).join(" ");
    parts = continueListNumbers(text, cutAnswerSections(text, false));
  }
  return parts;
}

describe("counting a 1. list on while the answer is written", () => {
  it("reads the answer once per list that crosses a cut, not once per word", () => {
    const parts = writeWordByWord(WHOLE);
    expect(parts.length).toBeGreaterThan(2);
    /* The last part is still counted on, so the store did not cost the number. */
    expect(parts.at(-1)).toMatch(/^[2-8]\. /);

    /* A long read is one of the answer from its start; a part's own read begins at its list item. */
    const long = reads.filter((text) => text.startsWith(START));
    expect(long.length).toBe(parts.length - 1);
    /* And no part that has closed is read again: no more short reads of it. */
    const closed = parts.slice(1, -1);
    for (const part of closed) {
      const asWritten = part.replace(/^\d+\./, "1.");
      expect(reads.filter((text) => text === asWritten).length).toBeLessThanOrEqual(2); /* once while it grew, once when it closed */
    }
  });
});
