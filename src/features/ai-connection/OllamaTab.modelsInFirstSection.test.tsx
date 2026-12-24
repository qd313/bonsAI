/**
 * Title: "AI models" lives in the Ollama tab's first section, "AI & models" (plan 107 lane M2, board 6 tab 5)
 *
 * Purpose: Pin the maintainer's pick at the level the Deck shows it: the tab has four sections, not five; the first
 *          one is called "AI & models" and holds the one "AI models" button (its name, the licence level, an arrow),
 *          with the AI on this Deck (in Browse models' old place, under Update) and with the AI on a PC (after the
 *          connection row, where no way into the box was before). The real tab is walked with the D-pad the way Steam
 *          calls it (the move handlers first, then Steam's own step along the column), with Steam's own scroll on focus
 *          modelled three ways, bounded, no stop twice: down the whole tab and back up, with every section open, every
 *          section closed, and only the first open as on a first visit. Up from the floating Open all button lands on
 *          the tab's new last control. A on "AI models" opens the box; the box closing rebuilds the tab, so the test
 *          unmounts and mounts a new tab between the press and the return, and the ring comes back to the new button.
 *          Four more states are walked the same way: an update running on the Deck (Cancel, AI models, the
 *          connection line), the AI on a PC with PCs found on the network listed, the AI on a PC with one saved
 *          PC, and the AI on a PC with no address typed (Test connection greyed).
 *
 * Used for: OllamaTab.tsx, OllamaWhereAiRunsSection.tsx, OllamaLocalSetupBlock.tsx, OllamaModelsButton.tsx,
 *           useOllamaTabFocus.ts, ollamaTabFolds.ts.
 *
 * Does not: open a real Steam box (the harness's showModal draws nothing); "Update Ollama?" is pinned by
 *           OllamaWhereAiRunsSection.updateAsksFirst.test.tsx.
 */
import { act, cleanup, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable, steamTransferTo } = await import("../../test-harness/steamRing");
  /* Steam's switch row: a stop of its own that keeps the move handlers it is given, as Decky's ToggleField does. */
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _checked, onChange: _onChange, description: _d, disabled: _x, ...rest } = p;
    return <SteamRingFocusable {...rest} focusable aria-label={stubs.wordsOf(label)} data-decky-ui="ToggleField" />;
  };
  /*
   * Steam's text field: one stop (the input), its move handlers on it, and a nav node that lands on it (the shape
   * OllamaWhereAiRunsSection.findLanUp.test.tsx draws). The generic stub draws no input, which hid the PC address box
   * from every walk here; the Deck walks it (plan 109 block P).
   */
  const TextField = (p: Record<string, unknown>) => {
    const holder = p.navRef as { current: unknown } | undefined;
    return (
      <input
        aria-label="PC address"
        data-decky-ui="TextField"
        tabIndex={0}
        value={String(p.value ?? "")}
        onChange={() => {}}
        ref={(el) => {
          if (!el) return;
          const nav: Record<string, unknown> = {};
          for (const [k, v] of Object.entries(p)) if (/^onMove/.test(k)) nav[k] = v;
          (el as unknown as { __nav: unknown }).__nav = nav;
          if (holder) holder.current = { TakeFocus: () => (steamTransferTo(el), true) };
        }}
      />
    );
  };
  return { ...stubs, Focusable: SteamRingFocusable, ToggleField, TextField };
});

import { OllamaTab, type OllamaTabProps } from "./OllamaTab";
import { ollamaProps } from "../../test-harness/ringTestProps";
import { resetFoldedTabsForTests, setAllSections, toggleSection } from "../folded-tabs/foldedTabsStore";
import { OLLAMA_FOLD_TAB, OLLAMA_SECTIONS } from "./ollamaTabFolds";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { stripHeightFor } from "../folded-tabs/foldedTabs";
import { walkFoldedTab, type FoldedLanding } from "../../test-harness/foldedTabWalk";
import type { SteamFocusScroll } from "../../test-harness/tabBodyWalk";
import { steamRingHolder } from "../../test-harness/steamRing";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import {
  captureOllamaTabLocalSnapshot,
  clearOllamaTabLocalSurvival,
  registerOllamaTabLocalGetter,
  unregisterOllamaTabLocalGetter,
} from "./ollamaTabLocalSurvival";
import {
  peekModalReturnFocus,
  resetModalReturnFocusRegistry,
  restoreModalReturnFocus,
} from "../../shared/dpad/modalReturnFocusRegistry";

