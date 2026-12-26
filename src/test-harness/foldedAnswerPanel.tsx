/**
 * Title: The chat in a pane that is laid out by what is drawn
 * Purpose: The real transcript in the panel's page, on the Deck's own small screen. Every row gets its height from its
 *          words, so an answer that folds makes the page shorter, and the browser pulls the page back at the end of its
 *          range as it does on the Deck.
 * Used for: MainTabChatTranscript.answerFold.test.tsx.
 * Solves: longAnswerPanel.tsx has fixed sizes, and an answer that changes its height cannot be measured there.
 * Does not: Know real letter widths (44 to a line), or how far Steam glides (deckAnswerWalk.ts has the three rules).
 *           Does not mock `@decky/ui`: each test file does (transcriptPanelWalk.tsx's `panelDeckyUi`).
 */
import type React from "react";
import { useState } from "react";
import { act } from "@testing-library/react";
import { vi } from "vitest";

import { DIR_LEFT, DIR_RIGHT, hearPress } from "./steamLeftPress";
import { steamGlide, steamScrollIntoView, type SteamScrollRule } from "./deckAnswerWalk";
import { QUESTION_BOX, drawDockUnder, type TranscriptWalk, type transcriptPanelEachTest } from "./transcriptPanelWalk";
import { chipRowExitUp } from "../features/preset-carousel/presetRowFocusNav";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "../features/answer/transcript/MainTabChatTranscript";

/** The pane, and the top of the row at the bottom, on the Deck's own screen. */
export const [PANE_TOP, DOCK_TOP] = [52, 347];
const PANE_BOTTOM = 592;
const [LINE_PX, LINE_LETTERS, COVER_PX, GAP_PX] = [18, 44, 55, 8];
/** The panel's width: 0 while another Quick Access tab is on screen, and bonsAI then has one letter to a line. */
let width = 267;

const COVER = ".bonsai-spoiler-reveal-target";
const ROWS =
  ".bonsai-chat-earlier-pill-row, .bonsai-chat-turn-row-header, .bonsai-answer-stop, .bonsai-answer-fold, .bonsai-strategy-branch-btn, " +
  ".bonsai-strategy-checklist-panel button, .bonsai-chat-reply-actions-row, .bonsai-chat-details-divider, .bonsai-chat-end-card";
const COLUMN = ".bonsai-chat-main-column";
const STAMP = ".bonsai-answer-stop, .bonsai-spoiler-reveal-target, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider";

