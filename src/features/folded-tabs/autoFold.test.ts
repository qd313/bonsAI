/**
 * Title: The walk's rule for which sections are open (plan 105, lane C2)
 * Purpose: Pin "Open sections as you walk" as a table, landing by landing, in the maintainer's own order: walking
 *          Down, the next section opens at the last setting of one, both stay open on its line and its first
 *          setting, and the one left closes at its second setting; walking Up is the mirror; a one-setting section
 *          has three open for one landing; a line opens its own section only when none would be left open, and the
 *          line of an open section opens the one above (where Up from the Open all button lands); the ring's own
 *          section never closes.
 * Used for: autoFold.ts (sectionsOpenAfterLanding).
 *          Plan 109, lane AF1: a landing's held row is let go when the redraw that was to put it back never came for
 *          it (another change of the folds came first), so the next page turn is still drawn; tested on the real
 *          Ollama tab with the page-turning motion counted.
 * Does not: Walk a whole tab (the autoFold.walk* tests do) or measure the page.
 */
import { act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Every page turn the plugin handed the page-turning motion to draw (how far the page moved), as the Deck's drawing is told. */
const turnLog = vi.hoisted(() => [] as number[]);

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  const { createElement } = await import("react");
  /* Steam's switch row: a stop of its own that keeps the move handlers it is given, as Decky's ToggleField does. */
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _checked, onChange: _onChange, description: _d, disabled: _x, ...rest } = p;
    return createElement(SteamRingFocusable, { ...rest, focusable: true, "aria-label": stubs.wordsOf(label), "data-decky-ui": "ToggleField" });
  };
  return { ...stubs, Focusable: SteamRingFocusable, ToggleField };
});
vi.mock("../plugin-shell/tabTurnMotion", async (importOriginal) => {
  const real = await importOriginal<typeof import("../plugin-shell/tabTurnMotion")>();
  return {
    ...real,
    createTabTurnMotion: (...args: Parameters<typeof real.createTabTurnMotion>) => {
      const motion = real.createTabTurnMotion(...args);
      return {
        settle: motion.settle,
        turned: (...turn: Parameters<typeof motion.turned>) => {
          turnLog.push(turn[1]);
          motion.turned(...turn);
        },
      };
    },
  };
});

import { BOUND, DECK_PANE, OLLAMA_CASE, resetAutoFoldWalk, switchOn, walk as walkTab } from "../../test-harness/autoFoldWalk";
import { isSectionOpen, setAllSections, setOpenSections } from "./foldedTabsStore";
import { sectionsOpenAfterLanding, type WalkPlace } from "./autoFold";

const ORDER = ["a", "b", "c", "d"];
const line = (section: string): WalkPlace => ({ section, line: true, first: false, last: false });
const setting = (section: string, first: boolean, last: boolean): WalkPlace => ({ section, line: false, first, last });

/** Walk a list of landings from `start`, returning the open set after each, as sorted ids. */
function walk(start: string[], landings: WalkPlace[]): string[][] {
  let open = new Set(start);
  return landings.map((place) => {
    open = sectionsOpenAfterLanding(ORDER, open, place);
    return [...open].sort();
  });
}

describe("walking Down", () => {
  it("the next section opens at the last setting; both stay open on its line and first setting; its second closes the one left", () => {
    expect(
      walk(["a"], [setting("a", true, false), setting("a", false, false), setting("a", false, true), line("b"), setting("b", true, false), setting("b", false, false)]),
    ).toEqual([["a"], ["a"], ["a", "b"], ["a", "b"], ["a", "b"], ["b"]]);
  });

  it("a one-setting section has three open for one landing, and the far one closes on the next line", () => {
    expect(walk(["a", "b"], [line("b"), setting("b", true, true), line("c"), setting("c", true, false), setting("c", false, true)])).toEqual([
      ["a", "b"],
      ["a", "b", "c"],
      ["b", "c"],
      ["b", "c"],
      ["c", "d"],
    ]);
  });

  it("the last section's last setting opens nothing past the end", () => {
    expect(walk(["d"], [setting("d", false, true)])).toEqual([["d"]]);
  });
});

describe("walking Up", () => {
  it("the section above opens at the first setting; both stay open on the line and the one above's last; its second-to-last closes the one left", () => {
    expect(
      walk(["c"], [setting("c", false, false), setting("c", true, false), line("c"), setting("b", false, true), setting("b", false, false)]),
    ).toEqual([["c"], ["b", "c"], ["b", "c"], ["b", "c"], ["b"]]);
  });

  it("the first section's first setting and line open nothing above", () => {
    expect(walk(["a"], [setting("a", true, false), line("a")])).toEqual([["a"], ["a"]]);
  });
});

