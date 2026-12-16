/**
 * Title: Up from the whole of a very tall answer reaches the question and the chat's name (P111-LONG-ANSWER-UP)
 * Purpose: The Deck, 16 December: LB then RB on a chat whose newest answer is 22 parts and 6,257 points tall left
 *          Steam's ring round the WHOLE answer, its end on screen. Each Up then only moved the page 80 points with
 *          the ring left there, so the top was some 73 presses away, and eighteen presses looked like a ring that was
 *          stuck (workshop:test-evidence/plan111-P111-Z-LONG-ANSWER-UP.json). This draws the real transcript in the
 *          panel's page in the Deck's numbers (pane 52 to 454, dock at 351, the answer's end 24 past the dock), puts
 *          the ring where Steam put it, and presses Up until the chat's name.
 * Used for: answerBubbleNavigation.ts (the bubble's own Up) and answerBubbleUpFromWhole.ts.
 * Solves: the check the Deck makes: one press per part, the ring always on something on screen, then out of the top.
 * Does not: Prove why Steam rings the whole answer when the tab comes back; that is Steam's own choice.
 */
import { describe, expect, it, vi } from "vitest";

import {
  CHAT_NAME, drawChatNameAbove, transcriptPanelEachTest,
} from "../../../test-harness/transcriptPanelWalk";
import { DECK_SCREEN, WALK_RULES, steamGlide } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { MainTabChatTranscript } from "./MainTabChatTranscript";

const PARTS = 22;
/** One part's height: 22 of them and the bubble's own 9-point frame make the Deck's 6,257. */
const PART_PX = (6257 - 18) / PARTS;
const DOCK_TOP = 351;
const STAMP = ".bonsai-chat-ai-bubble, .bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header";

const answer = Array.from(
  { length: PARTS },
  (_, i) => `Upgrade ${i + 1}: ${"Take this one before the next, since it pays back over the whole dive. ".repeat(9).trim()}`,
).join("\n\n");

const panel = transcriptPanelEachTest();

function names(el: HTMLElement): string | null {
  if (el.classList.contains("bonsai-answer-stop")) return `part ${Number(el.getAttribute("data-bonsai-chunk-index")) + 1}`;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return "question";
  return null;
}

/** The screen in the Deck's numbers: 12 points a drawn row above the answer, its parts stacked, the rest under it. */
function inDeckNumbers(page: ReturnType<typeof panel.page>, bubble: HTMLElement) {
  const pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
  const drawn = Array.from(pane.querySelectorAll("*"));
  const bubbleTop = 100;
  const bubbleBottom = bubbleTop + 6257;
  const firstAfter = drawn.findIndex((el) => drawn.indexOf(el) > drawn.indexOf(bubble) && !bubble.contains(el));
  let scroll = 0;
  Object.defineProperty(pane, "scrollTop", { get: () => scroll, set: (v: number) => (scroll = v), configurable: true });
  Object.defineProperty(pane, "clientHeight", { value: 402, configurable: true });
  Object.defineProperty(pane, "scrollHeight", { value: 6666, configurable: true });
  const proto = (page.doc.defaultView as unknown as { Element: typeof Element }).Element.prototype;
  const other = proto.getBoundingClientRect;
  const box = (top: number, bottom: number) =>
    ({ top, bottom, left: 52, right: 319, width: 267, height: bottom - top, x: 52, y: top, toJSON: () => ({}) }) as DOMRect;
  proto.getBoundingClientRect = function deckBox(this: Element) {
    if (this === pane) return box(DECK_SCREEN.paneTop, DECK_SCREEN.paneBottom);
    if (!pane.contains(this)) return other.call(this);
    const at = (top: number, bottom: number) => box(top + DECK_SCREEN.paneTop - scroll, bottom + DECK_SCREEN.paneTop - scroll);
    const part = this.closest(".bonsai-answer-stop");
    if (part) {
      const top = bubbleTop + 9 + Number(part.getAttribute("data-bonsai-chunk-index")) * PART_PX;
      return at(top, top + PART_PX);
    }
    if (bubble.contains(this) || this.contains(bubble)) return at(bubbleTop, bubbleBottom);
    const i = drawn.indexOf(this);
    if (i < drawn.indexOf(bubble)) return at((i * bubbleTop) / drawn.indexOf(bubble), ((i + 1) * bubbleTop) / drawn.indexOf(bubble));
    return at(bubbleBottom + (i - firstAfter) * 4, bubbleBottom + (i - firstAfter) * 4 + 28);
  };
  const dock = page.doc.createElement("div");
  dock.className = "bonsai-main-tab-dock";
  dock.getBoundingClientRect = () => box(DOCK_TOP, DECK_SCREEN.paneBottom);
  pane.appendChild(dock);
  return pane;
}

describe("Steam's ring round the whole of a 22-part, 6,257-point answer, its end on screen", () => {
  it.each(WALK_RULES)("%s glide: Up goes part by part to the question and the chat's name", async (rule) => {
    const turn = { id: "t-scout", question: "Give me a full Scout build, every upgrade in order.", answer };
    const s = panel.draw(<MainTabChatTranscript {...chatProps({}, [turn], turn.id)} />, STAMP, names);
    const page = panel.page();
    drawChatNameAbove(page);
    const bubble = page.host.querySelector<HTMLElement>(".bonsai-chat-ai-bubble")!;
    expect(bubble.querySelectorAll(".bonsai-answer-stop")).toHaveLength(PARTS);
    const pane = inDeckNumbers(page, bubble);
    pane.scrollTop = 100 + 6257 + DECK_SCREEN.paneTop - 375; // as the Deck had it: the answer from -5,882 to 375
    page.steamMove(bubble);

    const trail: string[] = [];
    for (let press = 1; press <= 30 && trail[trail.length - 1] !== CHAT_NAME; press += 1) {
      const before = page.ring();
      await s.press("onMoveUp");
      const ring = page.ring()!;
      const said = `press ${press} (${trail.join(" > ")})`;
      expect(ring !== before, `${said}: the ring stayed on ${s.nameOf(ring)}, page ${pane.scrollTop}`).toBe(true);
      /* Out of the answer it is Steam's glide that brings the stop on screen, so with none modelled only parts are checked. */
      if (pane.contains(ring) && (rule || bubble.contains(ring))) {
        steamGlide(ring, pane, rule, { paneTop: DECK_SCREEN.paneTop, dockTop: DOCK_TOP });
        const r = ring.getBoundingClientRect();
        expect(r.top >= DECK_SCREEN.paneTop - 1 && r.bottom <= DOCK_TOP + 4, `${said}: ${s.nameOf(ring)} at ${r.top} to ${r.bottom}`).toBe(true);
      }
      expect(trail, `${said}: visited twice`).not.toContain(s.nameOf(ring));
      trail.push(s.nameOf(ring));
    }
    const parts = trail.filter((name) => name.startsWith("part "));
    expect(parts, trail.join(" > ")).toEqual(Array.from({ length: parts.length }, (_, i) => `part ${parts.length - i}`));
    expect(parts.length, trail.join(" > ")).toBeGreaterThanOrEqual(PARTS - 1);
    expect(trail, trail.join(" > ")).toContain("question");
    expect(trail[trail.length - 1], trail.join(" > ")).toBe(CHAT_NAME);
  });
});
