/**
 * Title: Up from the question box: where the screenshot offer sits in the order
 * Purpose: Pin plan 108f option C's one change to the box's Up order: a refusal's button, the AI's own
 *          chip, the help chip, then the screenshot offer, then the Show details line standing in the
 *          chips' place, then the chips. The offer and the help chip never show together (the help chip
 *          owns the row first), but the Show details line's memory of a walk can outlive the slot it
 *          belongs to, so the offer must be asked for before the line, not after.
 * Used for: `focusFirstPresetChip` in useMainTabAskBarFocus.ts and the handle in freshShotChipNav.ts.
 * Does not: Draw the row; FreshScreenshotChip.test.tsx walks the real Main tab.
 */
import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { useMainTabAskBarFocus } from "../ask/bar/useMainTabAskBarFocus";
import { registerNavFocus, resetNavFocusRegistry, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { resetUiDocument } from "../../shared/dpad/uiDocument";
import { resetDetailsSlotStore, setSlotShowsLine } from "../answer/details/detailsSlotStore";
import { registerInjectChipNav, unregisterInjectChipNav } from "./injectChipNav";
import { registerFreshShotChipNav, takeFreshShotChipFocus, unregisterFreshShotChipNav } from "./freshShotChipNav";

const taken: string[] = [];
function stop(name: string, answer = true): NavRefHolder {
  return { current: { TakeFocus: () => (taken.push(name), answer) } };
}
/** The offer's handle is one per page, like the AI chip's: every test hands back what it registered. */
const offerHolders: NavRefHolder[] = [];
function offerStop(name: string, answer = true): NavRefHolder {
  const holder = stop(name, answer);
  offerHolders.push(holder);
  registerFreshShotChipNav(holder);
  return holder;
}

function upFromTheBox(): boolean {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const { result } = renderHook(() =>
    useMainTabAskBarFocus(
      {
        unifiedInputFieldLayerRef: { current: null },
        attachActionHostRef: { current: null },
        askBarHostRef: { current: null },
        presetCarouselHostRef: { current: host },
      },
      false,
    ),
  );
  return result.current.focusFirstPresetChip();
}

beforeEach(() => {
  taken.length = 0;
  resetNavFocusRegistry();
  resetDetailsSlotStore();
  resetUiDocument();
});
afterEach(() => {
  offerHolders.splice(0).forEach(unregisterFreshShotChipNav);
  document.body.innerHTML = "";
});

describe("the screenshot offer's handle", () => {
  it("answers false with nothing registered, and after its own holder is unregistered", () => {
    expect(takeFreshShotChipFocus()).toBe(false);
    const holder = offerStop("offer");
    expect(takeFreshShotChipFocus()).toBe(true);
    unregisterFreshShotChipNav(holder);
    expect(takeFreshShotChipFocus()).toBe(false);
  });

  it("a stale holder's unregister leaves the live one in place (a remount registers before the old cleanup runs)", () => {
    const old = offerStop("old");
    offerStop("live");
    unregisterFreshShotChipNav(old);
    expect(takeFreshShotChipFocus()).toBe(true);
    expect(taken).toEqual(["live"]);
  });

  it("answers false when Steam declines or throws", () => {
    offerStop("offer", false);
    expect(takeFreshShotChipFocus()).toBe(false);
    const throws: NavRefHolder = { current: { TakeFocus: () => { throw new Error("gone"); } } };
    offerHolders.push(throws);
    registerFreshShotChipNav(throws);
    expect(takeFreshShotChipFocus()).toBe(false);
  });
});

describe("Up from the question box with the screenshot offer showing", () => {
  it("lands on the offer before the Show details line and the chips", () => {
    offerStop("offer");
    registerNavFocus("details-slot-line", stop("details line"));
    setSlotShowsLine(true);
    registerNavFocus("preset-carousel", stop("chips"));
    expect(upFromTheBox()).toBe(true);
    expect(taken).toEqual(["offer"]);
  });

  it("still gives the refusal's button and the AI's own chip the first two places", () => {
    offerStop("offer");
    const ai = stop("AI chip");
    registerInjectChipNav(ai);
    expect(upFromTheBox()).toBe(true);
    expect(taken).toEqual(["AI chip"]);
    unregisterInjectChipNav(ai);

    taken.length = 0;
    registerNavFocus("answer-row-button", stop("Ask anyway"));
    expect(upFromTheBox()).toBe(true);
    expect(taken).toEqual(["Ask anyway"]);
  });

  it("goes on to the line, then the chips, once the offer is gone", () => {
    registerNavFocus("details-slot-line", stop("details line"));
    setSlotShowsLine(true);
    expect(upFromTheBox()).toBe(true);
    expect(taken).toEqual(["details line"]);
  });
});
