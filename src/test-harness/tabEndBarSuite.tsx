/**
 * Title: The checks every tab without an Open all button owes the download bar's Cancel (plan 107, lane X2)
 * Purpose: One suite, run by Search, Permissions and About, at the level the Deck check looks at: where Steam's ring
 *          is after each press (tabEndBarWalk.tsx draws the tab, the pane and the bar, and walks them). With a
 *          download running out of sight, the bar shows at the bottom of the panel; Down from the tab's last stop,
 *          where nothing else lies below, lands on the bar's Cancel by Steam's transfer, and only from there: a walk
 *          down the whole tab, which is taller than the screen, visits every stop once, each wholly on the screen
 *          after Steam's own scroll, before Cancel. Up and B there go back to the stop the ring came from; A
 *          cancels. The bar appearing under a ring at the tab's end makes the next Down reach it; the bar going
 *          away under a ring on Cancel puts the ring back on that stop. The panel's page without the browser's
 *          focus changes none of it (every hop is a transfer). With no bar, the walk and the press at the end are
 *          exactly as before.
 * Used for: SearchTab.jobBar.test.tsx, PermissionsTab.jobBar.test.tsx, AboutTab.jobBar.test.tsx.
 * Does not: Draw a tab itself (the caller's `mount` does), or prove Steam's own ring moves on the device: the Deck
 *           check does.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent } from "@testing-library/react";

import type { SteamScrollRule } from "./deckAnswerWalk";
import type { TabEndWalk } from "./tabEndBarWalk";
import { resetNavFocusRegistry } from "../shared/dpad/navFocusRegistry";
import { endJob, noteJobCardSeen, publishJob, resetRunningJobsForTests } from "../features/downloads/runningJobs";

/** The bar's Cancel, as the running job below names it. */
export const BAR_CANCEL = "Cancel: Updating AI & models";
const RULES: SteamScrollRule[] = ["top", "padded", "center"];

export interface TabEndCase {
  /** The tab, as a person names it, for the test titles. */
  tab: string;
  /** Draw the tab on a fresh panel page under Steam's scroll `rule`, with the ring on its first stop. */
  mount: (rule: SteamScrollRule) => TabEndWalk | Promise<TabEndWalk>;
  /** The stops Down visits from the first to the last, with no bar; or the first few and the last, for a tab whose middle depends on its data. */
  walkDown: string[] | { first: string[]; last: string };
  /** What the press at the end is with no bar, as before this lane: a hold the tab claims, or Steam's own. */
  noBarDownAtEnd: "claimed" | "declined";
}

const cancelJob = vi.fn(() => Promise.resolve({}));
/** A model download out of sight, started two seconds ago (past the half second a Cancel is ignored for). */
export function startDownload(): void {
  act(() => publishJob("ollama-setup", { title: "Updating AI & models", stoppingTitle: "Stopping the update", line1: "Downloading model 1 of 2", line2: "", sites: "From ollama.com", fraction: 0.43 }, cancelJob, Date.now() - 2000));
}
const flush = (ms = 200) => act(async () => new Promise<void>((r) => setTimeout(r, ms)));

let current: TabEndWalk | null = null;

/** The suite's own setup, for a caller's extra tests in the same file: the walk it mounts is removed after each. */
export async function tabEndMount(c: TabEndCase, rule: SteamScrollRule = "top"): Promise<TabEndWalk> {
  current = await c.mount(rule);
  return current;
}

/** The walk Down with no bar, checked against `walkDown`: every stop when the case names them all, else the ends. */
function expectWalkDown(c: TabEndCase, seen: string[]): void {
  if (Array.isArray(c.walkDown)) expect(seen).toEqual(c.walkDown);
  else {
    expect(seen.slice(0, c.walkDown.first.length)).toEqual(c.walkDown.first);
    expect(seen[seen.length - 1]).toBe(c.walkDown.last);
  }
}

