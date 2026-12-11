/**
 * Title: The Ollama tab walked through the memory bar, on both of the Deck's screens (plan 108b, board 7 card 2C)
 * Purpose: Pin the Deck check P108B-TAB-LINE-01's D-pad half at the level a test can reach: the real Ollama tab, set
 *          as the Deck was measured on 2026-11-23 (AI & models open, Connection tuning opened, the AI on this Deck),
 *          walked Down from the tab's first stop to the knob in 10 presses, on to the memory bar, on to the Open all
 *          button, and back Up, with Steam's own scroll-into-view modelled three ways. No stop is visited twice either
 *          way; at every landing in the list the ringed box and its ring are wholly on screen, above the page's
 *          bottom edge (454 on both screens), clear of the strip, and above the Open all band, with the knob's five-line
 *          text in the strip. With the AI on a PC the bar is not drawn and is never a stop.
 *          Plan 110c: the same walk with the bar in its three-part look (head line, rail, key of three rows), laid out
 *          at the 89 points its drawing measures: still one stop between the knob and Open all, no stop twice, and the
 *          taller box wholly on screen, clear of the strip and above the Open all band.
 * Used for: OllamaMemoryBar.tsx, OllamaTab.tsx and useOllamaTabFocus.ts (Down from the knob, the bar's Up and Down,
 *           Connection tuning's last stop), and the Search tab's "free memory" result (bonsaiSettingsIndex.ts), which
 *           opens Connection tuning and puts Steam's ring on the bar.
 * Does not: Know the Deck's real heights: foldedTabWalk.tsx lays the stops out by its flow model, with the help strip
 *           and the Open all band drawn over the pane's bottom as TabHelpStrip.tsx draws them. The two screens are the
 *           two measurements (workshop test-evidence plan108b-P108B-M-TAB-own.json, plan108b-P108B-M-TAB.json): on the
 *           Deck's own screen the pane runs 24 to 534 and its last 80 points sit under Steam's bar, so 454 is the
 *           bottom anyone sees; on the outside screen the pane ends at 454.
 */
import { act, cleanup, render } from "@testing-library/react";
import { useQuickAccessVisible } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  /* Steam's switch row: a stop of its own that keeps the move handlers it is given, as Decky's ToggleField does. */
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _checked, onChange: _onChange, description: _d, disabled: _x, ...rest } = p;
    return <SteamRingFocusable {...rest} focusable aria-label={stubs.wordsOf(label)} data-decky-ui="ToggleField" />;
  };
  return { ...stubs, Focusable: SteamRingFocusable, ToggleField };
});

import { OllamaTab } from "./OllamaTab";
import { ollamaProps } from "../../test-harness/ringTestProps";
import { closeAllFoldedSections, isSectionOpen, resetFoldedTabsForTests, setAllSections, toggleSection } from "../folded-tabs/foldedTabsStore";
import { OLLAMA_FOLD_TAB, OLLAMA_FOLD_TAIL_PX, OLLAMA_SECTIONS } from "./ollamaTabFolds";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { stripHeightFor } from "../folded-tabs/foldedTabs";
import { walkFoldedTab, type FoldedLanding } from "../../test-harness/foldedTabWalk";
import { paintedFrom } from "../../test-harness/foldAllCover";
import type { SteamFocusScroll } from "../../test-harness/tabBodyWalk";
import { steamRingHolder } from "../../test-harness/steamRing";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { memorySplitButtonPx } from "./OllamaMemorySplit";
import { resetBonsaiSettingJump, startBonsaiSettingJump } from "../search-tab/bonsaiSettingJump";
import { matchBonsaiSettings } from "../search-tab/bonsaiSettingsIndex";
import { registerSearchTabSwitch, resetSearchJump } from "../search-tab/searchJumpStore";

/** The pane's top (the tab bar ends at 20), and the bottom of the page a person sees on both screens. */
const PANE_TOP = 24;
const VISIBLE_BOTTOM = 454;
/** The two screens, as measured: the pane's height from its top at 24. */
const SCREENS = [
  { screen: "the Deck's own screen", viewport: 510 },
  { screen: "the outside screen", viewport: 430 },
] as const;
const RULES: SteamFocusScroll[] = ["nearest", "centerIfHidden", "center"];
/** The plugin's ring on a settings button reaches 4 points outside it (2 of outline, 2 of offset: scopeBase.ts). */
const RING_REACH = 4;
const SECTION_IDS = OLLAMA_SECTIONS.map((s) => s.id);
const BAR = "AI in memory";
const KNOB = "Keep models loaded";

