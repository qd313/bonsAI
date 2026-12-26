/**
 * Title: The row above the question box with two suggestions, one, none, or a pair of buttons, walked with the D-pad
 * Purpose: Pin what the Deck check reads: from the answer down to the question box and back up, every stop is met
 *          once each way, whatever the row holds. With no suggestions the row is a blank strip, and both ways past it
 *          were dead ends: nothing claimed Up from the box, and Down from the answer was left to Steam, whose own step
 *          reads no CSS and lands on the hidden copy of the Show details line.
 * Used for: MainTabPresetRow.tsx (`suggestionCount`, and the pair of useDidItWork.tsx), DetailsSlot.tsx and detailsSlotStore.ts (the slot),
 *           useMainTabAskBarFocus.ts (Up from the box), rendered together in the real MainTab.
 * Solves: The real Main tab is drawn into the panel's page (lostFocusPanel.tsx), so each walk runs with the page
 *         holding the browser's focus and without it, and with Steam's scroll-into-view after every press
 *         (transcriptPanelWalk.tsx's glide). The dock is given the Deck's fixed place under the reading area.
 * Does not: Measure the strip's height: jsdom has no layout (MainTabPresetRow.count.test.tsx pins what is drawn).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "@testing-library/react";

import { stubReducedMotion } from "../../test-harness/reducedMotion";
import type { SteamScrollRule } from "../../test-harness/deckAnswerWalk";
import {
  CHAT_NAME,
  drawChatNameAbove,
  glideEveryPress,
  transcriptPanelEachTest,
  walkOnScreen,
  type TranscriptWalk,
} from "../../test-harness/transcriptPanelWalk";
import { Harness } from "../../test-harness/freshScreenshotMain";
import { askingAboutTheBoss, openPanelAfterTheFight } from "../../test-harness/bossChat";
import { resetDetailsSlotStore } from "../answer/details/detailsSlotStore";
import type { MainTabProps } from "../main-tab/MainTab";
import type { TransparencySnapshot } from "../../types/inputTransparency";

vi.mock("@decky/ui", async () => {
  const ui = await (await import("../../test-harness/transcriptPanelWalk")).panelDeckyUi();
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  return { ...ui, TextField: withPanelNav(ui.TextField as React.ElementType) };
});

const panel = transcriptPanelEachTest();
const page = () => panel.page();

const QUESTION = "How do I beat Soul Master?";
const ANSWER = [
  "Hit him from below while he makes orbs. That is his open moment.",
  "He teleports between every attack. When he throws one orb, stand right beside him.",
  "He looks dead once. Then he comes back through the roof, faster than before.",
].join("\n\n");
const DETAILS = {
  route: "ollama", success: true, final_response: ANSWER, overflow_skips: [],
  context_chips: [{ id: "c1", rank: 1, label: "Reply style", attached: true, tier_class: "", body: { title: "Reply style", paths: [], bullets: [] } }],
} as unknown as TransparencySnapshot;
/** One finished answer, open, with its own Show details line. */
const CHAT: Partial<MainTabProps> = {
  askThreadCollapsed: [{ id: "t1", question: QUESTION, answer: ANSWER, transparency: DETAILS }],
  expandedTurnKey: "t1",
  lastExchange: { question: QUESTION, answer: ANSWER },
  transparencySnapshot: DETAILS,
};

const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-details-divider, .bonsai-details-slot__line, [data-decky-ui='TextField']";
const BOX = "question box";
const LINE = "answer's Show details";
const COPY = "Show details in the row";
const nameStop = (el: HTMLElement): string | null => {
  if (el.matches("[data-decky-ui='TextField']")) return BOX;
  if (el.matches(".bonsai-details-slot__line")) return COPY;
  if (el.matches(".bonsai-chat-details-divider")) return LINE;
  if (el.matches(".bonsai-chat-turn-row-body")) return "question";
  if (el.matches(".bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  return el.closest(".bonsai-preset-row-host") ? "a chip" : null;
};

const wait = (ms: number) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));
const paneEl = () => page().host.querySelector<HTMLElement>(".TabContentsScroll")!;

/** The Main tab with a chat, Steam's glide on; a press waits for the row to look at the screen again, as a person does. */
async function open(over: Partial<MainTabProps>, rule: SteamScrollRule) {
  const drawn = panel.draw(<Harness over={{ ...CHAT, ...over }} allowed={false} />, STAMP, nameStop);
  drawChatNameAbove(page());
  const { onScreen } = glideEveryPress(page(), rule);
  const press: TranscriptWalk["press"] = async (key) => {
    const out = await drawn.press(key);
    act(() => void paneEl().dispatchEvent(new (page().doc.defaultView as unknown as { Event: typeof Event }).Event("scroll")));
    await wait(40);
    return out;
  };
  const s = { ...drawn, press };
  return { s, go: (key: "onMoveDown" | "onMoveUp", until: string) => walkOnScreen(page(), s, key, until, onScreen) };
}
/** Scroll with a finger so that the answer's own Show details line stands in the middle of the reading area. */
async function bringRealLineIntoView(s: TranscriptWalk) {
  paneEl().scrollTop += s.byName(LINE).getBoundingClientRect().top - 180;
  await wait(330);
}