export function tabEndRouteSuite(c: TabEndCase): void {
  const last = Array.isArray(c.walkDown) ? c.walkDown[c.walkDown.length - 1]! : c.walkDown.last;
  const atEnd = (w: TabEndWalk) => {
    w.putRingOn(last);
    return w;
  };

  beforeEach(() => {
    resetNavFocusRegistry();
    resetRunningJobsForTests();
    cancelJob.mockClear();
  });
  afterEach(() => {
    cleanup();
    current?.remove();
    current = null;
    document.body.innerHTML = "";
  });

  describe(`${c.tab}: with the bar up, Down from the last stop lands on the bar's Cancel, and Up goes back`, () => {
    for (const rule of RULES) {
      it(`down the whole tab, past the screen's end, to Cancel; Up back to ${last} (Steam's scroll: ${rule})`, async () => {
        const w = await tabEndMount(c, rule);
        startDownload();
        w.page.transfers.length = 0;
        const seen = w.walk("onMoveDown");
        expect(seen.pop(), "the walk ends on Cancel").toBe(BAR_CANCEL);
        expectWalkDown(c, seen);
        expect(w.page.transfers.map((t) => t.getAttribute("aria-label")), "Cancel is reached by Steam's transfer").toContain(BAR_CANCEL);
        w.press("onMoveUp");
        expect(w.ringName(), "Up from Cancel").toBe(last);
      });
    }

    it("B on the bar's Cancel goes back to the last stop, as Up does", async () => {
      const w = atEnd(await tabEndMount(c));
      startDownload();
      w.press("onMoveDown");
      expect(w.ringName()).toBe(BAR_CANCEL);
      expect(w.pressB()).toBe(true);
      expect(w.ringName()).toBe(last);
    });

    it("Down on the bar's Cancel holds: the ring stays on Cancel", async () => {
      const w = atEnd(await tabEndMount(c));
      startDownload();
      w.press("onMoveDown");
      expect(w.press("onMoveDown")).toBe("claimed");
      expect(w.ringName()).toBe(BAR_CANCEL);
    });

    it("A on the bar's Cancel cancels the download", async () => {
      const w = atEnd(await tabEndMount(c));
      startDownload();
      await flush(520);
      w.press("onMoveDown");
      act(() => void fireEvent.click(w.page.ring()!));
      expect(cancelJob).toHaveBeenCalledTimes(1);
    });
  });

  describe(`${c.tab}: the bar comes and goes while the ring is at the tab's end`, () => {
    it("the bar appears with the ring on the last stop: the next Down lands on Cancel", async () => {
      const w = atEnd(await tabEndMount(c));
      expect(w.press("onMoveDown")).toBe(c.noBarDownAtEnd);
      expect(w.ringName()).toBe(last);
      startDownload();
      w.press("onMoveDown");
      expect(w.ringName()).toBe(BAR_CANCEL);
    });

    it("the download ends with the ring on Cancel: the ring goes back to the last stop, never nowhere", async () => {
      const w = atEnd(await tabEndMount(c));
      startDownload();
      w.press("onMoveDown");
      expect(w.ringName()).toBe(BAR_CANCEL);
      act(() => endJob("ollama-setup"));
      await flush();
      expect(w.barShows()).toBe(false);
      expect(w.ringName()).toBe(last);
    });

    it("the download's card comes into sight with the ring on Cancel: the bar goes and the ring goes back too", async () => {
      const w = atEnd(await tabEndMount(c));
      startDownload();
      w.press("onMoveDown");
      expect(w.ringName()).toBe(BAR_CANCEL);
      act(() => noteJobCardSeen("ollama-setup", true));
      await flush();
      expect(w.barShows()).toBe(false);
      expect(w.ringName()).toBe(last);
    });
  });

  describe(`${c.tab}: with no bar, every press is as before`, () => {
    it("Down walks the tab to its last stop, and the press there does what it did", async () => {
      const w = await tabEndMount(c);
      expectWalkDown(c, w.walk("onMoveDown"));
      expect(w.press("onMoveDown")).toBe(c.noBarDownAtEnd);
      expect(w.ringName()).toBe(last);
    });
  });

  describe(`${c.tab}: the panel's page without the browser's focus (plan 97's lost-focus state)`, () => {
    it("Down from the last stop still lands on Cancel and Up comes back, both by Steam's transfer", async () => {
      const w = atEnd(await tabEndMount(c));
      startDownload();
      w.page.setFocused(false);
      w.press("onMoveDown");
      expect(w.ringName()).toBe(BAR_CANCEL);
      expect(w.page.active(), "the page's focus agrees with the ring").toBe(w.page.ring());
      w.press("onMoveUp");
      expect(w.ringName()).toBe(last);
      expect(w.page.active()).toBe(w.page.ring());
    });
  });
}
