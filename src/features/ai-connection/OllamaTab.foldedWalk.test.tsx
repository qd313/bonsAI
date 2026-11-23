/**
 * Title: The folded Ollama tab, walked with the D-pad (plan 91 § 2b; plan 92 T0)
 * Purpose: Pin the Deck checks P91-FOLD-OLLAMA, P91-STRIP and P91-FOLD-ALL-BUTTON at the level a test can
 *          reach: the real Ollama tab, every section closed and every section open, walked Down to the end and
 *          back Up a bounded number of presses, the D-pad pressed the way Steam calls it (the move handlers
 *          first, then Steam's own step), Steam's own scroll-into-view modelled three ways. No stop is visited
 *          twice; with every section closed the walk is the four lines (five until plan 107 lane M2 moved AI models
 *          into the first section, "AI & models"); with every section open it stops once
 *          per control; no landing moves the pane more than a third of it; every ringed control is wholly on
 *          screen and, while the strip shows, its bottom edge with its ring sits 6 px or more above the strip's
 *          top. Down from the tab's end (the last line, or the last control with every section open) reaches
 *          the floating button and holds there (plan 93); Up from it comes back. Right from Reply style reaches
 *          the button, A opens every section (it reads Close all), Up returns to Reply style. Closed, the tab is
 *          under one screen of the Deck's own (430 points); with the first section opened, which is how a tab
 *          now starts (plan 105, lane C1), under one and a half.
 *          And Left at every stop (plan 105, lane C5): each moves the ring inside bonsAI or reaches Steam's menu; a
 *          slider steps to its first stop first, and there two Lefts hold and the third goes out.
 * Used for: OllamaTab.tsx and the folded-tabs pieces (src/features/folded-tabs/).
 * Does not: Know the Deck's real heights: foldedTabWalk.tsx lays the stops out by a flow model, and the Deck
 *           walk measures the truth.
 */
import { act, cleanup } from "@testing-library/react";
import { useState } from "react";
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

