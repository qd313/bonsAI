/**
 * Title: Up from the suggestion chips to the card at the end of the chat
 * Purpose: Pin the fix for SMOKE-C (plan 70): walking Up from the suggestion chip skipped what stands at the end of
 *          the chat for Show details.
 * Used for: the chip row's Up (usePresetRowNav).
 * Does not: Prove the fix on the Deck. The check this owes is written in the commit.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";

import { registerNavFocus, resetNavFocusRegistry } from "./navFocusRegistry";
import { usePresetRowNav } from "../../features/preset-carousel/presetRowFocusNav";
import { resetDetailsSlotStore } from "../../features/answer/details/detailsSlotStore";

function fakeNavHolder() {
  return { current: { TakeFocus: vi.fn(() => true) } };
}

beforeEach(() => {
  resetNavFocusRegistry();
  resetDetailsSlotStore();
});
afterEach(() => {
  document.body.innerHTML = "";
  resetNavFocusRegistry();
  resetDetailsSlotStore();
});

describe("Up from a suggestion chip", () => {
  function upFromChip(): boolean {
    const { result } = renderHook(() => usePresetRowNav(1));
    return (result.current.handlersFor(0, 1).onMoveUp as () => boolean)();
  }

  it("reaches the card at the end of the chat, not the notes block above it", () => {
    const reply = document.createElement("div");
    reply.className = "bonsai-chat-turn-slot";
    const notes = document.createElement("div");
    notes.className = "bonsai-kb-notes-block Panel Focusable";
    reply.appendChild(notes);
    document.body.appendChild(reply);
    const hint = fakeNavHolder();
    registerNavFocus("chat-perm-hint-troubleshoot", hint);
    expect(upFromChip()).toBe(true);
    expect(hint.current.TakeFocus).toHaveBeenCalledWith(true);
    expect(document.activeElement).not.toBe(notes);
  });
});
