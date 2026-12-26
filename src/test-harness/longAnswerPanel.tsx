/**
 * Title: A 22-part answer in the chat, at the Deck's sizes
 * Purpose: The real transcript drawn with the numbers read on the Deck: an answer of 6,253 points in 22 parts, 150 points
 *          down a page of 6,663. Beside it Steam's menu, and when a test asks for it the row at the bottom. The Main tab
 *          can be left and come back to: the answer is then taken away and drawn anew, as on the Deck.
 * Used for: MainTabChatTranscript.menuAndBack.test.tsx and MainTabChatTranscript.readingPlace.test.tsx.
 * Solves: One copy of the sizes, of the ring's mark that follows a move late, and of Steam's own moves.
 * Does not: Know where Steam's ring lands on the way back. The Deck showed the answer's box, and the tests put it there.
 *           Does not mock `@decky/ui`: each test file does (transcriptPanelWalk.tsx's `panelDeckyUi`).
 */
import { useState } from "react";
import { act } from "@testing-library/react";
import { expect, vi } from "vitest";

import { transcriptPanelEachTest, type TranscriptWalk } from "./transcriptPanelWalk";
import type { PanelNavEl } from "./lostFocusPanel";
import { DIR_LEFT, hearPress } from "./steamLeftPress";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "../features/answer/transcript/MainTabChatTranscript";

export const PARTS = 22;
export const ANSWER = Array.from({ length: PARTS }, (_, i) => `Part ${i + 1} ` + "and the advice runs on for a while. ".repeat(17)).join("\n\n");
/** The Deck's pane, the answer's box in it at rest, its height, and how far Steam slid the page on the way back. */
export const [PANE_TOP, PANE_BOTTOM, STEAM_SLIDE] = [52, 765, 98];
const [ANSWER_TOP, ANSWER_PX] = [150, 6253];
const PAGE_PX = 6663;
/** What Steam keeps free at the pane's top and bottom. */
const [STEAM_FREE_TOP, STEAM_FREE_BOTTOM] = [116, 80];
/** Where Steam left the page after LB and RB. */
const STEAM_BACK_AT = 5717.2;
const PART_PX = (ANSWER_PX - 18) / PARTS;

const props = {
  fullBleedRowStyle: {},
  isAsking: false,
  selectedAttachment: null,
  ollamaContext: {},
  unifiedInput: "",
  showSlowWarning: false,
  latencyWarningSeconds: 30,
  ollamaResponse: ANSWER,
  elapsedSeconds: null,
  lastApplied: null,
  canSaveDesktopNote: false,
  onOpenDesktopNoteSave: () => {},
  askMode: "speed",
  askThreadCollapsed: [],
  expandedTurnKey: "live",
  askThreadDisplayQuestion: "how do I build a Scout",
  lastExchange: { question: "how do I build a Scout", answer: ANSWER },
  onRetryLastResponse: () => {},
  transparencySnapshot: { route: "ollama", success: true },
  onReplyFeedback: () => {},
  liveReplyFeedbackRating: null,
} as unknown as MainTabChatTranscriptProps;

