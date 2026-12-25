/**
 * Title: A control that removes itself hands the ring on
 * Purpose: Pin the fix for plan 70 flow L5.2 (workshop:test-evidence/plan70-L5-PERMS-CLEAN-06.json):
 *          A on a hint's Dismiss removed the hint, and nothing held the ring
 *          afterwards. The shared helper is the same one Helpful uses (buildReplyActionsElement.tsx).
 * Used for: handRingOnWhenGone.ts.
 * Does not: Prove the fix on the Deck (see the commit for the check it owes).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pressThenHandRingOn } from "./handRingOnWhenGone";
import { registerNavFocus, resetNavFocusRegistry } from "./navFocusRegistry";
import { resetUiDocument } from "./uiDocument";
import { setSlotShowsLine, takeChipSlotFocus } from "../../features/answer/details/detailsSlotStore";

function fakeNavHolder() {
  return { current: { TakeFocus: vi.fn(() => true) } };
}

/* As a hint with Dismiss does it: the press, then the slot above the question box. */
const dismissHint = (button: HTMLElement, dismiss: () => void) =>
  pressThenHandRingOn(button, dismiss, () => void takeChipSlotFocus());

/* A hint's two buttons; `dismiss` removes both, the way the hint unmounting does. */
function mountHint() {
  const open = document.createElement("button");
  const dismissBtn = document.createElement("button");
  document.body.append(open, dismissBtn);
  const dismiss = vi.fn(() => {
    open.remove();
    dismissBtn.remove();
  });
  return { dismissBtn, dismiss };
}

beforeEach(() => {
  resetNavFocusRegistry();
  resetUiDocument();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
  resetNavFocusRegistry();
});

describe("Dismiss on a hint", () => {
  it("hands the ring to the chips when the hint goes away", () => {
    const { dismissBtn, dismiss } = mountHint();
    const chips = fakeNavHolder();
    registerNavFocus("preset-carousel", chips);
    dismissBtn.focus();

    dismissHint(dismissBtn, dismiss);
    vi.runAllTimers();

    expect(chips.current.TakeFocus).toHaveBeenCalledWith(true);
  });

  it("falls through to the Show details line when it stands in the chip's slot, not to the hidden chips", () => {
    // Plan 79 (helper AA's finding): while an answer is read, the slot above the question box shows the
    // Show details line and the chips are hidden. The old hand-off named the chip row, so the ring went
    // to chips no one could see.
    const { dismissBtn, dismiss } = mountHint();
    const chips = fakeNavHolder();
    const line = fakeNavHolder();
    registerNavFocus("preset-carousel", chips);
    registerNavFocus("details-slot-line", line);
    setSlotShowsLine(true);
    dismissBtn.focus();

    dismissHint(dismissBtn, dismiss);
    vi.runAllTimers();
    setSlotShowsLine(false);

    expect(line.current.TakeFocus).toHaveBeenCalledWith(true);
    expect(chips.current.TakeFocus).not.toHaveBeenCalled();
  });

  it("moves nothing when the ring was not on Dismiss (a touch press)", () => {
    const { dismissBtn, dismiss } = mountHint();
    const elsewhere = document.createElement("button");
    document.body.appendChild(elsewhere);
    elsewhere.focus();
    const chips = fakeNavHolder();
    registerNavFocus("preset-carousel", chips);

    dismissHint(dismissBtn, dismiss);
    vi.runAllTimers();

    expect(dismiss).toHaveBeenCalledTimes(1);
    expect(chips.current.TakeFocus).not.toHaveBeenCalled();
  });
});

describe("A timer that fires after the page is gone", () => {
  it("gives up quietly instead of throwing", () => {
    const { dismissBtn, dismiss } = mountHint();
    const chips = fakeNavHolder();
    registerNavFocus("preset-carousel", chips);
    dismissBtn.focus();

    dismissHint(dismissBtn, dismiss);
    vi.stubGlobal("document", undefined);
    try {
      expect(() => vi.runAllTimers()).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }

    expect(chips.current.TakeFocus).not.toHaveBeenCalled();
  });
});