const DECK_PANE = 430;
const RULES: SteamFocusScroll[] = ["nearest", "centerIfHidden", "center"];
const TAIL = 120;
const MODELS = "AI models";
const LEVEL = "Open source only (recommended)";
/* Every section, by id, whichever list the tab has: the store closes or opens them all. */
const ALL = ["where", "kb", "reply", "tuning", "models"];

type State = { label: string; over: Partial<OllamaTabProps> };
const STATES: State[] = [
  { label: "the AI on this Deck", over: { ollamaLocalOnDeck: true } },
  { label: "the AI on a PC", over: { ollamaLocalOnDeck: false, ollamaIp: "192.168.1.20", effectiveOllamaPcIp: "192.168.1.20" } },
];

function walk(steam: SteamFocusScroll, over: Partial<OllamaTabProps> = {}) {
  return walkFoldedTab({
    tabId: OLLAMA_FOLD_TAB,
    tab: <OllamaTab {...ollamaProps()} {...over} />,
    viewport: DECK_PANE,
    steam,
    stripHeight: stripHeightFor,
    tail: TAIL,
  });
}

const names = (landings: FoldedLanding[]) => landings.map((l) => l.name);
const repeats = (landings: FoldedLanding[]) => landings.length - new Set(landings.map((l) => l.stop)).size;
const lineName = (n: string) => n.split(" section")[0];
const modelsButtons = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>(`button[aria-label="${MODELS}"]`));

beforeEach(() => {
  resetFoldedTabsForTests();
  resetNavFocusRegistry();
  resetModalReturnFocusRegistry();
  resetFakeDeckyRpc();
  resetSettingsLoadedSignalForTests();
  clearOllamaTabLocalSurvival();
});
afterEach(() => {
  cleanup();
  clearOllamaTabLocalSurvival();
});

const flush = () => act(async () => new Promise<void>((r) => setTimeout(r, 0)));
const CANCEL = "Cancel local Ollama setup";
const TEST = "Test connection to Ollama";
const FIND = "Find Ollama on LAN via mDNS";
const SAVE = "Save current PC address as quick host";
const ADDRESS = "PC address";
const RUN = "Run AI on this Deck";
const START = "Start the AI with the Deck";
/** The stops of the first section in a walk: everything before the Knowledge base line. */
const firstSection = (order: string[]) => order.slice(0, order.findIndex((n) => lineName(n) === "Knowledge base (offline)"));
/** The first section's stops on the way up: everything after the Knowledge base line. */
const firstSectionUp = (back: string[]) => back.slice(back.findIndex((n) => lineName(n) === "Knowledge base (offline)") + 1);

/** The tab drawn as it comes back after a rebuild with PCs found on the network (the tab's own survival snapshot). */
function withFoundPcs() {
  registerOllamaTabLocalGetter(() => ({
    connectionStatus: { reachable: true, version: "0.40.2", models: ["a:1"] },
    mdnsHosts: [
      { label: "Desk PC", host: "192.168.1.30", port: 11434, verified: true },
      { label: "Laptop", host: "192.168.1.31", port: 11434 },
    ],
    mdnsDiscoveryMessage: "Found 2 computers running Ollama.",
    localInstallMenuOpen: false,
  }));
  captureOllamaTabLocalSnapshot();
  unregisterOllamaTabLocalGetter();
}

