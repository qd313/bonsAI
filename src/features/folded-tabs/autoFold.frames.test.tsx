/**
 * Title: "Open sections as you walk": the ringed row read once a frame, as the Deck's recorder reads it (plan 106, lane F1)
 * Purpose: Pin row P105-SECTIONS-AUTO-01's glide check at the level the Deck measures it: after a landing that opens or
 *          closes a section above the ring, the ringed row's top, read at every frame for 300 ms, stays within 2 px of
 *          where the landing left it. On the Deck (plan105-P105-SECTIONS-AUTO-01-d3b.json) Up onto "Use local knowledge
 *          base" reopened Where AI runs above the ring; about 38 ms later the section drew its late status line ("The
 *          startup entry exists but is not turned on.", one line, 20.8 px there), and the row dropped by that much for
 *          7 frames until the late look caught it at about 150 ms. Here every reply from the back end takes 38 ms, as
 *          there, so a section that opens draws its late lines as it did on the Deck, and the frames show it.
 * Used for: holdTabBodyStop and keepHeldStop (src/shared/dpad/useTabBodyFocusScroll.ts), autoFold.ts.
 * Does not: Know the Deck's real heights (the walk's flow model: a line of words is 16 px). Model a ResizeObserver: one
 *           made in the plugin's own window is not driven by the panel's frames (panelFrames.ts says why), so the test
 *           setup's stand-in, which never fires, is the Deck's case.
 */
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { call } from "@decky/api";
import { Router } from "@decky/ui";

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

