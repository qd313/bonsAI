/**
 * Title: The Search tab while a person types
 * Purpose: With words in the find box and matches on screen, every stop on the tab is reached going Down and
 *          going Up (Left and Right along each row on the way), and a change of the words never leaves the ring
 *          nowhere: the person keeps typing with the ring on the find box, presses another word button while
 *          matches show, presses the word already in the box, or is on a match when the game notes arrive under it.
 * Used for: SearchTab.tsx, useSearchNav.ts, searchNav.ts.
 * Does not: Cover Steam's keyboard, which takes the controller while it is open and can leave the D-pad dead
 *           after it closes (Steam's own, a Deck check). Nor show what Steam does with a match row's nav node
 *           when the row moves up the list: the stand-in fills it again on every redraw.
 */
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  listChatSlotQuestions: vi.fn(),
  listUserNotes: vi.fn(),
  saveUserNote: vi.fn(),
  searchRagCorpusNotes: vi.fn(),
}));
vi.mock("./searchApi", () => api);
vi.mock("@decky/ui", async () => (await import("./searchTabTestKit")).deckyUiForSearch());

import { resetSearchSaved } from "./searchTabStore";
import { CHATS, GAME_NOTES, NOTES, pressOn, ringStop } from "./searchTabTestKit";
import { mountWalk, RULES, type Mounted } from "./searchTabWalkKit";
import { registerNavFocus, resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { MONITOR_PANE_PX, OWN_SCREEN_PANE_PX } from "../../test-harness/tabBodyWalk";

/** The library answers only for words from the mantis notes, so some words have no game notes and some nothing at all. */
const library = (word: string) => Promise.resolve({ installed: true, notes: word.startsWith("man") ? GAME_NOTES : [], reason: "" });

beforeEach(() => {
  resetSearchSaved();
  resetNavFocusRegistry();
  registerNavFocus("tab-bar", { current: { TakeFocus: vi.fn(() => true) } });
  api.listChatSlotQuestions.mockReset().mockResolvedValue(CHATS);
  api.listUserNotes.mockReset().mockResolvedValue(NOTES);
  api.saveUserNote.mockReset();
  api.searchRagCorpusNotes.mockReset().mockImplementation(library);
});

afterEach(() => resetNavFocusRegistry());

/** Every stop drawn on the tab, read from the page and not from the tab's own list of rows. */
const drawnStops = (w: Mounted) => Array.from(w.tab().querySelectorAll<HTMLElement>('[data-steam-stop="true"]'));

/** One press that must land, if it moves, on a stop wholly on screen. True when the ring moved. */
function move(w: Mounted, key: "onMoveUp" | "onMoveDown" | "onMoveLeft" | "onMoveRight"): boolean {
  const p = w.press(key);
  expect(ringStop(), `${key}: the ring is on a stop`).not.toBeNull();
  if (p.moved) expect(w.visible(), `${p.label} must be wholly on screen`).toBe(true);
  return p.moved;
}

/** Left to the row's start, then Right to its end: the stops of the row the ring is on. */
function row(w: Mounted): HTMLElement[] {
  for (let k = 0; k < 8 && move(w, "onMoveLeft"); k++);
  const seen: HTMLElement[] = [ringStop()!];
  for (let k = 0; k < 8 && move(w, "onMoveRight"); k++) seen.push(ringStop()!);
  return seen;
}

/** Row by row in one direction until a press holds; every stop met, each once. */
function leg(w: Mounted, key: "onMoveUp" | "onMoveDown"): Set<HTMLElement> {
  const met = new Set<HTMLElement>();
  const bound = drawnStops(w).length + 2;
  let rows = 0;
  do {
    expect(rows++, "the walk is bounded").toBeLessThan(bound);
    for (const stop of row(w)) {
      expect(met.has(stop), `${stop.getAttribute("aria-label")} met twice`).toBe(false);
      met.add(stop);
    }
  } while (move(w, key));
  return met;
}

/** From wherever the ring is: up to the top row, every stop Down, every stop Up, and one Down back onto the find box. */
function reachesEveryStopBothWays(w: Mounted, when: string): number {
  const all = drawnStops(w);
  const names = (stops: Iterable<HTMLElement>) => Array.from(stops, (s) => s.getAttribute("aria-label")).sort();
  for (let k = 0; k < all.length && move(w, "onMoveUp"); k++);
  expect(names(leg(w, "onMoveDown")), `${when}: going Down`).toEqual(names(all));
  expect(names(leg(w, "onMoveUp")), `${when}: going Up`).toEqual(names(all));
  move(w, "onMoveDown");
  expect(w.label(), `${when}: back on the find box`).toBe("Search for a word");
  return all.length;
}

/** Press the ring onto `target`: up to the top, then down row by row until the row holds it. */
function goTo(w: Mounted, target: HTMLElement) {
  for (let k = 0; k < drawnStops(w).length && move(w, "onMoveUp"); k++);
  for (let k = 0; k < drawnStops(w).length; k++) {
    if (row(w).includes(target)) break;
    move(w, "onMoveDown");
  }
  for (let k = 0; k < 8 && ringStop() !== target && move(w, "onMoveLeft"); k++);
  expect(ringStop()).toBe(target);
}

/** What typing does: the box's words change, the matches are drawn again, and the library answers a moment later. */
async function type(w: Mounted, value: string) {
  fireEvent.change(screen.getByLabelText("Search for a word"), { target: { value } });
  if (value.length >= 2) await waitFor(() => expect(api.searchRagCorpusNotes).toHaveBeenLastCalledWith(value, ""));
  await act(async () => {});
  w.relayout();
}

describe("words in the find box and matches on screen", () => {
  for (const [viewport, screenName] of [[OWN_SCREEN_PANE_PX, "the Deck's own screen"], [MONITOR_PANE_PX, "a monitor"]] as const) {
    for (const steam of RULES) {
      it(`on ${screenName}, Steam's rule "${steam}": every stop is reached going Down and going Up`, async () => {
        const w = await mountWalk(viewport, steam, "mantis");
        expect(reachesEveryStopBothWays(w, "mantis")).toBeGreaterThan(14);
        w.unmount();
      });
    }
  }
});

describe("a change of the words under the ring", () => {
  it("typing on: the ring stays on the find box through every change, and every stop then on screen is reached both ways", async () => {
    const w = await mountWalk(OWN_SCREEN_PANE_PX, "nearest", "");
    move(w, "onMoveDown");
    const box = ringStop()!;
    expect(box.getAttribute("aria-label")).toBe("Search for a word");
    const counts: number[] = [];
    /* A first letter, a word, a narrower one, one that matches nothing, back to one letter, emptied, another word. */
    for (const value of ["m", "ma", "mantis", "mantis lords", "mantis lordsq", "m", "", "charm", "mantis"]) {
      await type(w, value);
      expect(ringStop(), `typed "${value}": the ring is still on the find box`).toBe(box);
      counts.push(reachesEveryStopBothWays(w, `typed "${value}"`));
    }
    expect(new Set(counts).size, "the screen really did change between words").toBeGreaterThan(3);
    w.unmount();
  });

  it("another word button while matches show: the ring lands on the new first match", async () => {
    const w = await mountWalk(MONITOR_PANE_PX, "nearest", "mantis");
    const words = Array.from(w.tab().querySelectorAll<HTMLElement>(".bonsai-search__word"));
    expect(words).toHaveLength(8);
    /* Never the word already in the box: each press changes the words. */
    for (const button of [...words.slice(1), words[0]!]) {
      const wanted = button.getAttribute("aria-label")!;
      goTo(w, button);
      await act(async () => {
        pressOn(ringStop()!, "onOKButton");
      });
      w.relayout();
      expect(ringStop(), `${wanted}: on the first match`).toBe(w.tab().querySelector(".bonsai-search__hit"));
    }
    w.unmount();
  });

  it("the lit word button pressed again: the ring stays on it, and turning a note's switch later does not move the ring", async () => {
    api.saveUserNote.mockImplementation((sent: { id: string; on: boolean }) =>
      Promise.resolve({ ok: true, note: { ...NOTES.find((n) => n.id === sent.id)!, on: sent.on } }),
    );
    const w = await mountWalk(MONITOR_PANE_PX, "nearest", "mantis");
    const lit = w.tab().querySelector<HTMLElement>('.bonsai-search__word[aria-pressed="true"]')!;
    goTo(w, lit);
    await act(async () => {
      pressOn(ringStop()!, "onOKButton");
    });
    expect(ringStop()).toBe(lit);

    const noteRow = screen.getByLabelText(/^No spoilers past the City of Tears/);
    goTo(w, noteRow);
    const before = noteRow.getAttribute("aria-pressed");
    await act(async () => {
      pressOn(ringStop()!, "onOKButton");
    });
    expect(noteRow.getAttribute("aria-pressed"), "the switch really turned").not.toBe(before);
    expect(ringStop(), "the ring is still on the note").toBe(noteRow);
    w.unmount();
  });

  it("the game notes arriving under the ring leave it on its match, and Down then reaches them", async () => {
    let answer: () => void = () => {};
    api.searchRagCorpusNotes.mockReset().mockImplementation(
      (word: string) => new Promise((resolve) => (answer = () => resolve(library(word)))),
    );
    const w = await mountWalk(OWN_SCREEN_PANE_PX, "nearest", "");
    move(w, "onMoveDown");
    await type(w, "mantis");
    expect(w.tab().querySelector('[data-bonsai-search-group="game"]')).toBeNull();
    move(w, "onMoveDown"); // the first word
    move(w, "onMoveDown"); // the second row of words
    move(w, "onMoveDown"); // Clear
    move(w, "onMoveDown"); // the first match
    move(w, "onMoveDown");
    const match = ringStop()!;
    expect(match.className).toContain("bonsai-search__hit");

    await act(async () => answer());
    w.relayout();
    expect(w.tab().querySelector('[data-bonsai-search-group="game"]')).not.toBeNull();
    expect(ringStop()).toBe(match);
    reachesEveryStopBothWays(w, "after the game notes came");
    w.unmount();
  });
});