/** The tab as the Deck had it: AI & models open (a first visit), then Connection tuning opened by A on its line. */
function deckWalk(viewport: number, steam: SteamFocusScroll, onDeck = true, stopHeight?: (stop: HTMLElement) => number | undefined) {
  setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, false);
  toggleSection(OLLAMA_FOLD_TAB, SECTION_IDS, "where");
  toggleSection(OLLAMA_FOLD_TAB, SECTION_IDS, "tuning");
  return walkFoldedTab({
    tabId: OLLAMA_FOLD_TAB,
    tab: <OllamaTab {...ollamaProps()} ollamaLocalOnDeck={onDeck} />,
    viewport,
    steam,
    stripHeight: stripHeightFor,
    tail: OLLAMA_FOLD_TAIL_PX,
    stopHeight,
  });
}

const names = (landings: FoldedLanding[]) => landings.map((l) => l.name);
const repeats = (landings: FoldedLanding[]) => landings.length - new Set(landings.map((l) => l.stop)).size;
const inList = (l: FoldedLanding) => !l.stop.closest("[data-bonsai-fold-all]");

/**
 * The ringed box at a landing in the list: wholly on screen with its ring, above 454, clear of the strip by 6 points
 * and above the Open all band, which are both drawn over the pane's bottom.
 */
function checkSeen(l: FoldedLanding, viewport: number, label: string): void {
  const paneBottom = PANE_TOP + viewport;
  const strip = l.stripTop === null ? 0 : paneBottom - l.stripTop;
  const at = `${label}: press ${l.press} onto ${l.name} (${l.top}-${l.bottom})`;
  expect(l.top - RING_REACH, `${at}: top on screen`).toBeGreaterThanOrEqual(PANE_TOP - 0.5);
  expect(l.bottom + RING_REACH, `${at}: above the page's bottom edge`).toBeLessThanOrEqual(VISIBLE_BOTTOM + 0.5);
  if (l.stripTop !== null) expect(l.bottom + RING_REACH + 6, `${at}: clear of the strip`).toBeLessThanOrEqual(l.stripTop);
  expect(l.bottom + RING_REACH, `${at}: above the Open all band`).toBeLessThanOrEqual(paintedFrom(paneBottom, strip, 300) + 0.5);
}

beforeEach(() => {
  resetFoldedTabsForTests();
  resetNavFocusRegistry();
});
afterEach(() => cleanup());

describe("Down from the knob lands on the memory bar, Down again on Open all, and Up comes back", () => {
  for (const { screen, viewport } of SCREENS) {
    for (const steam of RULES) {
      it(`${screen}, Steam's rule "${steam}": 10 presses to the knob, the bar at 11, Open all at 12, back Up through the bar; no stop twice; every box on screen and clear of the strip`, () => {
        const w = deckWalk(viewport, steam);
        const down = [w.enter(), ...w.walk("down")];
        const at = names(down);
        expect(repeats(down), at.join(" | ")).toBe(0);
        expect(at.indexOf(KNOB), at.join(" | ")).toBe(10);
        expect(at.slice(10)).toEqual([KNOB, BAR, "Open all sections"]);
        const up = w.walk("up");
        expect(repeats(up), names(up).join(" | ")).toBe(0);
        expect(names(up).slice(0, 2)).toEqual([BAR, KNOB]);
        expect(names(up)[names(up).length - 1]).toMatch(/^AI & models/);
        for (const l of [...down, ...up].filter(inList)) checkSeen(l, viewport, `${screen} ${steam}`);
        w.unmount();
      });
    }
  }

  it("the strip shows the bar's own words while the ring is on it, and the knob's five-line words on the knob", () => {
    const w = deckWalk(510, "nearest");
    const down = [w.enter(), ...w.walk("down")];
    const bar = down.find((l) => l.name === BAR)!;
    expect(bar.stripText).toBe(`${BAR}How much memory the AI is holding now. Press A to free it. The next answer then takes longer to start.`);
    expect(down.find((l) => l.name === KNOB)!.stripText).toMatch(/^Keep models loadedHow long the AI stays in memory after an answer\./);
    w.unmount();
  });

  it("the bar is the same stop loaded or not: the route does not depend on what the AI holds", () => {
    const w = deckWalk(430, "nearest");
    const down = names([w.enter(), ...w.walk("down")]);
    expect(down.filter((n) => n === BAR)).toHaveLength(1);
    w.unmount();
  });
});

