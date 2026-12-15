/**
 * Title: The room bar inside the low-memory warning, in the real transcript (plan 110c, lane MC)
 * Purpose: Pin the Deck check P110C-WARN-01 at its own level: the warning's bubble, just answered or reopened from a
 *          saved chat, carries the room bar under its words and above "Ask anyway", with the Deck's own numbers
 *          (6,601 free, 5,872 needed, 2,000 kept): an outline 78.4 percent of the line, a red stretch of 21.6 percent,
 *          and "Too big by 1.2 GB: needs 5.7, room for 4.5." A warning without numbers draws no bar. The four numbers
 *          the back end sends with the warning (plan 111, lane RN) draw the same bar whatever the words say: a reworded or
 *          translated sentence still has its bar, a wrong marker is dropped, and a chat saved before the numbers were
 *          kept still draws its bar from the sentence. The bar adds no
 *          stop: the shared walk (warningBubbleScreen.tsx) runs Steam's glide after every press, is bounded, visits no
 *          stop twice, and Up from "Ask anyway" still lands on the warning's words.
 * Used for: lowMemoryRoomBar.tsx and its one mount in buildAnswerBubbleElement.tsx.
 * Solves: Without the mount no bar is drawn in the bubble and the place, no-stop and live-equals-reopened checks fail.
 *          Both warnings a person can meet are drawn whole: today's one sentence, and the longer one an old chat saved.
 * Does not: Prove real pixels (the Deck picture does) or the question box's own Up order (answerRowOrder test).
 */
import { describe, expect, it, vi } from "vitest";

import { transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import {
  GLIDE_RULES,
  PAGE_FOCUS,
  drawWarningScreen,
  walkThroughWarning,
  warningTurnProps,
  type WarningTurn,
} from "../../../test-harness/warningBubbleScreen";

import { buildAnswerCopyText } from "../reply-actions/answerCopyText";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

/* The longer warning older chats saved, with the Deck's own numbers (P110B-M-FOOT). */
const WARNING =
  "Not enough free memory to start the AI. The Deck has about 6,601 MB free and the AI needs about 5,872 MB, so loading it would leave only about 729 MB (bonsAI keeps at least 2,000 MB back). To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck.";
/* The warning as the back end sends it since plan 111 (LOW_MEMORY_MESSAGE in ollama_memory_guard.py). */
const TODAY = "Not enough free memory to start the AI, and asking anyway may freeze the Deck.";
const NO_NUMBERS = "Not enough free memory to start the AI. Close the game, or use the AI on a PC.";
const ASK_ANYWAY = "Ask anyway";

const panel = transcriptPanelEachTest();
const page = () => panel.page();
/* The four numbers the back end sends with the Deck's own warning above (low_memory_marker). */
const MARKER = { available_mb: 6601, needed_mb: 5872, left_mb: 729, limit_mb: 2000 };
/* The warning in another language: no word of it is the English the button and the old reader look for. */
const TRANSLATED = "No hay memoria libre para iniciar la IA. Cierra el juego o usa la IA en un PC.";
const draw = (text: string, turn: WarningTurn, marker?: unknown) =>
  drawWarningScreen(panel, warningTurnProps(text, turn, { onAskOllama: async () => {} }, false, marker));

/** What a person reads off the bubble: where the bar sits, its two lengths and its line (the last one drawn). */
function roomBarOnScreen() {
  const pic = Array.from(page().host.querySelectorAll<HTMLElement>(".bonsai-room-bar")).pop();
  if (!pic) return null;
  const bubble = pic.closest<HTMLElement>(".bonsai-chat-ai-bubble")!;
  const sections = Array.from(bubble.querySelectorAll<HTMLElement>(".bonsai-answer-stop"));
  const foot = bubble.querySelector<HTMLElement>(".bonsai-answer-foot");
  const after = (a: Node, b: Node) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  return {
    inWarningBubble: bubble.textContent!.includes("Not enough free memory"),
    afterWords: after(sections[sections.length - 1]!, pic),
    beforeFoot: foot ? after(pic, foot) : null,
    outline: parseFloat(pic.querySelector<HTMLElement>(".bonsai-room-bar__room")!.style.width),
    red: parseFloat(pic.querySelector<HTMLElement>(".bonsai-room-bar__over")!.style.width),
    line: pic.querySelector(".bonsai-room-bar__line")!.textContent,
  };
}

const TURNS: WarningTurn[] = ["live", "reloaded"];

describe.each(TURNS)("the whole warning as a person reads it, %s", (turn) => {
  it.each([
    ["today's: the sentence holds no number, the bar and its line come from the marker", TODAY, MARKER],
    ["one an older chat saved, with its numbers in the words and no marker", WARNING, undefined],
  ])("%s", (_what, text, marker) => {
    draw(text, turn, marker);
    const bubbles = Array.from(page().host.querySelectorAll<HTMLElement>(".bonsai-chat-ai-bubble"));
    const bubble = bubbles[bubbles.length - 1]!;
    expect(Array.from(bubble.querySelectorAll(".bonsai-answer-stop")).map((el) => el.textContent).join(" ")).toBe(text);
    const bar = roomBarOnScreen();
    expect(bar!.line).toBe("Too big by 1.2 GB: needs 5.7, room for 4.5.");
    expect(bar!.outline).toBeCloseTo(78.4, 1);
    expect([bar!.afterWords, bar!.beforeFoot]).toEqual([true, true]);
    expect(bubble.querySelector(".bonsai-answer-foot button")!.textContent).toBe(ASK_ANYWAY);
    expect(buildAnswerCopyText({ body: text }), "Copy takes the words as shown, never the bar's line").toBe(text);
  });
});

describe.each(TURNS)("the room bar in the warning, %s", (turn) => {
  it("sits under the warning's words and above Ask anyway, 78.4% outline, 21.6% red, the card's line", () => {
    draw(WARNING, turn);
    const bar = roomBarOnScreen();
    expect(bar, "the room bar is drawn in the warning's bubble").not.toBeNull();
    expect(bar!.inWarningBubble).toBe(true);
    expect(bar!.afterWords).toBe(true);
    expect(bar!.beforeFoot, "Ask anyway is under the bar").toBe(true);
    expect(bar!.outline).toBeCloseTo(78.4, 1);
    expect(bar!.red).toBeCloseTo(21.6, 1);
    expect(bar!.line).toBe("Too big by 1.2 GB: needs 5.7, room for 4.5.");
  });

  it("a warning with no numbers draws no bar and no line, and still has Ask anyway", () => {
    draw(NO_NUMBERS, turn);
    expect(roomBarOnScreen()).toBeNull();
    expect(page().host.textContent).not.toContain("Too big by");
    expect(Array.from(page().host.querySelectorAll("button")).some((b) => b.textContent === ASK_ANYWAY)).toBe(true);
  });

  it("adds no stop: nothing inside the bar is a Steam node", () => {
    const s = draw(WARNING, turn);
    const pic = page().host.querySelector(".bonsai-room-bar")!;
    expect(s.stops().filter((el) => pic.contains(el))).toEqual([]);
    expect(pic.querySelector("button, [tabindex]")).toBeNull();
  });

  describe.each(PAGE_FOCUS)("%s", (_f, focused) => {
    it.each(GLIDE_RULES)(
      "%s glide: down to the box and back up visit no stop twice; Ask anyway comes right after the words both ways",
      async (rule) => {
        await walkThroughWarning(page(), draw(TODAY, turn, MARKER), rule, focused, ASK_ANYWAY);
      },
    );
  });
});

describe("the same warning, live and reopened from a saved chat", () => {
  it("draws the same bar and the same line both times, in one test of its own", () => {
    const seen: Partial<Record<WarningTurn, ReturnType<typeof roomBarOnScreen>>> = {};
    for (const turn of TURNS) {
      draw(WARNING, turn);
      seen[turn] = roomBarOnScreen();
    }
    expect(seen.live, "the live turn drew a bar").toBeTruthy();
    expect(seen.reloaded).toEqual(seen.live);
  });
});

describe.each(TURNS)("the room bar from the marker's four numbers, %s", (turn) => {
  it("is drawn when the sentence was reworded so no pattern fits: the same bar the Deck's own words give", () => {
    draw(WARNING, turn);
    const fromWords = roomBarOnScreen();
    expect(fromWords, "the sentence alone draws the bar (a chat saved before the numbers were kept)").not.toBeNull();
    const barsBefore = page().host.querySelectorAll(".bonsai-room-bar").length;
    draw(NO_NUMBERS, turn, MARKER);
    expect(page().host.querySelectorAll(".bonsai-room-bar").length, "this draw added a bar of its own").toBe(barsBefore + 1);
    const fromMarker = roomBarOnScreen();
    expect(fromMarker, "the numbers alone draw the bar").not.toBeNull();
    expect(fromMarker!.line).toBe("Too big by 1.2 GB: needs 5.7, room for 4.5.");
    expect(fromMarker).toEqual(fromWords);
  });

  it("is drawn under a translated warning, whose button is not the English one", () => {
    draw(TRANSLATED, turn, MARKER);
    const bar = roomBarOnScreen();
    expect(bar, "the bar is drawn under words in another language").not.toBeNull();
    expect(bar!.outline).toBeCloseTo(78.4, 1);
    expect(bar!.red).toBeCloseTo(21.6, 1);
    expect(bar!.beforeFoot, "there is no foot under a warning the reader does not know").toBeNull();
  });

  it.each([
    ["text", { ...MARKER, needed_mb: "5872" }],
    ["a negative number", { ...MARKER, available_mb: -6601 }],
    ["a missing number", { available_mb: 6601, needed_mb: 5872, left_mb: 729 }],
    ["a huge number", { ...MARKER, needed_mb: 2 ** 40, left_mb: 6601 - 2 ** 40 }],
    ["a yes/no", { ...MARKER, left_mb: true }],
    ["numbers that do not add up", { ...MARKER, left_mb: 100 }],
    ["something that is not a marker", "6601 5872 729 2000"],
  ])("a wrong marker (%s) is dropped: no bar under words with no numbers", (_what, marker) => {
    draw(NO_NUMBERS, turn, marker);
    expect(roomBarOnScreen()).toBeNull();
  });

  it("a wrong marker under the Deck's own words falls back to the words: the same bar", () => {
    draw(WARNING, turn, { ...MARKER, needed_mb: "5872" });
    expect(roomBarOnScreen()!.line).toBe("Too big by 1.2 GB: needs 5.7, room for 4.5.");
  });

  it("an answer that is not a warning draws no bar and no line", () => {
    draw("Block the troll's slam, then hit its legs.", turn);
    expect(roomBarOnScreen()).toBeNull();
  });
});
