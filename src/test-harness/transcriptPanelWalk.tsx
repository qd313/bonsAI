/**
 * Title: The real chat transcript in the panel's page, walked the way Steam presses the D-pad
 * Purpose: Shared set-up for plan 103 lane F1's walks (the checklist under the Copy icon, and the Show details
 *          strip): the transcript drawn into the page lostFocusPanel.tsx makes, every element given a box in the
 *          order it is drawn inside a pane tall enough that nothing has to scroll, the chips of a Show details
 *          grid laid side by side in one row (or wrapped onto more), Decky's tabindex stamped on the nodes Steam
 *          navigates as each is drawn, no focus events while the page lacks the browser's focus (as on the Deck),
 *          and a bounded walk: no stop twice, no press claimed while the ring stays put, and Steam's ring and the
 *          page's focus on the same stop after every press. Also a stand-in for the dock's suggestion chips, the
 *          question box and the chat's name, Steam's glide after every press on a taller pane (`glideEveryPress`), and
 *          the props of a stopped answer as it looks after leaving its chat and coming back (plan 107 FL).
 * Used for: MainTabChatTranscript.checklistAndDetails.test.tsx, MainTabChatTranscript.checklistAndDetails.test.tsx,
 *           MainTabChatTranscript.summaryNote.test.tsx, MainTabChatTranscript.stoppedAnswer.test.tsx.
 * Solves: One copy of the scaffolding these walks need, so each walk test does not carry its own.
 * Does not: Model Steam's scroll-into-view unless a test asks (`glideEveryPress`): by default the pane holds the
 *           whole turn. The checklist's walk with Steam's scroll modelled is liveTurnFocusGraph.checklistWalk.test.ts.
 *
 * How it works:
 * 1. `drawTranscript` renders the element into a scroll pane inside the page and stamps a tabindex on every
 *    node matching the test's `stamp` selector (Decky does that on the Deck; the stub does not).
 * 2. A stop is an innermost button or tabindex node, in drawn order. Steam's own Up or Down, for a press no
 *    handler claims, is the stop before or after the ringed one in that order.
 * 3. Every press lets the page's queued work run before it returns (the chip ladder hands the ring on to its
 *    open chip a moment after its root takes focus, ContextChipLadder.tsx).
 * 4. `walk` presses one way until the ring stops moving, the limit runs out, or it reaches `until`. A press
 *    claimed while the ring stayed where it was fails the walk: that is a dead press.
 * 5. `transcriptPanelEachTest` registers the per-test hooks: empty registries and a fresh page before, all
 *    taken down after.
 * 6. `glideEveryPress` stretches every drawn row ten times taller and runs `steamGlide` after each press, so a turn
 *    must scroll; `walkOnScreen` is the bounded walk that also checks every landing is on screen.
 */
import type React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect } from "vitest";

import { mountPanelPage, type MoveKey, type PanelNavEl, type PanelPage } from "./lostFocusPanel";
import { DECK_SCREEN, steamGlide, type SteamScrollRule } from "./deckAnswerWalk";
import { registerNavFocus, resetNavFocusRegistry, takeNavFocus } from "../shared/dpad/navFocusRegistry";
import { resetAnswerStopRegistry } from "../shared/dpad/answerStopRegistry";
import { resetStrategyChecklistNavForTests } from "../shared/dpad/strategyChecklistNav";
import { REPLY_STOP_ORDER, registerReplyStop, setReplyStopUnavailable } from "../shared/dpad/replyStopRegistry";
import type { MainTabChatTranscriptProps } from "../features/answer/transcript/MainTabChatTranscript";
import type { TransparencySnapshot } from "../types/inputTransparency";

/** The innermost nodes Steam navigates: buttons, and the nodes Decky gives a tabindex. */
const STEAM_NODE = "button, [tabindex]";
/** Height of every element's box; elements are stacked in drawn order. */
const ROW_HEIGHT = 4;
/** Tall enough that a whole turn fits, so no press ever has to scroll the pane. */
const PANE_HEIGHT = 4000;
/** Width of one chip in a Show details grid, so a row of them sits side by side. */
const CHIP_WIDTH = 60;

/** How the Show details chips are laid out: `chipsPerRow` wraps them onto more rows (default: one row). */
export interface ChipLayout {
  chipsPerRow?: number;
}