import type { FoldedLanding, FoldedTabWalk } from "../../test-harness/foldedTabWalk";
import { BOUND, DECK_PANE, OLLAMA_CASE, SETTINGS_CASE, resetAutoFoldWalk, switchOn, walk, type TabCase } from "../../test-harness/autoFoldWalk";
import { dispatchFakeRpc, ragCorpusStatusFixture, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { framesOff, readEachFrame, settle } from "../../test-harness/panelFrames";

/** How long a reply from the back end took on the Deck: the late status line came in at about 38 ms. */
const REPLY_MS = 38;
/** The Deck's own late line under "Start the AI with the Deck" (the picture beside the evidence file). */
const LATE_LINE = "The startup entry exists but is not turned on.";
/** How long each landing is read, as the Deck check reads it ("every frame, and at 300 ms"). */
const READ_MS = 300;
/** The most the ringed row may move from where the landing left it, at any frame. */
const LIMIT_PX = 2;

const mockedCall = call as unknown as Mock<(method: string, ...args: unknown[]) => Promise<unknown>>;

beforeEach(() => {
  resetAutoFoldWalk();
  vi.useFakeTimers();
  /* Every reply arrives REPLY_MS after its call, as from the Deck's back end. */
  mockedCall.mockImplementation(
    (method: string, ...args: unknown[]) => new Promise((done) => setTimeout(done, REPLY_MS)).then(() => dispatchFakeRpc(method, args)),
  );
  setRpcHandler("get_ollama_local_autostart_status", () => ({ installed: true, enabled: false, running: true, reason: LATE_LINE }));
  /*
   * The library installed, as on the Deck ("Update knowledge base"): a knowledge section that opens reads "Not
   * installed" until its status comes back, then its installed lines, a block of another height.
   */
  setRpcHandler("get_rag_corpus_status", () =>
    ragCorpusStatusFixture({
      installed: true,
      corpus_version: "2026.11.10",
      game_count: 120,
      corpus_path: "/home/deck/.bonsai/rag/strategy.sqlite",
      use_local_knowledge_base: true,
      embeddings_populated: true,
    }),
  );
});
afterEach(() => {
  cleanup();
  mockedCall.mockImplementation((method: string, ...args: unknown[]) => dispatchFakeRpc(method, args));
  vi.useRealTimers();
});

/** Press `direction` until the ring lands on `name`; throws if it never does. */
function pressUntil(w: FoldedTabWalk, direction: "down" | "up", name: string): FoldedLanding {
  for (let i = 0; i < BOUND; i++) {
    const l = w.press(direction);
    if (!l) break;
    if (l.name === name) return l;
  }
  throw new Error(`never landed on ${name} going ${direction}`);
}

/**
 * The landing on `name` walking `direction`, as the Deck made it: the walk reaches the stop, goes back one, lets every
 * reply and timer settle (the Deck's presses were 0.45 to 0.7 s apart), then presses again; the row is then read at
 * every frame for `readMs`. `base` is its top as the landing left it. `beforePress` runs just before that press.
 */
async function landAndRead(
  t: TabCase,
  direction: "down" | "up",
  name: string,
  { readMs = READ_MS, beforePress }: { readMs?: number; beforePress?: (w: FoldedTabWalk) => void } = {},
) {
  switchOn();
  const w = walk(t, DECK_PANE, "nearest");
  w.enter();
  if (direction === "up") w.walk("down", BOUND);
  pressUntil(w, direction, name);
  w.press(direction === "up" ? "down" : "up");
  await settle();
  beforePress?.(w);
  const landing = w.press(direction);
  expect(landing?.name).toBe(name);
  const l = landing!;
  const base = l.stop.getBoundingClientRect().top;
  /* How far the pane was from the page's end as the landing left it (0: at its end). */
  const endGap = w.contentHeight() - DECK_PANE - w.scrollTop();
  const readings = await readEachFrame(readMs, () => l.stop.getBoundingClientRect().top);
  return { w, l, base, endGap, readings };
}

describe("the ringed row read at every frame after a landing that changes a section above it", () => {
  it("Up onto Use local knowledge base: Where AI runs reopens above and draws its late status line; the row never moves", async () => {
    const { w, l, base, readings } = await landAndRead(OLLAMA_CASE, "up", "Use local knowledge base");
    expect(Math.abs(l.held), "Where AI runs opened above the ring and the row was held").toBeGreaterThan(1);
    /* The late line did come in during the frames read, above the row. */
    const where = w.container.querySelector<HTMLElement>('[data-bonsai-fold-section="where"]')!;
    expect(where.textContent).toContain(LATE_LINE);
    expect(framesOff(readings, base, LIMIT_PX)).toEqual([]);
    w.unmount();
  });

  /* The other landings the Deck measured (plan105-P105-SECTIONS-AUTO-01.json), and Up onto Reply style (4 px there). */
  const others: [TabCase, "down" | "up", string][] = [
    [OLLAMA_CASE, "down", "Keep models loaded"],
    [OLLAMA_CASE, "up", "Custom timeouts"],
    [OLLAMA_CASE, "up", "Reply style"],
    [SETTINGS_CASE, "down", "AI voice & personality"],
    [SETTINGS_CASE, "down", "Character"],
  ];
  for (const [t, direction, name] of others) {
    it(`${t.name}, ${direction} onto ${name}: the row never moves`, async () => {
      const { w, base, readings } = await landAndRead(t, direction, name);
      expect(framesOff(readings, base, LIMIT_PX)).toEqual([]);
      w.unmount();
    });
  }

  it("at the tab's end, a late change that makes the page shorter above the ring: the row never moves, for the hold's whole 1.5 s", async () => {
    /*
     * Settings, Down onto Clear cache..., the tab's last control: AI voice & personality closes above (a hold) and the
     * pane sits at the page's end. A block of words above the ring in the Data section goes away when a reply comes in
     * (a section redrawing shorter). The browser pulls the pane back to the page's new end at once, which alone keeps the
     * row in place on screen; turning the pane again for the same change would push the row down (the second opinion).
     */
    let block: HTMLElement | null = null;
    const { w, l, base, endGap, readings } = await landAndRead(SETTINGS_CASE, "down", "Clear cache...", {
      readMs: 1500,
      beforePress: (walking) => {
        block = document.createElement("div");
        block.textContent = "A late line of words that goes away once the reply comes in, three lines of the walk's model, about 48 px.";
        walking.container.querySelector('[data-bonsai-fold-section="data"] .bonsai-fold-body')!.prepend(block);
        setTimeout(() => block?.remove(), REPLY_MS);
      },
    });
    expect(Math.abs(l.held), "a section closed above the ring and the row was held").toBeGreaterThan(1);
    expect(endGap, "the landing left the pane at the page's end").toBeCloseTo(0, 5);
    expect(block!.isConnected, "the block went away during the frames read").toBe(false);
    expect(framesOff(readings, base, LIMIT_PX)).toEqual([]);
    w.unmount();
  });

  it("a press before the late line comes in: the line is left to the plan, the plugin turns nothing for the old landing", async () => {
    switchOn();
    const w = walk(OLLAMA_CASE, DECK_PANE, "nearest");
    w.enter();
    w.walk("down", BOUND);
    pressUntil(w, "up", "Use local knowledge base");
    w.press("down");
    await settle();
    expect(w.press("up")?.name).toBe("Use local knowledge base");
    /* The next press comes before the reply that draws Where AI runs' late line. */
    expect(w.press("up")).not.toBeNull();
    const scroll = w.scrollTop();
    const scrolls = await readEachFrame(READ_MS, () => w.scrollTop());
    const where = w.container.querySelector<HTMLElement>('[data-bonsai-fold-section="where"]')!;
    expect(where.textContent).toContain(LATE_LINE);
    expect(scrolls.every((s) => s === scroll)).toBe(true);
    w.unmount();
  });

  it("a landing that holds a row draws nothing (plan 108a): walking Ollama down and up, no held row slides, though plain page turns are drawn", async () => {
    /*
     * The page turn's drawing (tabTurnMotion.ts) with a stand-in for the element's own animate(), which jsdom lacks.
     * The pane's own `scroll` event is sent straight after every press and at every frame read, so a drawing that was
     * asked for would start. Presses 0.6 s apart, as on the Deck. Some held landings here also turn the page by the
     * plan's own step (Down onto Keep models loaded, Up onto Custom timeouts: 137.6 px), the case the rule is for.
     * The test setup's Steam has a game running, which holds every drawing still: here nothing runs.
     */
    const originalRunningApp = Router.MainRunningApp;
    (Router as { MainRunningApp: unknown }).MainRunningApp = null;
    const proto = HTMLElement.prototype as { animate?: unknown };
    let drawings = 0;
    proto.animate = () => {
      drawings += 1;
      return { cancel: () => {}, onfinish: null, oncancel: null };
    };
    try {
      switchOn();
      const w = walk(OLLAMA_CASE, DECK_PANE, "nearest");
      const pane = w.container.querySelector<HTMLElement>("[data-pane]")!;
      const scroll = () => pane.dispatchEvent(new Event("scroll"));
      w.enter();
      const heldTurns: string[] = [];
      const drawnWhileHeld: string[] = [];
      let drawnElsewhere = 0;
      for (const direction of ["down", "up"] as const) {
        for (let i = 0; i < BOUND; i++) {
          const before = drawings;
          const l = w.press(direction);
          if (!l) break;
          scroll();
          const name = `${direction} onto ${l.name}`;
          if (Math.abs(l.held) > 1) {
            const base = l.stop.getBoundingClientRect().top;
            const readings = await readEachFrame(READ_MS, () => {
              scroll();
              return l.stop.getBoundingClientRect().top;
            });
            expect(framesOff(readings, base, LIMIT_PX), name).toEqual([]);
            if (l.pageMoved >= 20) heldTurns.push(name);
            if (drawings > before) drawnWhileHeld.push(name);
          } else {
            drawnElsewhere += drawings - before;
          }
          await settle(600);
        }
      }
      expect(heldTurns.length, "held landings whose own plan also turned the page").toBeGreaterThan(0);
      expect(drawnElsewhere, "the plain page turns were drawn").toBeGreaterThan(0);
      expect(drawnWhileHeld, "held landings drawn sliding").toEqual([]);
      w.unmount();
    } finally {
      Reflect.deleteProperty(proto, "animate");
      (Router as { MainRunningApp: unknown }).MainRunningApp = originalRunningApp;
    }
  });
});
