/**
 * Title: The Search tab after a row or a word button has moved
 * Purpose: When the matches, the notes or the word buttons change, a row that stays on screen can end up in another place.
 *          Pin that no press goes dead there: Down reaches every row and every word button, and Up reaches them again.
 * Used for: SearchStop.tsx and useSearchNav.ts.
 * Solves: The stand-in fills a control's nav node once, when the control is drawn, and a removed control's node moves
 *         nothing. The other Search tests fill it again on every redraw, which hides this fault.
 * Does not: Prove that Steam fills a node only once. It is known for the find box (useSearchNav.ts) and supposed here.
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
vi.mock("@decky/ui", async () => {
  const React = await import("react");
  const base = (await import("./searchTabTestKit")).deckyUiForSearch();
  const { steamTransferTo } = await import("../../test-harness/steamRing");
  const Inner = base.Focusable as React.ComponentType<Record<string, unknown>>;
  /** Steam's Focusable with its node handed over once, when it is drawn. A later `navRef` is not filled. */
  const FillsOnce = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function FillsOnce({ navRef, ...props }, ref) {
    const own = React.useRef<HTMLDivElement | null>(null);
    React.useLayoutEffect(() => {
      const el = own.current;
      if (!navRef || !el) return;
      const target = props.focusable ? el : null;
      (navRef as { current: unknown }).current = {
        TakeFocus: () => {
          const stop = target ?? el.querySelector<HTMLElement>('[data-steam-stop="true"]');
          if (!el.isConnected || !stop) return false;
          steamTransferTo(stop);
          return true;
        },
      };
    }, []);
    const setRef = (el: HTMLDivElement | null) => {
      own.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    };
    return React.createElement(Inner, { ...props, ref: setRef });
  });
  return { ...base, Focusable: FillsOnce };
});

import { resetSearchSaved } from "./searchTabStore";
import { CHATS, GAME_NOTES, NOTES, pressOn, ringStop } from "./searchTabTestKit";
import { mountWalk, type Mounted } from "./searchTabWalkKit";
import { registerNavFocus, resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { putSteamRingOn, type SteamEl } from "../../test-harness/steamRing";
import { MONITOR_PANE_PX } from "../../test-harness/tabBodyWalk";

beforeEach(() => {
  resetSearchSaved();
  resetNavFocusRegistry();
  registerNavFocus("tab-bar", { current: { TakeFocus: vi.fn(() => true) } });
  api.listChatSlotQuestions.mockReset().mockResolvedValue(CHATS);
  api.listUserNotes.mockReset().mockResolvedValue(NOTES);
  api.searchRagCorpusNotes.mockReset().mockResolvedValue({ installed: true, notes: GAME_NOTES, reason: "" });
});
afterEach(() => resetNavFocusRegistry());

const all = (w: Mounted, css: string) => Array.from(w.tab().querySelectorAll<HTMLElement>(css));

/** From the find box, Down until a press moves nothing: every stop met. Then Up the same way. */
function walk(w: Mounted): { down: Set<HTMLElement>; up: Set<HTMLElement> } {
  const leg = (key: "onMoveDown" | "onMoveUp") => {
    const met = new Set<HTMLElement>([ringStop()!]);
    for (let k = 0; k < 60 && w.press(key).moved; k++) met.add(ringStop()!);
    return met;
  };
  act(() => putSteamRingOn(screen.getByLabelText("Search for a word")));
  const down = leg("onMoveDown");
  return { down, up: leg("onMoveUp") };
}

async function type(w: Mounted, value: string) {
  fireEvent.change(screen.getByLabelText("Search for a word"), { target: { value } });
  await waitFor(() => expect(api.searchRagCorpusNotes).toHaveBeenLastCalledWith(value, ""));
  await act(async () => {});
  w.relayout();
}

async function pickGame(w: Mounted, name: string) {
  await act(async () => {
    pressOn(screen.getByLabelText(name) as SteamEl, "onOKButton");
  });
  w.relayout();
}

function expectAllReached(w: Mounted, rows: HTMLElement[]) {
  const { down, up } = walk(w);
  for (const row of rows) {
    expect(down.has(row), `Down reaches ${row.getAttribute("aria-label")}`).toBe(true);
    expect(up.has(row), `Up reaches ${row.getAttribute("aria-label")}`).toBe(true);
  }
}

describe("a row that moved up the list", () => {
  it("a match is still reached after more letters leave fewer matches above it", async () => {
    const w = await mountWalk(MONITOR_PANE_PX, "nearest", "mantis");
    const before = all(w, ".bonsai-search__hit");
    await type(w, "mantis lords");
    const after = all(w, ".bonsai-search__hit");
    expect(after.some((row) => before.indexOf(row) > after.indexOf(row)), "a row really moved up").toBe(true);
    expectAllReached(w, after);
    w.unmount();
  });

  it("a note is still reached after a game is picked", async () => {
    const w = await mountWalk(MONITOR_PANE_PX, "nearest", "");
    const before = all(w, ".bonsai-search__note");
    await pickGame(w, "Hades");
    const after = all(w, ".bonsai-search__note");
    expect(after.some((row) => before.indexOf(row) > after.indexOf(row)), "a row really moved up").toBe(true);
    expectAllReached(w, after);
    w.unmount();
  });

  it("a word button is still reached after a game is picked", async () => {
    /* "dash" leads over both games, "charm" within Hollow Knight, so picking that game swaps the two buttons. */
    const asked = (game_title: string, texts: string[]) =>
      texts.map((text, i) => ({ turn_id: `${game_title}${i}`, text, created_at: 1_799_900_000 + i, app_id: "", game_title }));
    api.listChatSlotQuestions.mockResolvedValue([
      { slot_id: "hk", label: "One", updated_at: 2, questions: asked("Hollow Knight", ["charm one", "charm dash", "charm dash two"]) },
      { slot_id: "hd", label: "Two", updated_at: 1, questions: asked("Hades", ["dash one", "dash two", "dash three"]) },
    ]);
    const w = await mountWalk(MONITOR_PANE_PX, "nearest", "");
    const before = all(w, ".bonsai-search__word");
    await pickGame(w, "Hollow Knight");
    const after = all(w, ".bonsai-search__word");
    const moved = after.filter((b) => before.includes(b) && before.indexOf(b) !== after.indexOf(b));
    expect(moved.length, "a button really changed places").toBeGreaterThan(0);
    act(() => putSteamRingOn(screen.getByLabelText("Search for a word")));
    const met = new Set<HTMLElement>();
    for (let r = 0; r < Math.ceil(after.length / 4); r++) {
      expect(w.press("onMoveDown").moved, "Down goes to the next row of words").toBe(true);
      met.add(ringStop()!);
      for (let k = 0; k < 4 && w.press("onMoveLeft").moved; k++) met.add(ringStop()!);
      for (let k = 0; k < 4 && w.press("onMoveRight").moved; k++) met.add(ringStop()!);
    }
    expect(after.filter((b) => !met.has(b)).map((b) => b.getAttribute("aria-label"))).toEqual([]);
    w.unmount();
  });
});