describe("the Ollama tab's sections", () => {
  it("are four, the first called AI & models; the AI models line is gone", () => {
    expect(OLLAMA_SECTIONS.map((s) => s.title)).toEqual([
      "AI & models",
      "Knowledge base (offline)",
      "Reply style",
      "Connection tuning",
    ]);
  });

  for (const s of STATES) {
    it(`with ${s.label}: the tab draws four section lines, and the one AI models button sits inside the first`, () => {
      setAllSections(OLLAMA_FOLD_TAB, ALL, true);
      const w = walk("nearest", s.over);
      const lines = Array.from(w.container.querySelectorAll<HTMLElement>(".bonsai-fold-line"));
      expect(lines.map((l) => l.querySelector(".bonsai-fold-line__name")?.textContent)).toEqual(OLLAMA_SECTIONS.map((x) => x.title));
      const buttons = modelsButtons(w.container);
      expect(buttons).toHaveLength(1);
      expect(buttons[0]!.closest("[data-bonsai-fold-section]")?.getAttribute("data-bonsai-fold-section")).toBe("where");
      /* As drawn: its name, the licence level beside it, then an arrow. */
      expect(buttons[0]!.textContent).toBe(`${MODELS}${LEVEL}›`);
      w.unmount();
    });
  }

  it("with the AI on this Deck the button is where Browse models was, and Browse models is gone", () => {
    setAllSections(OLLAMA_FOLD_TAB, ALL, true);
    const w = walk("nearest", STATES[0]!.over);
    expect(w.container.querySelector('[aria-label="Browse and pull Ollama models"]')).toBeNull();
    expect(w.container.textContent).not.toContain("Browse models");
    w.unmount();
  });

  it("the button follows the chosen licence", () => {
    setAllSections(OLLAMA_FOLD_TAB, ALL, true);
    const w = walk("nearest", { modelPolicyTier: "open_weight" });
    expect(modelsButtons(w.container)[0]!.textContent).toBe(`${MODELS}Also try open-weight models›`);
    w.unmount();
  });
});

describe("the Ollama tab walked with the D-pad", () => {
  for (const s of STATES) {
    for (const steam of RULES) {
      it(`with ${s.label}, every section open, Steam's rule "${steam}": Down passes AI models once inside the first section, ends on Open all; Up comes back from Keep models loaded; no stop twice`, () => {
        setAllSections(OLLAMA_FOLD_TAB, ALL, true);
        const w = walk(steam, s.over);
        const down = [w.enter(), ...w.walk("down")];
        const order = names(down);
        expect(repeats(down), order.join(" | ")).toBe(0);
        expect(lineName(order[0]!)).toBe("AI & models");
        const at = order.indexOf(MODELS);
        const kbLine = order.findIndex((n) => lineName(n) === "Knowledge base (offline)");
        expect(at, order.join(" | ")).toBeGreaterThan(2);
        expect(at, order.join(" | ")).toBeLessThan(kbLine);
        expect(order.filter((n) => n === MODELS)).toHaveLength(1);
        if (s.over.ollamaLocalOnDeck) {
          /* In Browse models' place: under Update (Install, with nothing answering yet), above the connection line. */
          expect(order[at - 1]).toBe("Install Ollama on this Deck");
          expect(at + 2).toBe(kbLine);
        } else {
          /* After the connection row, the section's last stop. */
          expect(order[at - 1]).toMatch(/Test connection|Find Ollama on LAN/);
          expect(at + 1).toBe(kbLine);
        }
        /* The tab's last control is Keep models loaded now; Down once more reaches the floating button. */
        expect(order[order.length - 1]).toBe("Close all sections");
        const lastControl = down[down.length - 2]!;
        expect(lastControl.stop.closest("[data-bonsai-fold-section]")?.getAttribute("data-bonsai-fold-section")).toBe("tuning");
        const up = w.walk("up");
        const back = names(up);
        expect(repeats(up), back.join(" | ")).toBe(0);
        /* Up from Open all: the tab's new last control, the one Down came from. */
        expect(up[0]!.stop).toBe(lastControl.stop);
        expect(back.filter((n) => n === MODELS)).toHaveLength(1);
        expect(lineName(back[back.length - 1]!)).toBe("AI & models");
        /*
         * Up through the first section is Down's order turned round, every stop in it. With the AI on a PC, Down from
         * the second switch went straight to Test connection, past the Save row and the PC address box that Up visits
         * (Deck, plan 109 block P, P109-PC1-PC-DOWN-WALK-01): now Down names them too, in the order on screen.
         */
        const downFirst = order.slice(0, kbLine);
        const kbUp = back.findIndex((n) => lineName(n) === "Knowledge base (offline)");
        const upFirst = back.slice(kbUp + 1);
        if (!s.over.ollamaLocalOnDeck) expect(downFirst.slice(1), order.join(" | ")).toEqual([RUN, START, SAVE, ADDRESS, TEST, MODELS]);
        expect(upFirst).toEqual([...downFirst].reverse());
        expect(upFirst[0]).toBe(s.over.ollamaLocalOnDeck ? order[at + 1] : MODELS);
        w.unmount();
      });
    }

    it(`with ${s.label}, every section closed: four lines then Open all; Up from Open all lands on the Connection tuning line and walks the lines back`, () => {
      setAllSections(OLLAMA_FOLD_TAB, ALL, false);
      const w = walk("centerIfHidden", s.over);
      const down = [w.enter(), ...w.walk("down")];
      expect(names(down).map(lineName)).toEqual(["AI & models", "Knowledge base (offline)", "Reply style", "Connection tuning", "Open all"]);
      expect(repeats(down)).toBe(0);
      const up = w.walk("up");
      expect(names(up).map(lineName)).toEqual(["Connection tuning", "Reply style", "Knowledge base (offline)", "AI & models"]);
      w.unmount();
    });

    it(`with ${s.label}, only the first section open (a first visit): Down reaches AI models inside it, then the next lines; Up comes back the same way`, () => {
      setAllSections(OLLAMA_FOLD_TAB, ALL, false);
      toggleSection(OLLAMA_FOLD_TAB, OLLAMA_SECTIONS.map((x) => x.id), "where");
      const w = walk("nearest", s.over);
      const down = [w.enter(), ...w.walk("down")];
      const order = names(down);
      expect(repeats(down), order.join(" | ")).toBe(0);
      expect(order).toContain(MODELS);
      expect(order.slice(-4).map(lineName)).toEqual(["Knowledge base (offline)", "Reply style", "Connection tuning", "Open all"]);
      const up = w.walk("up");
      const back = names(up);
      expect(repeats(up), back.join(" | ")).toBe(0);
      expect(lineName(back[0]!)).toBe("Connection tuning");
      expect(back).toContain(MODELS);
      expect(lineName(back[back.length - 1]!)).toBe("AI & models");
      w.unmount();
    });
  }
});

