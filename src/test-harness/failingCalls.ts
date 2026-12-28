/**
 * Title: The two ways a call to the back end fails, for tests
 *
 * Purpose: A call that never answers (its time runs out) and one that throws a traceback, with what a person
 * should then read as the real error: one line, and no home folder in it.
 *
 * Used for: the tests of every spot that shows a failure ("plain words first, the real error below").
 *
 * Solves: Each test file would otherwise write its own stand-ins and check only one of the two ways.
 *
 * Does not: Turn on fake timers. The test does that (`vi.useFakeTimers()`), then calls `passTheTime`.
 */
import { act } from "@testing-library/react";
import { toaster } from "@decky/api";
import { vi } from "vitest";

const TRACEBACK = 'Traceback (most recent call last):\n  File "main.py", line 1\nOSError: the disk is gone at /home/deck/homebrew';

export const FAILING_WAYS = [
  { way: "times out", handler: (): unknown => new Promise(() => {}), error: /^RPC timeout after \d+ms: \w+$/ },
  {
    way: "throws",
    handler: (): unknown => {
      throw new Error(TRACEBACK);
    },
    error: /^OSError: the disk is gone at ~\/homebrew$/,
  },
];

/** Lets every deadline pass and every answer land. */
export async function passTheTime(): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(120_000);
  });
}

/** The pop-ups asked for so far. */
export function popUps(): { title?: unknown; body?: unknown }[] {
  return vi.mocked(toaster.toast).mock.calls.map((c) => c[0] as { title?: unknown; body?: unknown });
}
