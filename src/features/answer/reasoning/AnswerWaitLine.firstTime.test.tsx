// @vitest-environment jsdom
/**
 * Title: The waiting line says "the first time" only once
 *
 * Purpose: Draw the line from a status as the back end sends it and read it: the sentence about the first
 * time shows while nothing at all is on file, and never after, also beside a game not timed yet.
 *
 * Used for: AnswerWaitLine.tsx with waitWords.ts.
 *
 * Does not: cover the other words of the line (waitWords.test.ts) or the back end's file of waits.
 */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AnswerWaitLine } from "./AnswerWaitLine";
import { receiveAnswerWait } from "./answerWaitStore";

const drawn = (firstEver: boolean): string => {
  act(() => receiveAnswerWait({ stage: "waking", expected_ms: null, elapsed_ms: 3000, first_ever: firstEver }));
  return render(<AnswerWaitLine summary={null} hasNotes spoilerMaskingEnabled />).container.textContent ?? "";
};

afterEach(() => {
  cleanup();
  receiveAnswerWait(null);
});

describe("the waiting line beside a game never timed", () => {
  it("says it takes a minute or two the very first time", () => {
    expect(drawn(true)).toBe("Waking the AI · the first time takes a minute or two");
  });

  it("shows the step alone once any answer has been timed", () => {
    expect(drawn(false)).toBe("Waking the AI");
  });
});