import { OllamaTab, type OllamaTabProps } from "./OllamaTab";
import { ollamaProps } from "../../test-harness/ringTestProps";
import { resetFoldedTabsForTests, setAllSections, toggleSection } from "../folded-tabs/foldedTabsStore";
import { OLLAMA_FOLD_TAB, OLLAMA_FOLD_TAIL_PX, OLLAMA_SECTIONS } from "./ollamaTabFolds";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { stripHeightFor } from "../folded-tabs/foldedTabs";
import { walkFoldedTab, type FoldedLanding } from "../../test-harness/foldedTabWalk";
import { paintedFrom, worstFoldAllCover } from "../../test-harness/foldAllCover";
import { putSteamRingOn, steamRingHolder, type SteamEl } from "../../test-harness/steamRing";
import type { SteamFocusScroll } from "../../test-harness/tabBodyWalk";
import { leftsDownWalk, steamRingWorld } from "../../test-harness/steamLeftPress";
import type { ReplyVerbosityId } from "../settings/replyVerbosity";
import { ragCorpusStatusFixture, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";

const DECK_PANE = 430;
const MONITOR_PANE = 741;
const RULES: SteamFocusScroll[] = ["nearest", "centerIfHidden", "center"];
const SECTION_IDS = OLLAMA_SECTIONS.map((s) => s.id);
/** The room this tab leaves under its last line (ollamaTabFolds.ts, taller than the folded tabs' 120), not part of "top to bottom". */
const TAIL = OLLAMA_FOLD_TAIL_PX;
/** The plugin's ring on a plain button reaches 4 px outside it (2 px outline, 2 px offset: scopeBase.ts). */
const RING_REACH = 4;

const props = ollamaProps;

function walk(viewport: number, steam: SteamFocusScroll, over: Partial<OllamaTabProps> = {}) {
  return walkFoldedTab({
    tabId: OLLAMA_FOLD_TAB,
    tab: <OllamaTab {...props()} {...over} />,
    viewport,
    steam,
    stripHeight: stripHeightFor,
    tail: TAIL,
  });
}

/** Every landing on screen, clear of the strip, and the pane moved no more than a third at each. */
function checkLandings(landings: FoldedLanding[], viewport: number, label: string) {
  for (const l of landings) {
    expect(l.moved, `${label}: press ${l.press} onto ${l.name}`).toBeLessThanOrEqual(viewport / 3);
    expect(l.top, `${label}: ${l.name} top`).toBeGreaterThanOrEqual(24 - 0.5);
    expect(l.bottom, `${label}: ${l.name} bottom`).toBeLessThanOrEqual(24 + viewport + 0.5);
    if (l.stripTop !== null) {
      expect(l.bottom + RING_REACH + 6, `${label}: ${l.name} clear of the strip`).toBeLessThanOrEqual(l.stripTop);
    }
  }
}

const names = (landings: FoldedLanding[]) => landings.map((l) => l.name);
const repeats = (landings: FoldedLanding[]) => landings.length - new Set(landings.map((l) => l.stop)).size;

beforeEach(() => {
  resetFoldedTabsForTests();
  resetNavFocusRegistry();
});
afterEach(() => cleanup());

describe("the folded Ollama tab, every section closed", () => {
  it("Down from the tab bar walks the four section lines, once each, then the Open all button, and holds there; Up walks every line back", () => {
    setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, false);
    const w = walk(DECK_PANE, "centerIfHidden");
    const down = [w.enter(), ...w.walk("down")];
    expect(names(down).map((n) => n.split(" section")[0])).toEqual([...OLLAMA_SECTIONS.map((s) => s.title), "Open all"]);
    expect(names(down)[OLLAMA_SECTIONS.length]).toBe("Open all sections");
    expect(repeats(down)).toBe(0);
    const up = w.walk("up");
    expect(names(up).map((n) => n.split(" section")[0])).toEqual(OLLAMA_SECTIONS.map((s) => s.title).reverse());
    checkLandings([...down, ...up], DECK_PANE, "closed");
    w.unmount();
  });

  it("fits in one screen of the Deck's own: the last line ends above 430 points", () => {
    setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, false);
    const w = walk(DECK_PANE, "nearest");
    expect(w.contentHeight() - TAIL).toBeLessThan(DECK_PANE);
    w.unmount();
  });

  it("on a first visit only the first section is open, and the tab is under one and a half screens (plan 105, lane C1)", () => {
    const w = walk(DECK_PANE, "nearest");
    const open = Array.from(w.container.querySelectorAll<HTMLElement>('.bonsai-fold-line[data-open="true"]'));
    expect(open.map((el) => el.dataset.bonsaiFoldLine)).toEqual(["where"]);
    expect(w.contentHeight() - TAIL).toBeLessThan(DECK_PANE * 1.5);
    w.unmount();
  });

  it("with AI & models opened after Close all, the tab is under one and a half screens", () => {
    setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, false);
    toggleSection(OLLAMA_FOLD_TAB, SECTION_IDS, "where");
    const w = walk(DECK_PANE, "nearest");
    const open = Array.from(w.container.querySelectorAll<HTMLElement>('.bonsai-fold-line[data-open="true"]'));
    expect(open.map((el) => el.dataset.bonsaiFoldLine)).toEqual(["where"]);
    expect(w.contentHeight() - TAIL).toBeLessThan(DECK_PANE * 1.5);
    w.unmount();
  });
});

describe("A on a closed section line only opens the section", () => {
  it("A on the closed AI & models line (and on Connection tuning) opens the sections and runs no button's action", () => {
    const openHub = vi.fn();
    setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, false);
    const w = walk(DECK_PANE, "nearest", { onOpenOllamaModelsHub: openHub });
    for (const id of ["where", "tuning"]) {
      const line = w.container.querySelector<HTMLElement>(`[data-bonsai-fold-line="${id}"]`) as SteamEl;
      act(() => {
        putSteamRingOn(line);
        (line.__nav?.onOKButton as (() => void) | undefined)?.();
      });
    }
    const open = Array.from(w.container.querySelectorAll<HTMLElement>('.bonsai-fold-line[data-open="true"]'));
    expect(open.map((el) => el.dataset.bonsaiFoldLine)).toEqual(["where", "tuning"]);
    /* The buttons are drawn now, AI models (in the first section) included, and none of them has been pressed. */
    expect(w.container.querySelector('button[aria-label="AI models"]')).not.toBeNull();
    expect(openHub).not.toHaveBeenCalled();
    w.unmount();
  });
});