/**
 * `@decky/ui` for these walks, for a test's `vi.mock` factory: the shared stubs, with Steam's Focusable and Button
 * modelled on the panel's page (their move handlers kept, their `navRef` a transfer).
 */
export async function panelDeckyUi(): Promise<Record<string, unknown>> {
  const stubs = await import("./fakeDeckyUi");
  const { withPanelNav } = await import("./lostFocusPanel");
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable), Button: withPanelNav(stubs.Button) };
}

export interface TranscriptWalk {
  /** Every stop, in drawn order. */
  stops(): HTMLElement[];
  /** The test's name for a stop (or the stop's label, or its words). */
  nameOf(el: HTMLElement | null): string;
  /** The stop of that name; fails the test when there is none. */
  byName(name: string): HTMLElement;
  /** Steam's ring onto the named stop by its own move. */
  put(name: string): void;
  /** One D-pad press; a press no handler claims is Steam's own step to the neighbouring stop. */
  press(key: MoveKey): Promise<"claimed" | "declined">;
  /** B (`onCancelButton`) or A (`onOKButton`) on the ring, heard by the ringed node or a container round it. */
  button(kind: "onCancelButton" | "onOKButton"): Promise<boolean>;
  /** A bounded walk from the ring; returns every stop it landed on, the start first. */
  walk(key: MoveKey, until: string, limit?: number): Promise<string[]>;
}

function rect(top: number, left: number, width: number): DOMRect {
  const bottom = top + ROW_HEIGHT;
  return { top, bottom, left, right: left + width, width, height: ROW_HEIGHT, x: left, y: top, toJSON: () => ({}) } as DOMRect;
}