describe("four more states, walked with Steam's scroll, bounded, no stop twice", () => {
  for (const steam of RULES) {
    it(`an update running on the Deck, Steam's rule "${steam}": Cancel, then AI models, then the connection line, and back up the same way`, async () => {
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.40.2", models: ["a:1"] }));
      setRpcHandler("get_local_ollama_setup_status", () => ({ phase: "running", stage: "install", profile: "update_installed", accepted: true }));
      markSettingsLoaded();
      setAllSections(OLLAMA_FOLD_TAB, ALL, true);
      const w = walk(steam, STATES[0]!.over);
      await flush();
      await flush();
      expect(w.container.querySelector(`[aria-label="${CANCEL}"]`)).not.toBeNull();
      const down = [w.enter(), ...w.walk("down")];
      const order = names(down);
      expect(repeats(down), order.join(" | ")).toBe(0);
      expect(firstSection(order).slice(1)).toEqual(["Run AI on this Deck", "Start the AI with the Deck", CANCEL, MODELS, TEST]);
      const up = w.walk("up");
      const back = names(up);
      expect(repeats(up), back.join(" | ")).toBe(0);
      expect(firstSectionUp(back)).toEqual([TEST, MODELS, CANCEL, "Start the AI with the Deck", "Run AI on this Deck", order[0]]);
      w.unmount();
    });

    it(`the AI on a PC with found PCs listed, Steam's rule "${steam}": Down stops on each found PC's Use between Test connection and AI models; Up comes back the same way`, async () => {
      withFoundPcs();
      markSettingsLoaded();
      setAllSections(OLLAMA_FOLD_TAB, ALL, true);
      const w = walk(steam, STATES[1]!.over);
      await flush();
      /* The found PCs are on screen, between the connection row and AI models. */
      expect(w.container.textContent).toContain("Found on LAN (mDNS)");
      expect(w.container.textContent).toContain("Use Desk PC");
      const down = [w.enter(), ...w.walk("down")];
      const order = names(down);
      expect(repeats(down), order.join(" | ")).toBe(0);
      /* Every control once, in the order on screen: the found PCs sit between the connection row and AI models. */
      const downFirst = firstSection(order);
      expect(downFirst.slice(1), order.join(" | ")).toEqual([RUN, START, SAVE, ADDRESS, TEST, "Use Desk PC", "Use Laptop", MODELS]);
      expect(order[order.length - 1]).toBe("Close all sections");
      const up = w.walk("up");
      const back = names(up);
      expect(repeats(up), back.join(" | ")).toBe(0);
      expect(firstSectionUp(back)).toEqual([...downFirst].reverse());
      w.unmount();
    });

    it(`the AI on a PC with one saved PC, Steam's rule "${steam}": Down stops on the saved PC's button between the second switch and the Save row; Up comes back the same way`, () => {
      setAllSections(OLLAMA_FOLD_TAB, ALL, true);
      const w = walk(steam, { ...STATES[1]!.over, namedOllamaHosts: [{ label: "Desk PC", host: "192.168.1.30" }] });
      expect(w.container.textContent).toContain("Saved Ollama hosts (LAN)");
      const down = [w.enter(), ...w.walk("down")];
      const order = names(down);
      expect(repeats(down), order.join(" | ")).toBe(0);
      /* The saved PCs' row sits above the Save row, so Down names it first; Down skipped it before plan 109 lane PC1. */
      const downFirst = firstSection(order);
      expect(downFirst.slice(1), order.join(" | ")).toEqual([RUN, START, "Desk PC", SAVE, ADDRESS, TEST, MODELS]);
      const up = w.walk("up");
      const back = names(up);
      expect(repeats(up), back.join(" | ")).toBe(0);
      expect(firstSectionUp(back)).toEqual([...downFirst].reverse());
      w.unmount();
    });

    it(`the AI on a PC with no address typed, Steam's rule "${steam}": Down passes the Save row, the address box and Find LAN to AI models; Up comes back the same way`, () => {
      setAllSections(OLLAMA_FOLD_TAB, ALL, true);
      const w = walk(steam, { ollamaLocalOnDeck: false, ollamaIp: "", effectiveOllamaPcIp: "" });
      const down = [w.enter(), ...w.walk("down")];
      const order = names(down);
      expect(repeats(down), order.join(" | ")).toBe(0);
      /* Test connection is greyed with no address, so the row's stop is Find LAN beside it. */
      const downFirst = firstSection(order);
      expect(downFirst.slice(1), order.join(" | ")).toEqual([RUN, START, SAVE, ADDRESS, FIND, MODELS]);
      const up = w.walk("up");
      const back = names(up);
      expect(repeats(up), back.join(" | ")).toBe(0);
      expect(firstSectionUp(back)).toEqual([...downFirst].reverse());
      w.unmount();
    });
  }
});