describe("the folded Ollama tab, every section open", () => {
  for (const viewport of [DECK_PANE, MONITOR_PANE]) {
    for (const steam of RULES) {
      it(`pane ${viewport}, Steam's rule "${steam}": Down stops once per control to the end and Up comes back, each move under a third of the pane, every row clear of the strip`, () => {
        setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, true);
        const w = walk(viewport, steam);
        const down = [w.enter(), ...w.walk("down")];
        expect(repeats(down), names(down).join(" | ")).toBe(0);
        /* Every line, and a control of every section, in order. */
        const order = names(down);
        expect(order[0]).toMatch(/^AI & models/);
        expect(order).toContain("Run AI on this Deck");
        expect(order).not.toContain("Terse mode");
        expect(order).toContain("Set thinking to Off");
        /* The knob, the memory bar under it (plan 108b: the last control with the AI on this Deck), then Down once more onto the floating button (plan 93), where the walk holds. */
        expect(order.slice(-3)).toEqual(["Keep models loaded", "AI in memory", "Close all sections"]);
        expect(order.length).toBeGreaterThanOrEqual(16);
        checkLandings(down, viewport, `${steam} down`);
        const up = w.walk("up");
        expect(repeats(up), names(up).join(" | ")).toBe(0);
        /* Up from the button: the last section is open, so its last control, the one Down came from (plan 106 F1): the memory bar, then the knob. */
        expect(up.slice(0, 2).map((l) => l.name)).toEqual(["AI in memory", "Keep models loaded"]);
        expect(up[up.length - 1]!.name).toMatch(/^AI & models/);
        checkLandings(up, viewport, `${steam} up`);
        w.unmount();
      });
    }
  }

  for (const [steam, onDeck] of RULES.flatMap((s) => [[s, true], [s, false]] as const)) {
    /* With the AI on a PC the Keep models loaded knob is the tab's last row, and its strip is five lines (plan 108b). */
    it(`Steam's rule "${steam}", the AI ${onDeck ? "on this Deck" : "on a PC"}: wherever the walk puts the pane, the Open all button covers no row's words or arrow on view (plan 93)`, () => {
      setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, true);
      const w = walk(DECK_PANE, steam, { ollamaLocalOnDeck: onDeck });
      const pane = { top: 24, bottom: 24 + DECK_PANE, right: 300 };
      const landings = [w.enter(), ...w.walk("down", 80), ...w.walk("up", 80)];
      for (const l of landings) {
        const strip = l.stripTop === null ? 0 : pane.bottom - l.stripTop;
        const c = worstFoldAllCover(w.container, pane, strip);
        expect(c, `press ${l.press} onto ${l.name}: ${c.what}`).toMatchObject({ w: 0, h: 0 });
        /* And the ringed row itself is above the band, never under it. */
        if (!l.stop.closest("[data-bonsai-fold-all]")) {
          expect(l.bottom, `${l.name} above the band`).toBeLessThanOrEqual(paintedFrom(pane.bottom, strip, pane.right));
        }
      }
      w.unmount();
    });
  }

  it("the strip shows each row's own text while the ring is on it, and hides on a section line", () => {
    setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, true);
    const w = walk(MONITOR_PANE, "nearest");
    const seen = new Map<string, string>();
    for (const l of [w.enter(), ...w.walk("down")]) seen.set(l.name, l.stripText);
    expect(seen.has("Terse mode")).toBe(false);
    expect(seen.get("Run AI on this Deck")).toBe("Run AI on this DeckOff: use a PC on your home network. On: AI runs on this device.");
    expect(seen.get("Set thinking to Off")).toBe("ThinkingAnswer straight away. Fastest.");
    expect(seen.get("Use local knowledge base")).toMatch(/Ground Strategy and troubleshooting Asks/);
    expect(seen.get("AI models")).toBe("");
    for (const [name, text] of seen) if (/ section(:|$)/.test(name)) expect(text, name).toBe("");
    w.unmount();
  });

  it("the Keep models loaded knob's strip says what the slider does and what happens while a game runs (plan 108b, board 7 card A)", () => {
    setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, true);
    const w = walk(MONITOR_PANE, "nearest");
    const knob = [w.enter(), ...w.walk("down")].find((l) => l.stop.closest("[data-bonsai-ollama-keepalive-thumb]"));
    expect(knob?.stripText).toBe(
      "Keep models loaded" +
        "How long the AI stays in memory after an answer. Longer means the next answer starts sooner. While a game runs, " +
        "the Deck's own AI is let go about a minute after each answer, and at once when a game starts.",
    );
    expect(knob?.stripText).not.toMatch(/VRAM|prompt/);
    w.unmount();
  });
});

