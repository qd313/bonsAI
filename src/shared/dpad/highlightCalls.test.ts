/**
 * Title: The two voices that say "the highlight is here" are one landing
 * Purpose: Pin highlightCalls.ts: either voice alone is enough, in either order they count once, and a landing after a
 *          leaving counts again, also when the redraw between them made new handlers.
 */
import { describe, expect, it } from "vitest";

import { highlightCalls } from "./highlightCalls";

type Calls = Record<"onFocus" | "onBlur" | "onGamepadFocus" | "onGamepadBlur", (e?: unknown) => void>;
const setUp = () => {
  const el = {};
  const log: string[] = [];
  /* New handlers at every call, as a redraw makes them. */
  const now = () => highlightCalls(() => el, () => log.push("arrived"), () => log.push("left")) as Calls;
  return { log, now };
};

describe("highlightCalls", () => {
  it.each([["onFocus"], ["onGamepadFocus"]] as const)("%s alone is a landing", (voice) => {
    const { log, now } = setUp();
    now()[voice]();
    expect(log).toEqual(["arrived"]);
  });

  it.each([
    ["the page first", ["onFocus", "onGamepadFocus"]],
    ["Steam first", ["onGamepadFocus", "onFocus"]],
  ] as const)("both voices are one landing, %s", (_name, voices) => {
    const { log, now } = setUp();
    voices.forEach((voice) => now()[voice]());
    expect(log).toEqual(["arrived"]);
  });

  it.each([["onBlur"], ["onGamepadBlur"]] as const)("after %s the next landing counts again", (voice) => {
    const { log, now } = setUp();
    now().onGamepadFocus();
    now()[voice]();
    now().onGamepadFocus();
    expect(log).toEqual(["arrived", "left", "arrived"]);
  });
});