/** Let the work a press queued (a microtask, a redraw) run before the test reads where the ring is. */
async function settle(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

/**
 * In: the panel's page, the element to draw, the selector of the nodes Decky would stamp a tabindex on, and the
 *     test's own names for stops it cares about (null: use the label or words), and the chips' layout.
 * Out: the walk's handles, plus `unmount` to stop the stamping.
 */
export function drawTranscript(
  page: PanelPage,
  element: React.ReactElement,
  stamp: string,
  names: (el: HTMLElement) => string | null,
  chips: ChipLayout = {},
): TranscriptWalk & { unmount: () => void } {
  const perRow = chips.chipsPerRow ?? Number.POSITIVE_INFINITY;
  const pane = page.doc.createElement("div");
  pane.className = "TabContentsScroll";
  Object.defineProperty(pane, "clientHeight", { value: PANE_HEIGHT, configurable: true });
  Object.defineProperty(pane, "scrollHeight", { value: PANE_HEIGHT + 100, configurable: true });
  page.host.appendChild(pane);
  const win = page.doc.defaultView as unknown as { Element: typeof Element; MutationObserver: typeof MutationObserver };
  win.Element.prototype.getBoundingClientRect = function boxInDrawnOrder(this: Element) {
    if (this === pane) return { ...rect(0, 0, 300), bottom: PANE_HEIGHT, height: PANE_HEIGHT } as DOMRect;
    const chip = this.closest(".bonsai-chip-ladder-chip");
    if (chip) {
      const row = chip.parentElement!;
      const place = Array.from(row.children).indexOf(chip);
      const line = Number.isFinite(perRow) ? Math.floor(place / perRow) : 0;
      const top = Array.from(pane.querySelectorAll("*")).indexOf(row) * ROW_HEIGHT + line * (ROW_HEIGHT + 2);
      return rect(top, (place - line * (Number.isFinite(perRow) ? perRow : 0)) * CHIP_WIDTH, CHIP_WIDTH - 4);
    }
    return rect(Array.from(pane.querySelectorAll("*")).indexOf(this) * ROW_HEIGHT, 0, 300);
  };
  const stampAll = () =>
    pane.querySelectorAll<HTMLElement>(stamp).forEach((el) => {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
    });
  const stamper = new win.MutationObserver(stampAll);
  stamper.observe(pane, { childList: true, subtree: true });
  /*
   * Steam draws its ring class itself, so a redraw never takes it off; the stand-in adds it by hand, and React
   * rewriting a stop's class (a chip becoming the open one) wiped it. Put it back on the stop that held it while
   * that stop is still drawn; a stop that is gone leaves no ring, as on the Deck.
   */
  /*
   * The real page sends no focus events while it lacks the browser's focus (lostFocusHop.ts); jsdom always does.
   * Stop them at the page's top before the screen's own handlers hear them, so nothing here passes on an event
   * the Deck would never deliver. The stand-in's own ring rule (lostFocusPanel.tsx) ignores them then anyway.
   */
  for (const type of ["focus", "focusin", "blur", "focusout"]) {
    page.doc.addEventListener(type, (e) => (page.doc.hasFocus() ? undefined : e.stopImmediatePropagation()), true);
  }
  let lastRing: HTMLElement | null = null;
  const steamMove = page.steamMove;
  page.steamMove = (el) => {
    steamMove(el);
    lastRing = el;
  };
  const transferTo = page.transferTo;
  page.transferTo = (el) => {
    transferTo(el);
    lastRing = el;
  };
  /* After the stand-in's own listener, which moves the ring with the page's focus while the page has it. */
  page.doc.addEventListener("focusin", () => (lastRing = page.doc.querySelector<HTMLElement>(".gpfocus") ?? lastRing), true);
  const ringKeeper = new win.MutationObserver(() => {
    if (!page.doc.querySelector(".gpfocus") && lastRing?.isConnected) lastRing.classList.add("gpfocus");
  });
  ringKeeper.observe(page.host, { attributes: true, attributeFilter: ["class"], subtree: true });
  render(element, { container: pane });
  stampAll();

  const stops = () =>
    Array.from(page.host.querySelectorAll<HTMLElement>(STEAM_NODE)).filter((el) => el.querySelector(STEAM_NODE) === null);
  const nameOf = (el: HTMLElement | null) => {
    if (!el) return "nothing";
    return names(el) ?? (el.getAttribute("aria-label") ?? el.textContent ?? el.tagName).trim().slice(0, 40);
  };
  const byName = (name: string) => {
    const found = stops().find((s) => nameOf(s) === name);
    expect(found, `no stop "${name}" among: ${stops().map(nameOf).join(" | ")}`).toBeTruthy();
    return found!;
  };
  const steamStep = (key: MoveKey) => (from: HTMLElement) => {
    const all = stops();
    const at = all.indexOf(from);
    if (at < 0) return null;
    return all[key === "onMoveDown" ? at + 1 : at - 1] ?? null;
  };
  const press = async (key: MoveKey) => {
    let out: "claimed" | "declined" = "declined";
    act(() => {
      out = page.press(key, key === "onMoveDown" || key === "onMoveUp" ? steamStep(key) : undefined);
    });
    await settle();
    return out;
  };
  const button = async (kind: "onCancelButton" | "onOKButton") => {
    let heard = false;
    act(() => {
      for (let el = page.ring() as PanelNavEl | null; el && !heard; el = el.parentElement as PanelNavEl | null) {
        const handler = el.__nav?.[kind];
        if (handler) {
          handler({ preventDefault: () => {}, stopPropagation: () => {} });
          heard = true;
        }
      }
    });
    await settle();
    return heard;
  };
  const walk = async (key: MoveKey, until: string, limit = 24) => {
    const trail = [nameOf(page.ring())];
    for (let i = 0; i < limit && trail[trail.length - 1] !== until; i++) {
      const before = page.ring();
      const out = await press(key);
      const said = `${key} from ${trail[trail.length - 1]} (${trail.join(" -> ")})`;
      if (page.ring() === before) {
        expect(out, `${said}: claimed while the ring stayed put`).toBe("declined");
        break;
      }
      const now = nameOf(page.ring());
      expect(nameOf(page.active()), `${said}: the page's focus is not where the ring is`).toBe(now);
      expect(trail.includes(now), `${said}: ${now} visited twice`).toBe(false);
      trail.push(now);
    }
    return trail;
  };
  return {
    stops,
    nameOf,
    byName,
    put: (name) => act(() => page.steamMove(byName(name))),
    press,
    button,
    walk,
    unmount: () => {
      stamper.disconnect();
      ringKeeper.disconnect();
    },
  };
}

/**
 * The set-up every walk test here shares, as hooks: before each test the registries are emptied and a fresh
 * panel page is mounted; after it, whatever was drawn is taken down with the page. Call once at a test file's
 * top level; `page()` is the current test's page, `draw` draws into it (drawTranscript's arguments). `options` are
 * mountPanelPage's.
 */
export function transcriptPanelEachTest(options: Parameters<typeof mountPanelPage>[0] = {}): {
  page: () => PanelPage;
  draw: (element: React.ReactElement, stamp: string, names: (el: HTMLElement) => string | null, chips?: ChipLayout) => TranscriptWalk;
} {
  let page: PanelPage | null = null;
  let drawn: (TranscriptWalk & { unmount: () => void }) | null = null;
  beforeEach(() => {
    resetNavFocusRegistry();
    resetAnswerStopRegistry();
    resetStrategyChecklistNavForTests();
    for (const id of REPLY_STOP_ORDER) {
      registerReplyStop(id, null);
      setReplyStopUnavailable(id, false);
    }
    page = mountPanelPage(options);
  });
  afterEach(() => {
    drawn?.unmount();
    drawn = null;
    cleanup();
    page?.remove();
    document.body.innerHTML = "";
  });
  return {
    page: () => page!,
    draw: (element, stamp, names, chips) => (drawn = drawTranscript(page!, element, stamp, names, chips)),
  };
}

/** A stop the stand-in draws itself: a node Steam navigates, named by its label. */
function standInStop(page: PanelPage, label: string): PanelNavEl {
  const el = page.doc.createElement("div") as PanelNavEl;
  el.setAttribute("tabindex", "0");
  el.setAttribute("aria-label", label);
  return el;
}

/**
 * A stand-in for the dock's suggestion chips: one stop drawn after the transcript, named "suggestion chips".
 * `nav` is its Steam nav node, for the test to register as the chips' own ("preset-carousel"); the chain under
 * an open Show details panel ends in a transfer onto it, so a press that skips the panel lands here. `onUp` is
 * what the real chips do with Up (presetRowFocusNav.tsx asks for the lowest stop of the newest answer).
 */
export function dockChipsStop(page: PanelPage, onUp: () => boolean): { nav: { current: { TakeFocus: () => boolean } } } {
  const el = standInStop(page, "suggestion chips");
  el.__nav = { onMoveUp: onUp };
  page.host.appendChild(el);
  return {
    nav: {
      current: {
        TakeFocus: () => {
          page.transferTo(el);
          return true;
        },
      },
    },
  };
}

/**
 * The newest answer as a stopped one looks after you leave its chat and come back (plan 107 FL): the kept part is
 * saved with no details, and leaving cleared the last exchange, the "stopped" mark and the live details copy. Retry
 * stays (it needs only a real answer); nothing is drawn under the answer: no Helpful row, no Show details.
 */
export const REOPENED_STOPPED: Partial<MainTabChatTranscriptProps> = { lastExchange: null, askStopped: false, transparencySnapshot: null };

/**
 * A stopped answer still in its chat whose details hold nothing to list (no context chips, not a finished answer):
 * the "stopped" mark is on, so there is no rating row, and there is no Show details.
 */
const NOTHING_TO_LIST = { route: "ollama", success: false, context_chips: [], overflow_skips: [] } as unknown as TransparencySnapshot;
export const STOPPED_NOTHING_TO_LIST: Partial<MainTabChatTranscriptProps> = { lastExchange: null, askStopped: true, transparencySnapshot: NOTHING_TO_LIST };

/** The question box's name in a walk drawn with `drawDockUnder`. */
export const QUESTION_BOX = "question box";

/**
 * The dock under a drawn transcript: the suggestion chips (`dockChipsStop`, Up is `chipsUp`, registered as Steam's
 * "preset-carousel") and the question box under them ("unified-input", Up the chips), with Down from the chips onto
 * the box. The chain under an answer ends in a transfer onto one of the two.
 */
export function drawDockUnder(page: PanelPage, walk: TranscriptWalk, chipsUp: () => boolean): void {
  registerNavFocus("preset-carousel", dockChipsStop(page, chipsUp).nav);
  const box = standInStop(page, QUESTION_BOX);
  box.__nav = { onMoveUp: () => takeNavFocus("preset-carousel") };
  page.host.appendChild(box);
  registerNavFocus("unified-input", { current: { TakeFocus: () => (page.transferTo(box), true) } });
  (walk.byName("suggestion chips") as PanelNavEl).__nav!.onMoveDown = () => takeNavFocus("unified-input");
}

/** The chat's name's stand-in's name in a walk drawn with `drawChatNameAbove`. */
export const CHAT_NAME = "chat name";

/**
 * A stand-in for the chat's name in Decky's bar, drawn above the transcript's pane: the first stop, so Steam's own Down
 * from it is the transcript's first stop (as on the Deck), and the target of the chat's "above the chat" Up (it is
 * registered as both the chat name's and the tab bar's nav node, whichever the screen asks for).
 */
export function drawChatNameAbove(page: PanelPage): void {
  const el = standInStop(page, CHAT_NAME);
  page.host.insertBefore(el, page.host.firstChild);
  const nav = { current: { TakeFocus: () => (page.transferTo(el), true) } };
  registerNavFocus("chat-name", nav);
  registerNavFocus("tab-bar", nav);
}

/* In the glide's pane each drawn row stands ten times its height (a turn is taller than the Deck's band), and the
   dock's top edge is where the Deck's is. */
const GLIDE_ROW_SCALE = 10;
const GLIDE_DOCK_TOP = 290;
const DOCK = ".bonsai-main-tab-dock";

/**
 * Steam's glide (deckAnswerWalk.ts's `steamGlide`) after every press under `rule`, every drawn row GLIDE_ROW_SCALE
 * times its height and the pane scrolled for real. A dock drawn inside the pane (the real Main tab's) keeps its place
 * on screen, as the sticky dock does: it does not scroll, and a landing in it moves nothing. Returns an on-screen
 * check for the ringed stop and how far the pane has scrolled (a walk that never scrolled did not test the glide).
 */
export function glideEveryPress(page: PanelPage, rule: SteamScrollRule): { onScreen: () => void; scrolled: () => number } {
  const pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
  let scroll = 0;
  Object.defineProperty(pane, "scrollTop", { get: () => scroll, set: (v: number) => (scroll = v), configurable: true });
  const proto = (page.doc.defaultView as unknown as { Element: typeof Element }).Element.prototype;
  const drawn = proto.getBoundingClientRect;
  proto.getBoundingClientRect = function scaled(this: Element) {
    const r = drawn.call(this);
    if (this === pane || !pane.contains(this)) return r;
    const dock = this.closest(DOCK);
    if (dock) {
      const place = GLIDE_DOCK_TOP + r.top - drawn.call(dock).top;
      return { ...r, top: place, bottom: place + r.height, y: place } as DOMRect;
    }
    const top = r.top * GLIDE_ROW_SCALE + DECK_SCREEN.paneTop - scroll;
    return { ...r, top, bottom: top + r.height * GLIDE_ROW_SCALE, height: r.height * GLIDE_ROW_SCALE, y: top } as DOMRect;
  };
  const press = page.press.bind(page);
  page.press = (key, step) => {
    const out = press(key, step);
    const ring = page.ring();
    if (ring && pane.contains(ring) && !ring.closest(DOCK)) steamGlide(ring, pane, rule, { paneTop: DECK_SCREEN.paneTop, dockTop: GLIDE_DOCK_TOP });
    return out;
  };
  const onScreen = () => {
    const ring = page.ring();
    if (!ring || !pane.contains(ring) || ring.closest(DOCK)) return;
    const r = ring.getBoundingClientRect();
    expect(r.top >= DECK_SCREEN.paneTop - 1 && r.bottom <= GLIDE_DOCK_TOP + 4, `${ring.textContent?.slice(0, 30)} at ${r.top}-${r.bottom}`).toBe(true);
  };
  return { onScreen, scrolled: () => scroll };
}

/** Press one way until the ring stops or reaches `until`; no stop twice, every landing passes `onScreen`. */
export async function walkOnScreen(page: PanelPage, walk: TranscriptWalk, key: MoveKey, until: string, onScreen: () => void) {
  const trail = [walk.nameOf(page.ring())];
  for (let i = 0; i < 40 && trail[trail.length - 1] !== until; i++) {
    const before = page.ring();
    await walk.press(key);
    if (page.ring() === before) break;
    const now = walk.nameOf(page.ring());
    expect(trail, `${now} visited twice: ${trail.join(" -> ")}`).not.toContain(now);
    trail.push(now);
    onScreen();
  }
  return trail;
}