describe("the Reply style slider's four stops, Terse first (plan 93)", () => {
  /** The slider's knob: the Focusable inside the thumb host, the way Steam holds it. */
  const knobOf = (w: ReturnType<typeof walk>) =>
    w.container.querySelector<HTMLElement>("[data-bonsai-reply-verbosity-thumb] > *") as SteamEl;

  it("Terse is the first of four stops: each Right or Left press moves one stop from where the knob stands, and the ends hold", () => {
    setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, true);
    const order: ReplyVerbosityId[] = ["terse", "caveman", "balanced", "detailed"];
    for (let i = 0; i < order.length; i++) {
      const picked: ReplyVerbosityId[] = [];
      const w = walk(DECK_PANE, "nearest", { replyVerbosity: order[i], setReplyVerbosity: (v) => picked.push(v) });
      const knob = knobOf(w);
      act(() => putSteamRingOn(knob));
      act(() => void knob.__nav?.onMoveRight?.());
      act(() => void knob.__nav?.onMoveLeft?.());
      /* At Terse, the first stop, Left steps nothing and so reports nothing: it is a dead end there (plan 105, lane C5). */
      expect(picked, order[i]).toEqual(i === 0 ? [order[1]] : [order[Math.min(3, i + 1)], order[i - 1]]);
      w.unmount();
    }
  });

  it("with every section open and the slider on Terse, Down lands on the slider once, then on Thinking, and no stop twice", () => {
    for (const steam of RULES) {
      setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, true);
      const w = walk(DECK_PANE, steam, { replyVerbosity: "terse" });
      const down = [w.enter(), ...w.walk("down")];
      const labels = names(down);
      expect(repeats(down), `${steam}: ${labels.join(" | ")}`).toBe(0);
      const at = down.findIndex((l) => l.stop.closest("[data-bonsai-reply-verbosity-thumb]"));
      expect(at, labels.join(" | ")).toBeGreaterThan(0);
      expect(down.filter((l) => l.stop.closest("[data-bonsai-reply-verbosity-thumb]"))).toHaveLength(1);
      expect(labels[at + 1], steam).toBe("Set thinking to Off");
      const up = w.walk("up");
      const upLabels = names(up);
      expect(repeats(up), `${steam}: ${upLabels.join(" | ")}`).toBe(0);
      const upAt = up.findIndex((l) => l.stop.closest("[data-bonsai-reply-verbosity-thumb]"));
      expect(upAt, upLabels.join(" | ")).toBeGreaterThanOrEqual(0);
      expect(up[upAt - 1]?.name, steam).toBe("Set thinking to Off");
      w.unmount();
    }
  });

  it("the strip shows the slider's help while the ring is on the knob, and it names the Terse stop", () => {
    setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, true);
    const w = walk(MONITOR_PANE, "nearest");
    const landing = [w.enter(), ...w.walk("down")].find((l) => l.stop.closest("[data-bonsai-reply-verbosity-thumb]"));
    expect(landing?.stripText).toMatch(/^Reply style/);
    expect(landing?.stripText).toMatch(/Terse/);
    expect(landing?.stripText).toMatch(/about 40 words/);
    expect(landing?.stripText).toMatch(/Speed, Strategy and Expert/);
    expect(landing?.stripText).not.toMatch(/Bullet-first vs paragraph depth/);
    w.unmount();
  });
});