function box(top: number, height: number): DOMRect {
  return { top, bottom: top + height, left: 0, right: 267, width: 267, height, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
}

/** Main is drawn only while it is the tab on screen: leaving it takes the answer out of the page. */
let showMain: (on: boolean) => void = () => {};
let changeProps: (changed: Partial<MainTabChatTranscriptProps>) => void = () => {};
function MainOnScreen(p: MainTabChatTranscriptProps) {
  const [on, setOn] = useState(true);
  const [changed, setChanged] = useState<Partial<MainTabChatTranscriptProps>>({});
  showMain = setOn;
  changeProps = setChanged;
  return on ? <MainTabChatTranscript {...p} {...changed} /> : null;
}

export type LongAnswerOptions = {
  /** The top edge of the row at the bottom, which covers the page under it. Without it the page is free to its end. */
  dockTop?: number;
  /** Where the answer starts on the page, for one that lies under a long question. */
  answerTop?: number;
  /** Heights of the parts, when the test wants them unequal. The last one takes the rest. */
  partHeights?: number[];
  /**
   * Steam looks at a part the moment it is handed the highlight. If the part is outside the strip Steam wants (116 points
   * free at the pane's top, 80 at its bottom) the page slides, by the shortest way, 100 ms later in one jump.
   */
  steamSlides?: boolean;
  /** Props of the chat over the usual ones, for a note at its end. */
  props?: Partial<MainTabChatTranscriptProps>;
};

/** In: the test file's own page kit. Out: the chat drawn at the Deck's sizes, with Steam's menu beside it, and its presses. */
export function drawLongAnswerChat(kit: ReturnType<typeof transcriptPanelEachTest>, options: LongAnswerOptions = {}) {
  const page = kit.page();
  const heights = options.partHeights ?? Array.from({ length: PARTS }, () => PART_PX);
  const answerTop = options.answerTop ?? ANSWER_TOP;
  const partTop = (n: number) => answerTop + 9 + heights.slice(0, n).reduce((sum, px) => sum + px, 0);
  const walk: TranscriptWalk = kit.draw(<MainOnScreen {...props} {...options.props} />, '[data-decky-ui="Focusable"]', () => null);
  const pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
  const answer = () => pane.querySelector<HTMLElement>(".bonsai-chat-ai-bubble")!;
  const dock = options.dockTop ? pane.appendChild(page.doc.createElement("div")) : null;
  if (dock) dock.className = "bonsai-main-tab-dock";
  let scroll = 0;
  /* Every place the page was moved to, by the plugin or by Steam. */
  const moves: number[] = [];
  const moveTo = (v: number) => {
    const next = Math.max(0, Math.min(PAGE_PX - PANE_BOTTOM + PANE_TOP, v));
    if (Math.abs(next - scroll) >= 1) moves.push(next);
    scroll = next;
  };
  Object.defineProperty(pane, "clientHeight", { value: PANE_BOTTOM - PANE_TOP, configurable: true });
  Object.defineProperty(pane, "scrollHeight", { value: PAGE_PX, configurable: true });
  Object.defineProperty(pane, "scrollTop", { get: () => scroll, set: moveTo, configurable: true });
  (page.doc.defaultView as unknown as { Element: typeof Element }).Element.prototype.getBoundingClientRect = function (this: Element) {
    if (this === pane) return box(PANE_TOP, PANE_BOTTOM - PANE_TOP);
    if (this === dock) return box(options.dockTop!, PANE_BOTTOM - options.dockTop!);
    if (this.classList.contains("bonsai-chat-ai-bubble")) return box(answerTop - scroll, ANSWER_PX);
    const part = this.closest(".bonsai-answer-stop");
    if (part) {
      const n = Number(part.getAttribute("data-bonsai-chunk-index"));
      return box(partTop(n) - scroll, heights[n] ?? PART_PX);
    }
    const after = answer() && answer().compareDocumentPosition(this) & Node.DOCUMENT_POSITION_FOLLOWING;
    return box((after ? answerTop + ANSWER_PX + 20 : 109) - scroll, 28);
  };
  if (options.steamSlides) {
    const transferTo = page.transferTo;
    page.transferTo = (el) => {
      transferTo(el);
      const r = el.getBoundingClientRect();
      if (!pane.contains(el) || r.height > PANE_BOTTOM - PANE_TOP - STEAM_FREE_TOP - STEAM_FREE_BOTTOM) return;
      const over = Math.min(0, r.top - PANE_TOP - STEAM_FREE_TOP) + Math.max(0, r.bottom - PANE_BOTTOM + STEAM_FREE_BOTTOM);
      const aim = scroll + over;
      if (Math.abs(over) >= 1) setTimeout(() => moveTo(aim), 100);
    };
  }
  const menu = page.doc.body.appendChild(page.doc.createElement("div"));
  menu.tabIndex = 0;

  /* On the Deck the ring's mark follows a move only once the press is over. */
  let held: HTMLElement | null = null;
  let owed: HTMLElement | null = null;
  const mark = (el: HTMLElement) => {
    page.ring()?.classList.remove("gpfocus");
    el.classList.add("gpfocus");
  };
  page.doc.addEventListener("focusin", (e) => {
    if (!held || !page.doc.hasFocus()) return;
    owed = e.target as HTMLElement;
    mark(held);
  }, true);

  const settle = () => act(async () => void (await vi.advanceTimersByTimeAsync(400)));
  const press = async (key: "onMoveDown" | "onMoveUp") => {
    held = page.ring();
    act(() => void page.press(key));
    held = null;
    if (owed) mark(owed);
    owed = null;
    await settle();
  };
  /** Steam's ring round the whole answer, and the page scrolled for it to `slideTo`. */
  const steamRingsAnswer = (slideTo = STEAM_BACK_AT) =>
    act(() => {
      page.steamMove(answer());
      scroll = slideTo;
      (answer() as PanelNavEl).__nav?.onGamepadFocus?.();
    });
  /** Main in the page again, Steam's ring round the whole answer and the page at `slideTo`, at once. */
  const drawMain = (slideTo = STEAM_BACK_AT) => {
    act(() => showMain(true));
    steamRingsAnswer(slideTo);
  };
  return {
    page,
    walk,
    /** The answer's box as it is drawn now. */
    get bubble() {
      return answer();
    },
    pane,
    moves,
    ring: () => (page.ring() === answer() ? "the whole answer" : page.ring() === menu ? "Steam's menu" : walk.nameOf(page.ring())),
    part: (n: number) => pane.querySelector<HTMLElement>(`[aria-label="Answer, part ${n}"]`)!,
    settle,
    down: () => press("onMoveDown"),
    up: () => press("onMoveUp"),
    /** Steam brings its ring into no part of the answer; the call returned says that it is on the answer's box. */
    ringStuck() {
      const transferTo = page.transferTo;
      page.transferTo = (el) => (answer().contains(el) ? el.focus() : transferTo(el));
      return () => act(() => void (answer() as PanelNavEl).__nav?.onGamepadFocus?.());
    },
    /** Three Lefts half a second apart; the third goes to Steam, whose menu takes the ring. */
    async leftToMenu() {
      const said: string[] = [];
      for (let i = 0; i < 3; i += 1) {
        act(() => {
          hearPress(page.ring()!, DIR_LEFT);
          said.push(page.press("onMoveLeft", () => menu));
        });
        await settle();
      }
      expect(said).toEqual(["claimed", "claimed", "declined"]);
      expect(page.ring() === menu, "the ring is not on Steam's menu").toBe(true);
    },
    /** Steam's Right: the answer's box gets the ring, and is scrolled into view. */
    async rightFromMenu(slide = STEAM_SLIDE) {
      act(() => {
        page.steamMove(answer());
        scroll += slide;
        (answer() as PanelNavEl).__nav?.onGamepadFocus?.();
      });
      await settle();
    },
    drawMain,
    steamRingsAnswer,
    /** Main in the page again, Steam's ring still outside it. On the Deck that lasts about 350 ms. */
    drawMainOnly: () => act(() => showMain(true)),
    /** The chat's props change, also while Main is off the screen. */
    change: (changed: Partial<MainTabChatTranscriptProps>) => act(() => changeProps(changed)),
    /** Main goes off the screen: its answer is out of the page, and the ring is on something outside the chat. */
    async leaveMain() {
      act(() => showMain(false));
      act(() => page.steamMove(menu));
      scroll = 0;
      await settle();
    },
    /** Main drawn anew. Steam rings the whole answer and glides it, `slideTo` read on the Deck, once more a moment later. */
    async backOnMain(slideTo = STEAM_BACK_AT) {
      drawMain(slideTo);
      await act(async () => void (await vi.advanceTimersByTimeAsync(100)));
      scroll = slideTo;
      await act(async () => void (await vi.advanceTimersByTimeAsync(1200)));
    },
  };
}
