/**
 * Title: On Search, Down from the last row reaches the download bar's Cancel (plan 107, lane X2)
 * Purpose: Pin the Deck check at its own level: where Steam's ring is after each press. While a long job runs out of
 *          sight, a bar with Cancel shows at the very bottom of the panel. Before this the D-pad could not reach it
 *          from the Search tab: Down from the last row (the last note, or the last match) held still. Now, with the
 *          bar drawn, Down from any stop of the last row lands on Cancel by Steam's transfer, and Up or B goes back
 *          to that stop; if it has gone meanwhile, to the tab's last row. With no bar, Down there holds still as
 *          before. The way back still works after the panel is closed and opened with the ring on Cancel (plan 118).
 *          The real tab, inside the real tab-body root, in a pane taller than the screen, with the real bar
 *          after the pane; the shared checks are tabEndBarSuite.tsx's.
 * Used for: useSearchNav.ts (Down from the last row), JobBar.tsx (`takeJobBar` and the way back).
 * Does not: Prove Steam's own ring moves on the device: that is the Deck check.
 */
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, waitFor } from "@testing-library/react";

const api = vi.hoisted(() => ({
  listChatSlotQuestions: vi.fn(),
  listUserNotes: vi.fn(),
  saveUserNote: vi.fn(),
  searchRagCorpusNotes: vi.fn(),
}));
vi.mock("./searchApi", () => api);
vi.mock("@decky/ui", async () => (await import("../../test-harness/tabEndBarWalk")).deckyUiForTabEnds());

import { mountTabEnd, tabsBox, type TabEndWalk, type TabRow } from "../../test-harness/tabEndBarWalk";
import { BAR_CANCEL, startDownload, tabEndMount, tabEndRouteSuite, type TabEndCase } from "../../test-harness/tabEndBarSuite";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import { JobBar } from "../downloads/JobBar";
import { SearchTab } from "./SearchTab";
import { resetSearchSaved } from "./searchTabStore";
import { endJob } from "../downloads/runningJobs";
import { CHATS, GAME_NOTES, NOTES } from "./searchTabTestKit";

const noteLabel = (n: (typeof NOTES)[number]) => `${n.text}, ${n.game_title || "every game"}, ${n.on ? "on" : "off"}`;
const LAST_NOTE = noteLabel(NOTES[NOTES.length - 1]!);

/** The tab's rows: the games, the find box, the two rows of words, the hint, then one row per note or match. */
const rows = (host: HTMLElement): TabRow[] => {
  const all = (s: string) => Array.from(host.querySelectorAll<HTMLElement>(s));
  const out: TabRow[] = [{ els: all(".bonsai-search__games .bonsai-search__stop"), height: 22 }];
  const input = host.querySelector<HTMLElement>(".bonsai-search__find input");
  if (input) out.push({ els: [input], height: 30 });
  for (const row of all(".bonsai-search__words")) out.push({ els: Array.from(row.children) as HTMLElement[], height: 24 });
  out.push({ els: [], height: 36 });
  for (const el of all(".bonsai-search__notes .bonsai-search__stop, .bonsai-search__results .bonsai-search__stop")) out.push({ els: [el], height: 44 });
  return out;
};

const searchCase: TabEndCase = {
  tab: "Search",
  mount: async (rule) => {
    resetSearchSaved();
    api.listChatSlotQuestions.mockReset().mockResolvedValue(CHATS);
    api.listUserNotes.mockReset().mockResolvedValue(NOTES);
    api.saveUserNote.mockReset().mockResolvedValue({});
    api.searchRagCorpusNotes.mockReset().mockResolvedValue({ installed: true, notes: GAME_NOTES, reason: "" });
    const tree = tabsBox(
      "search",
      <TabBodyFocusRoot id="search">
        <SearchTab active isAsking={false} intentPackIndex={{ aliasSynonym: [], expansion: [] }} onSettingClick={vi.fn()} />
      </TabBodyFocusRoot>,
      <JobBar activeTab="search" />,
    );
    const w = mountTabEnd(tree, rows, rule);
    await waitFor(() => expect(w.page.host.querySelector(`[aria-label="${LAST_NOTE}"]`)).not.toBeNull());
    await waitFor(() => expect(w.page.host.querySelector('[aria-label="Hollow Knight"]')).not.toBeNull());
    w.putRingOn("All games");
    return w;
  },
  walkDown: { first: ["All games", "Search for a word"], last: LAST_NOTE },
  noBarDownAtEnd: "claimed",
};

tabEndRouteSuite(searchCase);

describe("Search: the stop the ring came from has gone while it is on Cancel", () => {
  it("a game picked by touch leaves fewer notes: Up lands on the tab's last row, never on nothing", async () => {
    const w = await tabEndMount(searchCase);
    startDownload();
    w.putRingOn(LAST_NOTE);
    w.press("onMoveDown");
    expect(w.ringName()).toBe(BAR_CANCEL);
    const before = w.page.host.querySelectorAll(".bonsai-search__note").length;
    act(() => void fireEvent.click(w.stop("Hades")));
    await waitFor(() => expect(w.page.host.querySelectorAll(".bonsai-search__note").length).toBeLessThan(before));
    w.press("onMoveUp");
    const notes = Array.from(w.page.host.querySelectorAll<HTMLElement>(".bonsai-search__note"));
    expect(w.page.ring(), "Up lands on the last note now drawn").toBe(notes[notes.length - 1]);
  });
});

/* The panel closed and opened again: the bar lives on, but the Search tab under it is a new one. */
describe("Search: the panel is opened again with the ring on the bar's Cancel", () => {
  const flush = () => act(async () => new Promise<void>((r) => setTimeout(r, 200)));
  const reopenedOnCancel = async (): Promise<TabEndWalk> => {
    const first = await tabEndMount(searchCase);
    startDownload();
    first.putRingOn(LAST_NOTE);
    first.press("onMoveDown");
    expect(first.ringName()).toBe(BAR_CANCEL);
    first.remove();
    const again = await tabEndMount(searchCase);
    again.putRingOn(BAR_CANCEL);
    return again;
  };

  for (const focused of [true, false]) {
    const where = focused ? "" : " (the page's focus lost)";
    it(`the download is cancelled: the ring goes back to the note it came from, not to All games${where}`, async () => {
      const w = await reopenedOnCancel();
      w.page.setFocused(focused);
      act(() => endJob("ollama-setup"));
      await flush();
      expect(w.barShows()).toBe(false);
      expect(w.ringName()).toBe(LAST_NOTE);
    });

    it(`Up from Cancel goes back to the note it came from${where}`, async () => {
      const w = await reopenedOnCancel();
      w.page.setFocused(focused);
      w.press("onMoveUp");
      await flush();
      expect(w.ringName()).toBe(LAST_NOTE);
    });
  }
});