const names = (el: HTMLElement) => {
  if (el.classList.contains("bonsai-answer-stop")) return `part ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.matches(COVER)) return "cover";
  if (el.matches(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header")) return "question";
  return null;
};

/** Steam's button numbers for the moves, and one that moves nothing (Y). */
const BUTTON = { onMoveUp: 9, onMoveDown: 10, onMoveLeft: DIR_LEFT, onMoveRight: DIR_RIGHT } as const;
const [A, Y] = [1, 4];

const linesPx = (letters: number) => Math.ceil(letters / (width ? LINE_LETTERS : 1)) * LINE_PX;

function lettersBefore(el: Element, inside: Element): number {
  const range = el.ownerDocument.createRange();
  range.setStart(inside, 0);
  range.setEndBefore(el);
  return range.toString().length;
}

function rowPx(row: Element): number {
  if (!row.matches(".bonsai-answer-stop")) return row.matches(".bonsai-answer-fold") ? 41 : 32;
  const covers = [...row.querySelectorAll(COVER)];
  return linesPx((row.textContent ?? "").length - covers.reduce((n, c) => n + (c.textContent ?? "").length, 0)) + covers.length * COVER_PX;
}

const box = (top: number, height: number) =>
  ({ top, bottom: top + height, left: 0, right: width, width, height, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;

type FoldingChatOptions = {
  /** Steam's scroll rule after a press. */
  rule?: SteamScrollRule;
  /** Points of older chat above the open question. */
  above?: number;
};

/** In: the test file's own page kit and the chat. Out: the drawn chat and what a person sees of it. */
export async function drawFoldingChat(kit: ReturnType<typeof transcriptPanelEachTest>, first: MainTabChatTranscriptProps, options: FoldingChatOptions = {}) {
  const page = kit.page();
  let set: React.Dispatch<React.SetStateAction<Partial<MainTabChatTranscriptProps> | null>> = () => {};
  function Main() {
    const [over, setOver] = useState<Partial<MainTabChatTranscriptProps> | null>(null);
    set = setOver;
    return over ? <MainTabChatTranscript {...first} {...over} /> : null;
  }

  width = 267;
  let scroll = 0;
  const moves: number[] = [];
  const pane = () => page.host.querySelector<HTMLElement>(".TabContentsScroll");
  const flow = () => {
    let y = options.above ?? 0;
    let column = -1;
    const floor = parseFloat(pane()?.querySelector<HTMLElement>(COLUMN)?.style.minHeight || "0");
    /* The card at the chat's end stands under the column, not in it, so a floor of the column pushes it down. */
    const endColumn = () => (column = y = Math.max(y, floor));
    const at = new Map<Element, [number, number]>();
    for (const row of pane()?.querySelectorAll(ROWS) ?? []) {
      if (row.parentElement?.closest(ROWS)) continue;
      if (column < 0 && !row.closest(COLUMN)) endColumn();
      const height = rowPx(row);
      at.set(row, [y, height]);
      y += height + GAP_PX;
    }
    if (column < 0) endColumn();
    return { at, column, page: y };
  };
  const max = () => Math.max(0, flow().page + (PANE_BOTTOM - DOCK_TOP) - (PANE_BOTTOM - PANE_TOP));
  /* The browser's own clamp: a page that got shorter is pulled back. */
  const top = () => (scroll = Math.min(scroll, max()));
  const rectOf = (el: Element): DOMRect => {
    if (el === pane()) return box(PANE_TOP, PANE_BOTTOM - PANE_TOP);
    if (el.closest(".bonsai-main-tab-dock") || !pane()?.contains(el)) return box(DOCK_TOP, PANE_BOTTOM - DOCK_TOP);
    const { at, column } = flow();
    const zero = PANE_TOP - top();
    if (el.matches(COLUMN)) return box(zero, column);
    const row = [...at.keys()].find((r) => r.contains(el));
    if (row) {
      const [y, height] = at.get(row)!;
      const cover = el.closest(COVER);
      return cover && cover !== row ? box(zero + y + linesPx(lettersBefore(cover, row)), COVER_PX) : box(zero + y, height);
    }
    const inside = [...at].filter(([r]) => el.contains(r)).map(([, place]) => place);
    if (!inside.length) return box(zero, 0);
    const from = inside[0]![0];
    const last = inside[inside.length - 1]!;
    return box(zero + from, last[0] + last[1] - from);
  };

  const walk: TranscriptWalk = kit.draw(<Main />, STAMP, names);
  const scroller = pane()!;
  Object.defineProperty(scroller, "clientHeight", { value: PANE_BOTTOM - PANE_TOP, configurable: true });
  Object.defineProperty(scroller, "scrollHeight", { get: () => max() + PANE_BOTTOM - PANE_TOP, configurable: true });
  Object.defineProperty(scroller, "scrollTop", {
    get: top,
    set: (v: number) => {
      const next = Math.max(0, Math.min(max(), v));
      if (Math.abs(next - top()) > 1) moves.push(next);
      if (next === scroll) return;
      scroll = next;
      /* The browser says so a moment later, whoever moved the page. */
      setTimeout(() => scroller.dispatchEvent(new (page.doc.defaultView as unknown as { Event: typeof Event }).Event("scroll")), 0);
    },
    configurable: true,
  });
  const proto = (page.doc.defaultView as unknown as { Element: typeof Element }).Element.prototype;
  proto.getBoundingClientRect = function (this: Element) {
    return rectOf(this);
  };
  proto.scrollIntoView = function (this: Element, arg?: boolean | ScrollIntoViewOptions) {
    steamScrollIntoView(scroller, this as HTMLElement, PANE_BOTTOM)(arg);
  };
  const dock = scroller.appendChild(page.doc.createElement("div"));
  dock.className = "bonsai-main-tab-dock";
  drawDockUnder(page, walk, chipRowExitUp);
  for (const name of ["suggestion chips", QUESTION_BOX]) dock.appendChild(walk.byName(name));
  const press = page.press.bind(page);
  const hear = (button: number) => hearPress(page.ring() ?? scroller, button);
  page.press = (key, step) => {
    hear(BUTTON[key as keyof typeof BUTTON]);
    const out = press(key, step);
    const ring = page.ring();
    if (ring && scroller.contains(ring) && !dock.contains(ring)) steamGlide(ring, scroller, options.rule, { paneTop: PANE_TOP, dockTop: DOCK_TOP });
    return out;
  };

  /* The sizes stand before the chat is drawn: what is measured as an answer appears is measured. */
  act(() => set({}));
  const answer = () => scroller.querySelector<HTMLElement>(".bonsai-chat-ai-bubble")!;
  const atFirst = answer().textContent;
  const later = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
  await later(0);
  return {
    page,
    walk,
    /** The answer's words as they were drawn first. */
    atFirst,
    pane: scroller,
    /** Every move of the page the plugin or Steam's stand-in asked for; the browser's own pull back is not one. */
    moves,
    later,
    /** Other props, as a new state of the chat. Null: the Main tab is left. */
    show: (over: Partial<MainTabChatTranscriptProps> | null) => act(() => set((was) => over && { ...was, ...over })),
    answer,
    /** Another Quick Access tab is on screen, or bonsAI again. The page says nothing about it. */
    otherTab: (on: boolean) => void (width = on ? 0 : 267),
    ring: () => walk.nameOf(page.ring()),
    topOf: (el: Element) => rectOf(el).top,
    /** A on the highlight: a Decky button's own press. */
    async pressA() {
      hear(A);
      act(() => page.ring()!.click());
      await later(20);
    },
    /** A button the person presses that moves nothing. */
    pressY: () => hear(Y),
    async go(key: "onMoveDown" | "onMoveUp") {
      await walk.press(key);
      await later(20);
    },
  };
}