describe("the floating Open all button on the Ollama tab", () => {
  it("Right from Reply style puts the ring on it; A opens every section (Close all); Down holds; Up returns to Reply style", () => {
    const w = walk(DECK_PANE, "nearest");
    const line = w.container.querySelector<HTMLElement>('[data-bonsai-fold-line="reply"]') as SteamEl;
    const host = w.container.querySelector<HTMLElement>('[data-bonsai-fold-all="ollama"]') as SteamEl;
    const button = host.querySelector("button")!;
    act(() => {
      putSteamRingOn(line);
      line.__nav?.onMoveRight?.();
    });
    expect(steamRingHolder()).toBe(button);
    act(() => button.click());
    expect(w.container.querySelectorAll('.bonsai-fold-line[data-open="true"]')).toHaveLength(OLLAMA_SECTIONS.length);
    expect(button.textContent).toContain("Close all");
    expect(steamRingHolder()).toBe(button);
    act(() => {
      host.__nav?.onMoveDown?.();
    });
    expect(steamRingHolder()).toBe(button);
    act(() => {
      host.__nav?.onMoveUp?.();
    });
    expect(steamRingHolder()).toBe(w.container.querySelector('[data-bonsai-fold-line="reply"]'));
    w.unmount();
  });

  it("is drawn outside the pane Steam scrolls, so landing on it never scrolls the list", () => {
    const w = walk(DECK_PANE, "nearest");
    const pane = w.container.querySelector("[data-pane]")!;
    expect(pane.contains(w.container.querySelector("[data-bonsai-fold-all]"))).toBe(false);
    w.unmount();
  });
});

export {};

/*
 * Plan 100 lane U: the Knowledge base section's "Lowered notes: N" row and its Clear button sit under the Update /
 * Remove row when the person has ranked notes lower. Clear is one more stop in Steam's own column flow (Remove is
 * Right of Update, so a Down walk passes Update only), and Up from the Reply style line comes back through Clear
 * first (useOllamaTabFocus.ts's hop checks it before the Update / Remove row).
 */
describe("the Knowledge base section with lowered notes (plan 100)", () => {
  const flush = () => act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
  const kbStops = (landings: FoldedLanding[]) =>
    names(landings).filter((n) => /Use local knowledge base|Update knowledge base|Remove|Clear|^Reply style/.test(n));

  beforeEach(() => {
    resetFakeDeckyRpc();
    setRpcHandler("get_rag_corpus_status", () => ragCorpusStatusFixture({ installed: true, corpus_version: "1.0.0" }));
  });
  afterEach(() => resetFakeDeckyRpc());

  for (const steam of RULES) {
    it(`Steam's rule "${steam}": Down walks Update, Clear, then Reply style; Up from Reply style lands on Clear first; no stop twice`, async () => {
      setRpcHandler("list_rag_corpus_demotes", () => ({
        ok: true,
        count: 2,
        notes: [
          { kind: "note", id: 41, downs: 1, reasons: ["wrong_tip"], updated: "" },
          { kind: "tip", id: 7, downs: 1, reasons: ["outdated"], updated: "" },
        ],
      }));
      toggleSection(OLLAMA_FOLD_TAB, SECTION_IDS, "kb");
      const w = walk(DECK_PANE, steam);
      await flush();
      const down = [w.enter(), ...w.walk("down")];
      expect(repeats(down), names(down).join(" | ")).toBe(0);
      expect(kbStops(down)).toEqual([
        "Use local knowledge base",
        "Update knowledge base",
        "Clear",
        expect.stringMatching(/^Reply style/),
      ]);
      checkLandings(down, DECK_PANE, `${steam} down`);
      const up = w.walk("up");
      expect(repeats(up), names(up).join(" | ")).toBe(0);
      expect(kbStops(up)).toEqual([
        expect.stringMatching(/^Reply style/),
        "Clear",
        "Update knowledge base",
        "Use local knowledge base",
      ]);
      checkLandings(up, DECK_PANE, `${steam} up`);
      w.unmount();
    });
  }

  it("with nothing lowered there is no Clear stop: the walk is the one it was", async () => {
    toggleSection(OLLAMA_FOLD_TAB, SECTION_IDS, "kb");
    const w = walk(DECK_PANE, "centerIfHidden");
    await flush();
    const down = [w.enter(), ...w.walk("down")];
    expect(repeats(down)).toBe(0);
    expect(kbStops(down)).toEqual([
      "Use local knowledge base",
      "Update knowledge base",
      expect.stringMatching(/^Reply style/),
    ]);
    const up = w.walk("up");
    expect(kbStops(up)).toEqual([
      expect.stringMatching(/^Reply style/),
      "Update knowledge base",
      "Use local knowledge base",
    ]);
    w.unmount();
  });
});

