/**
 * Title: The words of the wait, one line
 *
 * Purpose: Pin what the waiting line says for each stage and each sort of time, letter for letter from
 * the drawing (tab 2, choice B).
 *
 * Used for: waitWords.ts.
 *
 * Does not: cover when the line shows or how it counts (MainTabChatTranscript.waitLine.test.tsx).
 */
import { describe, expect, it } from "vitest";
import { timeLeftWords, waitLineWords } from "./waitWords";

type Stage = "notes" | "log" | "waking" | "reading";
const words = (stage: Stage, expected: number | null, elapsed: number, notes = true, firstEver = false) => {
  const line = waitLineWords({ stage, expected_ms: expected, elapsed_ms: elapsed, first_ever: firstEver }, elapsed, notes);
  return line.after === null ? line.stage : `${line.stage} · ${line.after}`;
};

describe("the words of the wait", () => {
  it("names each stage", () => {
    expect(words("notes", 20000, 3000)).toBe("Looking in the knowledge base · about 17 s left");
    expect(words("log", 20000, 3000)).toBe("Reading the log · about 17 s left");
    expect(words("waking", 20000, 3000)).toBe("Waking the AI · about 17 s left");
    expect(words("reading", 20000, 3000)).toBe("Reading the notes · about 17 s left");
  });

  it("says it is reading the question when no note is attached", () => {
    expect(words("reading", 20000, 3000, false)).toBe("Reading your question · about 17 s left");
  });

  it("says the first time takes a minute or two, only while waking with nothing at all on file", () => {
    expect(words("waking", null, 3000, true, true)).toBe("Waking the AI · the first time takes a minute or two");
    expect(words("waking", null, 3000)).toBe("Waking the AI"); // a new game, not a first time
    expect(words("reading", null, 3000, true, true)).toBe("Reading the notes");
  });

  it("shows the stage alone with nothing to go by", () => {
    expect(words("notes", null, 3000)).toBe("Looking in the knowledge base");
    expect(words("log", null, 3000)).toBe("Reading the log");
    expect(words("reading", null, 3000)).toBe("Reading the notes");
  });

  it("says longer than usual once the usual time is up", () => {
    expect(words("waking", 20000, 20000)).toBe("Waking the AI · longer than usual");
    expect(words("reading", 20000, 45000)).toBe("Reading the notes · longer than usual");
  });

  it("never says nought seconds", () => {
    expect(words("reading", 20000, 19900)).toBe("Reading the notes · about 1 s left");
  });

  it("gives the time left on its own, for other lines that count down", () => {
    expect(timeLeftWords(40000, 0)).toBe("about 40 s left");
    expect(timeLeftWords(40000, 41000)).toBe("longer than usual");
    expect(timeLeftWords(null, 3000)).toBeNull();
  });
});
