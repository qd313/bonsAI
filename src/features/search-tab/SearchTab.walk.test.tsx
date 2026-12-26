/**
 * Title: Walking the Search tab with the D-pad
 * Purpose: Mount the real tab inside the real tab body root, in a pane that scrolls, and press the D-pad the
 *          way Steam calls the move handlers: Down from the first stop (what the tab bar's Down lands on) to the
 *          last and Up back out to the tab bar, in the two states the tab has (the notes list before a word,
 *          the matches after "mantis"). Steam's own scroll-into-view runs after every landing, modelled three
 *          ways (the Deck's exact rule is not known). The walk is bounded, no stop is visited twice in a leg, no
 *          press is dead, every stop is wholly on screen when it holds the ring, no press turns the page by half
 *          its height, Left and Right along a row reach every stop in it and hold still at both ends, and Up from
 *          the top leaves through the tab bar's nav node.
 * Used for: SearchTab.tsx, useSearchNav.ts, searchNav.ts (plan 92, lane N3; AGENTS.md "Adding a new control").
 * Does not: Know the Deck's real positions (the boxes are the drawing's sizes, laid out here in a column), or
 *           Steam's real spatial walk, which this tab does not use; the Deck row measures the real thing.
 */
import { act, screen, waitFor } from "@testing-library/react";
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
import { registerNavFocus, resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { MONITOR_PANE_PX, OWN_SCREEN_PANE_PX } from "../../test-harness/tabBodyWalk";
import { putSteamRingOn, type SteamEl } from "../../test-harness/steamRing";
import { DIR_LEFT, hearPress } from "../../test-harness/steamLeftPress";
import { backLineNavHandlers } from "./SearchBackLine";
import { mountWalk, RULES, type SteamRule } from "./searchTabWalkKit";

let tabBar: { TakeFocus: ReturnType<typeof vi.fn> };

beforeEach(() => {
  resetSearchSaved();
  resetNavFocusRegistry();
  tabBar = { TakeFocus: vi.fn(() => true) };
  registerNavFocus("tab-bar", { current: tabBar });
  api.listChatSlotQuestions.mockReset().mockResolvedValue(CHATS);
  api.listUserNotes.mockReset().mockResolvedValue(NOTES);
  api.saveUserNote.mockReset();
  api.searchRagCorpusNotes.mockReset().mockResolvedValue({ installed: true, notes: GAME_NOTES, reason: "" });
});

afterEach(() => resetNavFocusRegistry());

/** Down to the last row, then Up to the first, and Up once more out of the tab. */
async function legs(viewport: number, steam: SteamRule, word: string) {
  const w = await mountWalk(viewport, steam, word);
  const down: string[] = [w.label()];
  const bound = w.stopCount() + 4;
  const moves: number[] = [];
  let presses = 0;
  for (; presses < bound; presses++) {
    const p = w.press("onMoveDown");
    if (!p.moved) break;
    down.push(p.label);
    moves.push(p.scrolled);
    expect(w.visible(), `${p.label} must be wholly on screen`).toBe(true);
  }
  const lastDownPress = presses;
  const up: string[] = [w.label()];
  for (presses = 0; presses < bound; presses++) {
    const p = w.press("onMoveUp");
    if (!p.moved) break;
    up.push(p.label);
    moves.push(p.scrolled);
    expect(w.visible(), `${p.label} must be wholly on screen`).toBe(true);
  }
  return { w, down, up, moves, lastDownPress, upPresses: presses };
}

describe.each([
  ["before a word is picked", ""],
  ["after 'mantis' is picked", "mantis"],
])("walking the tab %s", (_name, word) => {
  for (const [viewport, screenName] of [[OWN_SCREEN_PANE_PX, "the Deck's own screen"], [MONITOR_PANE_PX, "a monitor"]] as const) {
    for (const steam of RULES) {
      it(`on ${screenName}, Steam's rule "${steam}": Down reaches the last stop and Up the first, no stop twice, none off screen, no press turns the page half its height`, async () => {
        const { w, down, up, moves, lastDownPress, upPresses } = await legs(viewport, steam, word);
        expect(new Set(down).size, "no stop visited twice going Down").toBe(down.length);
        expect(new Set(up).size, "no stop visited twice going Up").toBe(up.length);
        /* Up lands on the stop nearest in x, so it need not retrace Down, but it climbs the same rows to the game row. */
        expect(up).toHaveLength(down.length);
        expect(["All games", "Hollow Knight", "Hades"]).toContain(up[up.length - 1]);
        expect(up[up.length - 2]).toBe("Search for a word");
        expect(down[0]).toBe("All games");
        expect(down[1]).toBe("Search for a word");
        expect(lastDownPress, "the walk ends by holding still, inside its bound").toBeLessThan(w.stopCount() + 4);
        expect(upPresses).toBeLessThan(w.stopCount() + 4);
        expect(Math.max(...moves)).toBeLessThan(viewport / 2);
        /* The press that ended the Up leg was Up from the top row: it left through the tab bar's nav node, once. */
        expect(tabBar.TakeFocus).toHaveBeenCalledTimes(1);
        w.unmount();
      });
    }
  }

  it("Left and Right along every row reach every stop in it and hold still at both ends", async () => {
    const w = await mountWalk(MONITOR_PANE_PX, "nearest", word);
    let rows = 0;
    for (let guard = 0; guard < 60; guard++) {
      const here = w.label();
      const seen = new Set<string>([here]);
      for (let k = 0; k < 8; k++) {
        const p = w.press("onMoveLeft");
        if (!p.moved) break;
        expect(seen.has(p.label), `${p.label} twice going Left`).toBe(false);
        seen.add(p.label);
      }
      expect(w.press("onMoveLeft").moved, "Left holds still at the start of the row").toBe(false);
      const seenRight = new Set<string>([w.label()]);
      for (let k = 0; k < 8; k++) {
        const p = w.press("onMoveRight");
        if (!p.moved) break;
        expect(seenRight.has(p.label), `${p.label} twice going Right`).toBe(false);
        seenRight.add(p.label);
      }
      expect(w.press("onMoveRight").moved, "Right holds still at the end of the row").toBe(false);
      expect(seenRight.size).toBeGreaterThanOrEqual(seen.size);
      rows++;
      const down = w.press("onMoveDown");
      if (!down.moved) break;
    }
    expect(rows).toBeGreaterThan(5);
    w.unmount();
  });
});

describe("no press depends on Steam's flow-children", () => {
  /*
   * On the Deck Steam moves the ring between a Focusable's children only along that container's flow-children,
   * not by where they sit (the About tab's links: a group with no column flow gave Down nowhere to go, and a walk
   * test whose stand-ins moved by geometry passed). Here every stop is wired by hand: it carries all four move
   * handlers, and each one claims the press, so Steam's own flow is never asked. The stand-ins here do not move
   * by geometry at all: a press moves only when the stop's own handler moves it.
   */
  for (const word of ["", "mantis"]) {
    it(`every stop ${word ? "after a word is picked" : "before a word is picked"} carries all four move handlers, and each claims the press`, async () => {
      const w = await mountWalk(MONITOR_PANE_PX, "nearest", word);
      const seen = new Set<string>();
      for (let guard = 0; guard < 200; guard++) {
        const here = ringStop() as SteamEl;
        if (seen.has(w.label())) break;
        seen.add(w.label());
        for (const key of ["onMoveUp", "onMoveDown", "onMoveLeft", "onMoveRight"] as const) {
          expect(typeof here.__nav?.[key], `${w.label()}: ${key}`).toBe("function");
          let claimed: boolean | undefined;
          act(() => {
            claimed = pressOn(here, key);
          });
          expect(claimed, `${w.label()}: ${key} claims the press`).toBe(true);
          /* Back onto the stop under test: the next direction starts from the same place. */
          act(() => {
            putSteamRingOn(here);
          });
        }
        if (!w.press("onMoveDown").moved) break;
      }
      expect(seen.size).toBeGreaterThanOrEqual(8);
      w.unmount();
    });
  }
});

describe("the walk touches every word button", () => {
  it("visits all eight word buttons with Down and Right, each once", async () => {
    const w = await mountWalk(OWN_SCREEN_PANE_PX, "nearest", "");
    const seen: string[] = [w.label()];
    w.press("onMoveDown"); // the find box
    const first = w.press("onMoveDown");
    expect(first.label).toMatch(/^(mantis|charm|claw|greenpath), in /);
    /* To the row's left end, then the whole row, then Down onto the second row and its whole length. */
    while (w.press("onMoveLeft").moved);
    seen.length = 0;
    seen.push(w.label());
    for (let k = 0; k < 3; k++) seen.push(w.press("onMoveRight").label);
    w.press("onMoveDown");
    while (w.press("onMoveLeft").moved);
    seen.push(w.label());
    for (let k = 0; k < 3; k++) seen.push(w.press("onMoveRight").label);
    expect(seen.map((s) => s.split(",")[0])).toEqual(["mantis", "charm", "claw", "greenpath", "lords", "battery", "boon", "build"]);
    expect(new Set(seen).size).toBe(8);
    w.unmount();
  });
});

describe("the walk the Deck did (plan 92, build 649daecc)", () => {
  /*
   * On the Deck, Down on a game button stepped to the next game, Up on a word in the first row stepped to the word
   * before it, and Up from the find box went to the last game. Every one of those presses measured the find box
   * through a `ref` on Steam's text field, which holds the component, not the input; the measuring threw and Steam
   * stepped along its own order. The kit's text field now hands its `ref` the component, as Steam's does, and a
   * throwing handler steps along the page's order, as Steam did.
   */
  it("Down from All lands on the find box, not on the next game", async () => {
    const w = await mountWalk(OWN_SCREEN_PANE_PX, "nearest", "");
    expect(w.label()).toBe("All games");
    expect(w.press("onMoveDown").label).toBe("Search for a word");
    w.unmount();
  });

  it("Down from the third game button lands on the find box", async () => {
    const w = await mountWalk(OWN_SCREEN_PANE_PX, "nearest", "");
    w.press("onMoveRight");
    expect(w.press("onMoveRight").label).toBe("Hades");
    expect(w.press("onMoveDown").label).toBe("Search for a word");
    w.unmount();
  });

  it("Up from the find box lands on All when no game is picked, not on the game the ring last left", async () => {
    const w = await mountWalk(OWN_SCREEN_PANE_PX, "nearest", "");
    w.press("onMoveRight");
    w.press("onMoveRight");
    w.press("onMoveDown");
    expect(w.press("onMoveUp").label).toBe("All games");
    w.unmount();
  });

  it("Up from the find box lands on the picked game", async () => {
    const w = await mountWalk(OWN_SCREEN_PANE_PX, "nearest", "");
    expect(w.press("onMoveRight").label).toBe("Hollow Knight");
    act(() => {
      pressOn(ringStop()!, "onOKButton");
    });
    await waitFor(() => expect(screen.getByLabelText("Hollow Knight").getAttribute("aria-pressed")).toBe("true"));
    /* The stand-in's ring is a class, which the button's new class list (the gold look) wipes; Steam keeps its own. */
    act(() => putSteamRingOn(screen.getByLabelText("Hollow Knight")));
    w.press("onMoveRight");
    w.press("onMoveDown");
    expect(w.label()).toBe("Search for a word");
    expect(w.press("onMoveUp").label).toBe("Hollow Knight");
    w.unmount();
  });

  it("Up from the third word of the first row lands on the find box; Down from it lands on the third word below", async () => {
    const w = await mountWalk(OWN_SCREEN_PANE_PX, "nearest", "");
    const word = (p: { label: string }) => p.label.split(",")[0];
    w.press("onMoveDown");
    expect(word(w.press("onMoveDown"))).toBe("mantis");
    w.press("onMoveRight");
    expect(word(w.press("onMoveRight"))).toBe("claw");
    expect(word(w.press("onMoveDown"))).toBe("boon");
    expect(word(w.press("onMoveUp"))).toBe("claw");
    expect(w.press("onMoveUp").label).toBe("Search for a word");
    w.unmount();
  });
});

/* ---- Left out to Steam's menu (plan 105, lane C5, row P105-LEFT-TO-MENU-01) ---- */
/**
 * Lefts at the ringed stop, each heard at the page as Steam sends it and then run by the stop's own handler, until a
 * press is not claimed (Steam's own Left then takes the ring out of the plugin, to its side menu): "moved" along the
 * row, "held", then "out". The ring goes back to the stop it started on.
 */
function leftsHere(): string[] {
  const start = ringStop()!;
  const out: string[] = [];
  for (let i = 0; i < 12 && out[out.length - 1] !== "out"; i++) {
    const before = ringStop()!;
    let claimed: boolean | undefined;
    act(() => {
      hearPress(before, DIR_LEFT);
      claimed = pressOn(before, "onMoveLeft");
    });
    out.push(claimed !== true ? "out" : ringStop() === before ? "held" : "moved");
  }
  act(() => putSteamRingOn(start));
  return out;
}

describe("Left out to Steam's menu from every row of the Search tab", () => {
  for (const steam of RULES) {
    it(`Steam's rule "${steam}": walking Down after a word is picked, every stop walks Left to its row's start, where two Lefts hold and the third goes out`, async () => {
      const w = await mountWalk(MONITOR_PANE_PX, steam, "mantis");
      const seen = new Set<string>();
      const outcomes: string[] = [];
      for (let guard = 0; guard < w.stopCount() + 4; guard++) {
        expect(seen.has(w.label()), `${w.label()} visited twice`).toBe(false);
        seen.add(w.label());
        outcomes.push(`${w.label()}: ${leftsHere().join(" ")}`);
        if (!w.press("onMoveDown").moved) break;
      }
      const said = outcomes.join("\n");
      expect(outcomes.length, said).toBeGreaterThan(5);
      for (const o of outcomes) expect(o, said).toMatch(/: (moved )*held held out$/);
      expect(outcomes[0], said).toBe("All games: held held out");
      expect(outcomes[1], said).toBe("Search for a word: held held out");
      w.unmount();
    });
  }

  it("the Search jump's Back line, over the chat on Main, holds twice and hands the third Left to Steam", () => {
    const line = backLineNavHandlers(() => true);
    const left = () => {
      hearPress(document, DIR_LEFT);
      return (line.onMoveLeft as () => boolean)();
    };
    expect([left(), left(), left()]).toEqual([true, true, false]);
  });
});
