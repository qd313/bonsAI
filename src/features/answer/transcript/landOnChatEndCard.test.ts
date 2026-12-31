/**
 * Title: The highlight's way onto a card at the end of the chat, when Steam refuses
 *
 * Purpose: Pin that a caller hears once when the highlight could not be put on the card, so it can put it somewhere
 * else, and that a card gone meanwhile is left alone.
 *
 * Used for: landOnChatEndCard.ts.
 *
 * Does not: Land it on a drawn card (the cards' own tests walk that).
 */
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { landOnChatEndCard } from "./landOnChatEndCard";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it("says so once, after the last try", () => {
  const [landed, givenUp] = [vi.fn(), vi.fn()];
  landOnChatEndCard(landed, givenUp);
  vi.advanceTimersByTime(500);
  expect(givenUp).not.toHaveBeenCalled();
  vi.advanceTimersByTime(2000);
  expect(givenUp).toHaveBeenCalledTimes(1);
  expect(landed).not.toHaveBeenCalled();
});

it("says nothing once it is stopped", () => {
  const givenUp = vi.fn();
  landOnChatEndCard(undefined, givenUp)();
  vi.advanceTimersByTime(2000);
  expect(givenUp).not.toHaveBeenCalled();
});