describe("the bar in its three-part look (plan 110c): still one stop, the taller box clear of the band", () => {
  const GIB = 1024 ** 3;
  const barHeight = (stop: HTMLElement) => (stop.hasAttribute("data-bonsai-memory-bar") ? memorySplitButtonPx() : undefined);
  beforeEach(() => {
    resetFakeDeckyRpc();
    vi.mocked(useQuickAccessVisible).mockReturnValue(true);
    setRpcHandler("get_ollama_memory_in_use", () => ({
      reachable: true,
      loaded_bytes: Math.round(5.9 * GIB),
      waiting: false,
      total_bytes: Math.round(14.5 * GIB),
      free_bytes: Math.round(2.6 * GIB),
      other_bytes: Math.round(6.0 * GIB),
      game_bytes: null,
      game_state: "off",
    }));
  });
  afterEach(() => {
    vi.mocked(useQuickAccessVisible).mockReturnValue(false);
  });

  for (const { screen, viewport } of SCREENS) {
    for (const steam of RULES) {
      it(`${screen}, Steam's rule "${steam}": knob, the three-part bar, Open all, and back Up; no stop twice; the bar ${memorySplitButtonPx()} points tall and on screen`, async () => {
        const w = deckWalk(viewport, steam, true, barHeight);
        await act(async () => {
          for (let i = 0; i < 5; i++) await Promise.resolve();
        });
        expect(w.container.querySelectorAll("[data-bonsai-memory-part]")).toHaveLength(3);
        const down = [w.enter(), ...w.walk("down")];
        const at = names(down);
        expect(repeats(down), at.join(" | ")).toBe(0);
        expect(at.slice(at.indexOf(KNOB))).toEqual([KNOB, BAR, "Open all sections"]);
        const bar = down.find((l) => l.name === BAR)!;
        expect(bar.bottom - bar.top).toBe(memorySplitButtonPx());
        const up = w.walk("up");
        expect(repeats(up), names(up).join(" | ")).toBe(0);
        expect(names(up).slice(0, 2)).toEqual([BAR, KNOB]);
        for (const l of [...down, ...up].filter(inList)) checkSeen(l, viewport, `${screen} ${steam} (three-part bar)`);
        w.unmount();
      });
    }
  }
});

describe("with the AI on a PC there is no bar", () => {
  for (const { screen, viewport } of SCREENS) {
    it(`${screen}: the knob is the last stop, Down from it goes to Open all and Up comes back to it; the bar is never drawn`, () => {
      const w = deckWalk(viewport, "nearest", false);
      expect(w.container.querySelector("[data-bonsai-memory-bar]")).toBeNull();
      const down = [w.enter(), ...w.walk("down")];
      expect(names(down)).not.toContain(BAR);
      expect(names(down).slice(-2)).toEqual([KNOB, "Open all sections"]);
      const up = w.walk("up");
      expect(up[0]!.name).toBe(KNOB);
      for (const l of [...down, ...up].filter(inList)) checkSeen(l, viewport, screen);
      w.unmount();
    });
  }
});

describe("the Search tab's 'free memory' result", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetFakeDeckyRpc();
    resetSearchJump();
    resetBonsaiSettingJump();
    registerSearchTabSwitch(() => closeAllFoldedSections());
  });
  afterEach(() => {
    resetBonsaiSettingJump();
    vi.useRealTimers();
  });

  for (const onDeck of [true, false]) {
    it(`with the AI ${onDeck ? "on this Deck: Connection tuning opens and Steam's ring lands on the bar" : "on a PC: there is no bar, so the ring lands on Connection tuning's line"}`, () => {
      const [entry] = matchBonsaiSettings("free memory");
      expect(entry!.label).toBe(BAR);
      const view = render(<OllamaTab {...ollamaProps()} ollamaLocalOnDeck={onDeck} />);
      act(() => void startBonsaiSettingJump(entry!, { word: "free memory", game: null, matchKey: `bonsai:${BAR}` }));
      act(() => void vi.advanceTimersByTime(1000));
      expect(isSectionOpen(OLLAMA_FOLD_TAB, SECTION_IDS, "tuning")).toBe(true);
      const ring = steamRingHolder(view.container.ownerDocument);
      if (onDeck) expect(ring?.hasAttribute("data-bonsai-memory-bar")).toBe(true);
      else expect(ring?.getAttribute("data-bonsai-fold-line")).toBe("tuning");
    });
  }
});