describe("what the rule leaves alone", () => {
  it("a line does not open its own section while another stays open: a section the person closed stays closed as the ring passes", () => {
    expect(walk(["a"], [line("b")])).toEqual([["a"]]);
    expect(walk(["a", "c"], [line("b")])).toEqual([["a"]]);
  });

  it("never every section shut: a line landing that would leave none open opens its own (a stray first landing on arrival)", () => {
    /* Then the next line keeps it, as the neighbour across that boundary. */
    expect(walk([], [line("a"), line("b")])).toEqual([["a"], ["a"]]);
    expect(walk([], [line("c")])).toEqual([["c"]]);
    /* Steam's first landing on the tab is its last line, then the arrival puts the ring on the first line. */
    expect(walk(["a"], [line("d"), line("a")])).toEqual([["d"], ["a"]]);
  });

  it("the line of an open section opens the one above, as its first setting does: Up from the Open all button lands there", () => {
    /* Down to the end left only the last section open (its second setting closed the one above). */
    expect(walk(["d"], [line("d"), setting("c", false, true), setting("c", false, false)])).toEqual([
      ["c", "d"],
      ["c", "d"],
      ["c"],
    ]);
  });

  it("every section outside the ring's reach closes, wherever it was opened (Open all, then a landing)", () => {
    expect(walk(["a", "b", "c", "d"], [setting("c", false, false)])).toEqual([["c"]]);
    expect(walk(["a", "b", "c", "d"], [line("c")])).toEqual([["b", "c"]]);
  });

  it("the ring's own section is never closed by the rule", () => {
    for (const place of [line("b"), setting("b", true, false), setting("b", false, false), setting("b", false, true), setting("b", true, true)]) {
      const after = sectionsOpenAfterLanding(ORDER, new Set(["b"]), place);
      expect(after.has("b"), JSON.stringify(place)).toBe(true);
    }
  });

  it("a section the chain does not know changes nothing", () => {
    const open = new Set(["a", "c"]);
    expect([...sectionsOpenAfterLanding(ORDER, open, line("zz"))].sort()).toEqual(["a", "c"]);
  });
});

describe("a held landing whose redraw never came for it (plan 109, lane AF1)", () => {
  beforeEach(() => {
    resetAutoFoldWalk();
    turnLog.length = 0;
  });
  afterEach(() => cleanup());

  /** Presses Down on the Ollama tab until the ring lands on a held row (the page stayed put under it); how many presses it took. */
  function pressesToFirstHold(): number {
    switchOn();
    const probe = walkTab(OLLAMA_CASE, DECK_PANE, "nearest");
    probe.enter();
    for (let presses = 1; presses <= BOUND; presses++) {
      const landing = probe.press("down");
      if (!landing) break;
      if (Math.abs(landing.held) > 1) {
        probe.unmount();
        return presses;
      }
    }
    throw new Error("the walk never landed on a held row");
  }

  it("draws the next page turn when another change of the folds came between the landing and its redraw", () => {
    const presses = pressesToFirstHold();
    resetAutoFoldWalk();
    switchOn();
    const w = walkTab(OLLAMA_CASE, DECK_PANE, "nearest");
    w.enter();
    for (let i = 0; i < presses - 1; i++) w.press("down");
    /* The held landing and one more change of the folds (Open all, then back to the same sections) before any redraw. */
    act(() => {
      w.press("down");
      const kept = new Set(OLLAMA_CASE.ids.filter((id) => isSectionOpen(OLLAMA_CASE.tabId, OLLAMA_CASE.ids, id)));
      setAllSections(OLLAMA_CASE.tabId, OLLAMA_CASE.ids, true);
      setOpenSections(OLLAMA_CASE.tabId, OLLAMA_CASE.ids, kept);
    });
    turnLog.length = 0;
    const next = w.press("down");
    if (!next) throw new Error("the ring had nowhere to go");
    /* A press that moved the page and held nothing is a page turn, and the page-turning motion is told of it. */
    expect(next.held, "this press holds no row").toBe(0);
    expect(Math.abs(next.pageMoved), "this press moved the page").toBeGreaterThan(1);
    expect(turnLog.length, "the page-turning motion was handed the turn").toBeGreaterThan(0);
    w.unmount();
  });
});
