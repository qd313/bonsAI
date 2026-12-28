/**
 * Title: Walking the Search tab with the D-pad when a read has failed
 * Purpose: The line, the real error and "Try again" in a scrolling pane with Steam's scroll modelled three ways,
 *          on both screen heights: Down to the last stop and Up back, "Try again" met once each way and on screen,
 *          no stop twice.
 * Used for: SearchFailed.tsx, useSearchNav.ts.
 * Does not: Press "Try again" (SearchTab.failed.test.tsx) or lose the panel's focus (SearchTab.failedLostFocus.test.tsx).
 */
import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  listChatSlotQuestions: vi.fn(),
  listUserNotes: vi.fn(),
  saveUserNote: vi.fn(),
  searchRagCorpusNotes: vi.fn(),
}));
vi.mock("./searchApi", () => api);
vi.mock("@decky/ui", async () => (await import("./searchTabTestKit")).deckyUiForSearch());

import { resetSearchSaved } from "./searchTabStore";
import { NOTES } from "./searchTabTestKit";
import { mountWalk, RULES, type Mounted } from "./searchTabWalkKit";
import { MONITOR_PANE_PX, OWN_SCREEN_PANE_PX } from "../../test-harness/tabBodyWalk";

beforeEach(() => {
  resetSearchSaved();
  api.listChatSlotQuestions.mockReset().mockRejectedValue(new Error("RPC timeout after 15000ms: list_chat_slot_questions"));
  api.listUserNotes.mockReset().mockResolvedValue(NOTES);
  api.searchRagCorpusNotes.mockReset().mockResolvedValue({ installed: false, notes: [], reason: "" });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

const ready = () => screen.findByLabelText("Try again");

/** Every stop met going one way, until a press moves nothing. */
function walk(w: Mounted, key: "onMoveUp" | "onMoveDown"): string[] {
  const seen = [w.label()];
  for (let guard = 0; guard < 40; guard++) {
    const step = w.press(key);
    if (!step.moved) break;
    expect(seen, `${key}: ${step.label} twice`).not.toContain(step.label);
    expect(w.visible(), `${key}: ${step.label} on screen`).toBe(true);
    seen.push(step.label);
  }
  return seen;
}

for (const viewport of [OWN_SCREEN_PANE_PX, MONITOR_PANE_PX]) {
  for (const rule of RULES) {
    describe(`${viewport} px, Steam scrolls ${rule}`, () => {
      it("before a word: find box, Try again, then the notes, and back", async () => {
        const w = await mountWalk(viewport, rule, "", ready);
        const down = walk(w, "onMoveDown");
        expect(down.slice(0, 3)).toEqual(["All games", "Search for a word", "Try again"]);
        expect(down).toHaveLength(3 + NOTES.length);
        expect(walk(w, "onMoveUp")).toEqual([...down].reverse());
        w.unmount();
      });

      it("with a word: Clear, Try again, then what was found, and back", async () => {
        const w = await mountWalk(viewport, rule, "screenshot", ready);
        const down = walk(w, "onMoveDown");
        expect(down.slice(0, 4)).toEqual(["All games", "Search for a word", "Clear the search", "Try again"]);
        expect(down.length).toBeGreaterThan(5);
        expect(walk(w, "onMoveUp")).toEqual([...down].reverse());
        w.unmount();
      });
    });
  }
}