describe("A on AI models opens the box; the ring comes back to it when the box closes", () => {
  for (const s of STATES) {
    it(`with ${s.label}: the press opens the box at once, and after the tab is rebuilt the ring lands on the new AI models button`, () => {
      setAllSections(OLLAMA_FOLD_TAB, ALL, true);
      const openHub = vi.fn();
      const first = walk("nearest", { ...s.over, onOpenOllamaModelsHub: openHub });
      const down = [first.enter(), ...first.walk("down")];
      const onModels = down.find((l) => l.name === MODELS)!;
      expect(onModels).toBeTruthy();
      act(() => void fireEvent.click(onModels.stop));
      expect(openHub).toHaveBeenCalledTimes(1);
      expect(peekModalReturnFocus()).toBe("ollama-models-hub");
      /* Closing a Decky box rebuilds the tab behind it. */
      first.unmount();
      const second = walk("nearest", { ...s.over, onOpenOllamaModelsHub: openHub });
      let landed = false;
      act(() => void (landed = restoreModalReturnFocus()));
      expect(landed).toBe(true);
      const ring = steamRingHolder(second.container.ownerDocument);
      expect(ring?.closest("[data-bonsai-fold-section]")?.getAttribute("data-bonsai-fold-section")).toBe("where");
      expect(ring && (ring.matches(`[aria-label="${MODELS}"]`) || ring.querySelector(`[aria-label="${MODELS}"]`))).toBeTruthy();
      second.unmount();
    });
  }
});