/* ---- Left out to Steam's menu (plan 105, lane C5, row P105-LEFT-TO-MENU-01) ---- */
/** The Ollama tab with its three sliders holding their own values, as the plugin's settings do. */
function LiveSliders(o: Partial<OllamaTabProps>) {
  const [replyVerbosity, setReplyVerbosity] = useState<ReplyVerbosityId>("balanced");
  const [ollamaKeepAlive, setOllamaKeepAlive] = useState<OllamaTabProps["ollamaKeepAlive"]>("5m");
  return (
    <OllamaTab
      {...props()}
      {...o}
      replyVerbosity={replyVerbosity}
      setReplyVerbosity={setReplyVerbosity}
      ollamaKeepAlive={ollamaKeepAlive}
      setOllamaKeepAlive={setOllamaKeepAlive}
    />
  );
}

describe("Left out to Steam's menu at every stop of the Ollama tab (plan 105, lane C5)", () => {
  for (const steam of RULES) {
    it(`Steam's rule "${steam}": walking Down with every section open, no stop twice, every stop moves the ring or reaches Steam's menu; a slider steps to its first stop first, then two Lefts hold and the third goes out`, () => {
      setAllSections(OLLAMA_FOLD_TAB, SECTION_IDS, true);
      const w = walkFoldedTab({
        tabId: OLLAMA_FOLD_TAB,
        tab: <LiveSliders latencyTimeoutsCustomEnabled />,
        viewport: DECK_PANE,
        steam,
        stripHeight: stripHeightFor,
        tail: TAIL,
      });
      const knob = (stop: HTMLElement, name: string) =>
        stop.closest("[data-bonsai-reply-verbosity-thumb]") ? "Reply style knob" : stop.closest("[data-bonsai-ollama-keepalive-thumb]") ? "Keep loaded knob" : name;
      /* Room for Keep models loaded to step down all its stops before its two holds. */
      const outcomes = leftsDownWalk(w, steamRingWorld, 16, knob);
      const said = outcomes.map(([n, o]) => `${n}: ${o.join(" ")}`).join("\n");
      expect(outcomes.length, said).toBeGreaterThanOrEqual(17);
      for (const [name, o] of outcomes) {
        const last = o[o.length - 1];
        expect(["moved", "out"], `${name} never let the ring go:\n${said}`).toContain(last);
        if (last === "out" && o.length > 1) expect(o.slice(-3), `${name}:\n${said}`).toEqual(["held", "held", "out"]);
      }
      const of = (name: string) => outcomes.find(([n]) => n === name)?.[1].join(" ");
      /* Balanced, then Caveman, then Terse (two steps that do not count), then two holds and out. */
      expect(of("Reply style knob"), said).toBe("held held held held out");
      expect(of("Keep loaded knob"), said).toMatch(/^(held )*held held out$/);
      /* The wait knob of Timeouts, not being edited: the track's left end, a dead end. */
      expect(of("Timeouts"), said).toBe("held held out");
      /* Section lines are Steam's own, out on the first Left, as the Deck measured; Close all goes back to its line. */
      expect(outcomes.filter(([n]) => / section(: |$)/.test(n)).every(([, o]) => o.join(" ") === "out"), said).toBe(true);
      expect(of("Close all sections"), said).toBe("moved");
      w.unmount();
    });
  }
});