beforeEach(() => {
  stubReducedMotion(true);
  resetDetailsSlotStore();
  openPanelAfterTheFight();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

/** The same long answer as a saved one about a boss, so that "I beat ..." and "Still stuck" show. */
const PAIR = askingAboutTheBoss({ answer: ANSWER });
const ROWS: Array<[string, Partial<MainTabProps>, string[]]> = [
  ["two suggestions", { suggestionCount: 2 }, ["a chip"]],
  ["one suggestion", { suggestionCount: 1 }, ["a chip"]],
  ["no suggestions", { suggestionCount: 0 }, []],
  ["a pair with the suggestions off", { suggestionCount: 0, ...PAIR }, ["a chip"]],
  ["a pair in place of two suggestions", { suggestionCount: 2, ...PAIR }, ["a chip"]],
];
const FOCUS: Array<[string, boolean]> = [["with the page's focus", true], ["with the page's focus gone", false]];

describe.each(FOCUS)("the walk between the answer and the question box, %s", (_f, focused) => {
  describe.each(ROWS)("%s", (_n, over, row) => {
    it.each(["top", "padded"] as SteamScrollRule[])(
      "reading a long answer: down to the box and back up to the chat's name, no stop twice, the copy of Show details (or the pair) once each way (%s glide)",
      async (rule) => {
        const { s, go } = await open(over, rule);
        /* A pair asks something, so the copy never stands in its way (DetailsSlot.tsx, point 10). */
        const above = over.activeChatSlotId ? "a chip" : COPY;
        s.put("question");
        page().setFocused(focused);
        const down = await go("onMoveDown", BOX);
        expect(down.slice(-3)).toEqual([LINE, above, BOX]);
        const up = await go("onMoveUp", CHAT_NAME);
        expect(up.slice(0, 3)).toEqual([BOX, above, LINE]);
        expect(up[up.length - 1]).toBe(CHAT_NAME);
      },
    );

    it("the answer's own line in view: the row's own stops, or none, stand between it and the box both ways", async () => {
      const { s, go } = await open(over, "top");
      s.put(BOX);
      await bringRealLineIntoView(s);
      page().setFocused(focused);
      expect(await go("onMoveUp", LINE)).toEqual([BOX, ...row, LINE].filter((x, i, all) => all.indexOf(x) === i));
      expect(await go("onMoveDown", BOX)).toEqual([LINE, ...row, BOX]);
    });
  });
});

describe.each(FOCUS)("the pair, %s", (_f, focused) => {
  it("Up from the box lands on the left button, Right on the right one and no further, Left back, Down on the box", async () => {
    const { s } = await open({ suggestionCount: 0, ...PAIR }, "top");
    s.put(BOX);
    page().setFocused(focused);
    const words = () => page().ring()?.getAttribute("aria-label");
    await s.press("onMoveUp");
    expect(words()).toBe("I beat Soul Master");
    /* Without the page's focus a hop between the two is Steam's own step (its row, left to right). */
    const sideways = async (key: "onMoveLeft" | "onMoveRight", to: string) => {
      await act(async () => void page().press(key, () => s.stops().find((el) => el.getAttribute("aria-label") === to) ?? null));
      expect(words()).toBe(to);
      expect(page().active()).toBe(page().ring());
    };
    await sideways("onMoveRight", "Still stuck");
    expect(page().press("onMoveRight")).toBe("claimed");
    expect(words()).toBe("Still stuck");
    await sideways("onMoveLeft", "I beat Soul Master");
    await s.press("onMoveDown");
    expect(s.nameOf(page().ring())).toBe(BOX);
  });
});

describe.each(FOCUS)("no suggestions, %s", (_f, focused) => {
  it("an empty chat: Up from the box goes straight to the chat's name", async () => {
    const { s } = await open({ askThreadCollapsed: [], expandedTurnKey: undefined, lastExchange: null, suggestionCount: 0 }, "top");
    s.put(BOX);
    page().setFocused(focused);
    expect(await s.press("onMoveUp")).toBe("claimed");
    expect(s.nameOf(page().ring())).toBe(CHAT_NAME);
  });

  it("the copy giving way under the ring hands it to the box, never to nothing", async () => {
    const { s } = await open({ suggestionCount: 0 }, "top");
    s.put(BOX);
    paneEl().scrollTop = 0;
    await wait(330);
    page().setFocused(focused);
    await s.press("onMoveUp");
    expect(s.nameOf(page().ring())).toBe(COPY);
    await wait(1300);
    await bringRealLineIntoView(s);
    expect(s.nameOf(page().ring())).toBe(BOX);
    expect(s.nameOf(page().active())).toBe(BOX);
  });
});
