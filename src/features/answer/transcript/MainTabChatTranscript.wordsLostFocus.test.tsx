/**
 * Title: The underlined words of an answer, walked with the panel's page in and out of the browser's focus
 * Purpose: Pin what the Deck read with the page's focus gone (workshop:test-evidence/plan114-B7-LP-LOST.json): the
 *          underlined word was never a stop. Up went from Helpful straight to the answer's box, Down the same way
 *          back. With the page's focus the word is met both ways.
 *          The word's short hint opens as the highlight reaches it, in both states.
 * Used for: GlossaryTermChip.tsx (the word's own Steam nav node), through the real transcript.
 * Solves: The same presses must give the same stops in both states: one word, two in one part, words in two parts.
 *         A last part without a word is a stop on the way up too. A word under a shut cover is never a stop. Walked still and under Steam's three scroll rules.
 *         Up from Helpful onto a word already on screen leaves the page where it stands: it moved 232 points
 *         (workshop:test-evidence/plan114-B7-LW-WORD-2.json), since Steam was sent to the whole answer first and
 *         glided that. Measured in that evidence's own numbers, with Steam's two glides modelled.
 * Does not: Draw Steam's own frame round the word. Steam draws it, also with the page's focus gone (seen round the
 *           notes line in workshop:test-evidence/plan114-B2-DOCK-PADDING-focus-gone.png).
 */
import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { glideEveryPress, transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { WALK_RULES, steamBubbleGlide, steamGlide } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { registerAnswerBubbleNav } from "../../../shared/dpad/answerBubbleElRegistry";
import { clearGlossary, primeGlossary } from "../../../test-harness/glossaryTestTerms";
import type { PanelNavEl } from "../../../test-harness/lostFocusPanel";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

/* Steam's transfer onto a part of an answer lands on the part, also with an underlined word inside it: read on the
   Deck in the same walk (Helpful straight to "Answer, part 1"). The stand-in would pick the word inside. */
vi.mock("@decky/ui", async () => {
  const ui = await (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi();
  const { createElement, forwardRef } = await import("react");
  const Focusable = forwardRef<HTMLElement, { className?: string }>((props, ref) => {
    const isPart = props.className?.includes("bonsai-answer-stop");
    return createElement(ui.Focusable as "div", { ...props, ...(isPart ? { focusable: true } : {}), ref } as object);
  });
  return { ...ui, Focusable };
});

const panel = transcriptPanelEachTest({ steamCalls: true });

const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-details-divider, .bonsai-drg-glossary-term, .bonsai-spoiler-reveal-target, .bonsai-spoiler-collapse-target";
/** A game with no spoiler profile of its own here, so a cover in the answer stays shut. */
const GAME = "367520";
const HELPFUL = "Mark reply helpful";
const COVER = "cover";
const HIDE = "tap to hide";
const names = (el: HTMLElement) =>
  el.classList.contains("bonsai-answer-stop") ? `part ${Number(el.getAttribute("data-bonsai-chunk-index")) + 1}`
  : el.closest(".bonsai-spoiler-reveal-target") ? COVER
  : el.closest(".bonsai-spoiler-collapse-target") ? HIDE
  : null;

/** Long enough to be a part of its own (splitResponseIntoChunks.ts). A word is underlined at its first mention only. */
const part = (opening: string) => `${opening} ${"The rest of the advice runs on for a while. ".repeat(14)}`.trim();

/** The newest answer with `answer` in it, the ring on Helpful. */
function drawOnHelpful(answer: string, focused: boolean) {
  const page = panel.page();
  const question = "how do I stay alive";
  const props = chatProps(
    {
      onReplyFeedback: () => {},
      liveReplyFeedbackRating: null,
      askThreadDisplayQuestion: question,
      ollamaResponse: answer,
      ollamaContext: { app_id: GAME, app_context: "active", app_name: "Hollow Knight" } as MainTabChatTranscriptProps["ollamaContext"],
      lastExchange: { question, answer } as MainTabChatTranscriptProps["lastExchange"],
      transparencySnapshot: { route: "ollama", success: true } as unknown as MainTabChatTranscriptProps["transparencySnapshot"],
    },
    [],
    "live",
  );
  const walk = panel.draw(<MainTabChatTranscript {...props} />, STAMP, names);
  walk.put(HELPFUL);
  page.setFocused(focused);
  return { page, walk, at: () => walk.nameOf(page.ring()) };
}

const ANSWERS: Array<[string, string, string[]]> = [
  ["one word", part("Keep kiting the swarm."), ["part 1", "kiting"]],
  ["two words in one part", part("Kite, then overclock."), ["part 1", "Kite", "overclock"]],
  [
    "a word in each of two parts",
    `${part("Keep kiting the swarm.")}\n\n${part("Save an overclock.")}`,
    ["part 1", "kiting", "part 2", "overclock"],
  ],
  /* Up from Helpful went to the word at once, past the last part, though Down had stopped on it. */
  ["a word in the first part, none in the last", `${part("Keep kiting the swarm.")}\n\n${part("Then go home.")}`, ["part 1", "kiting", "part 2"]],
];

beforeEach(() => primeGlossary(GAME));
afterEach(() => clearGlossary());

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("an answer's underlined words, %s", (_name, focused) => {
  describe.each(ANSWERS)("%s", (_what, answer, stops) => {
    it.each(WALK_RULES.map((rule) => [rule ?? "no scroll", rule] as const))("every stop is met Up and Down (%s)", async (_rule, rule) => {
      const { page, walk } = drawOnHelpful(answer, focused);
      if (rule) glideEveryPress(page, rule);
      expect(await walk.walk("onMoveUp", "part 1")).toEqual([HELPFUL, ...[...stops].reverse()]);
      expect(await walk.walk("onMoveDown", HELPFUL)).toEqual([...stops, HELPFUL]);
    });
  });

  it("A on the word opens its explanation, and the walk goes on and meets the word again", async () => {
    const { page, walk, at } = drawOnHelpful(ANSWERS[0]![1], focused);
    await walk.press("onMoveUp");
    expect(at()).toBe("kiting");
    await act(async () => void (page.ring() as PanelNavEl).__nav?.onActivate?.());
    expect(page.doc.querySelector(".bonsai-drg-glossary-tooltip")?.textContent).toContain("Kiting means backing away");
    await walk.press("onMoveUp");
    expect(at()).toBe("part 1");
    await walk.press("onMoveDown");
    expect(at()).toBe("kiting");
  });

  it("the word shows its short hint while the highlight is on it, coming from above and from below", async () => {
    const { page, walk, at } = drawOnHelpful(ANSWERS[0]![1], focused);
    const hint = () => page.doc.querySelector(".bonsai-drg-glossary-tooltip");
    for (const [key, next] of [["onMoveUp", "part 1"], ["onMoveDown", HELPFUL]] as const) {
      await walk.press(key);
      expect(at()).toBe("kiting");
      expect(hint()?.textContent, `the hint after ${key}`).toBeTruthy();
      expect(hint()!.textContent).not.toContain("A again");
      await walk.press(key);
      expect(at()).toBe(next);
      expect(hint()).toBeNull();
    }
  });

  /* Content places from the Deck's long answer: its last word 677.9 to 692.9, the answer's end 761.8. */
  it.each([
    ["wholly on screen", 307.8, 307.8],
    ["wholly on screen, close under the tab header", 610, 610],
    ["cut off by the tab header", 640, 677.9 - 48 - 8],
    ["cut off by the bottom row", 25, 25 + 7],
  ])("Up from Helpful onto a word %s: the page stands at %d, then at %d", async (where, start, wanted) => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      const { page, walk, at } = drawOnHelpful(ANSWERS[0]![1], focused);
      const pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
      Object.defineProperty(pane, "clientHeight", { value: 717 });
      Object.defineProperty(pane, "scrollHeight", { value: 2000 });
      const place = (el: HTMLElement, top: number, bottom: number, scrolls = true) => {
        el.getBoundingClientRect = () => {
          const by = scrolls ? pane.scrollTop : 0;
          return { top: top - by, bottom: bottom - by, left: 0, right: 300, width: 300, height: bottom - top } as DOMRect;
        };
      };
      const dock = pane.appendChild(page.doc.createElement("div"));
      dock.className = "bonsai-main-tab-dock";
      place(pane, 48, 765, false);
      place(dock, 661.6, 765, false);
      const bubble = page.host.querySelector<HTMLElement>(".bonsai-chat-ai-bubble")!;
      const word = page.host.querySelector<HTMLElement>(".bonsai-drg-glossary-term")!;
      place(bubble, 150, 761.8);
      place(page.host.querySelector<HTMLElement>(".bonsai-answer-stop")!, 159, 752.8);
      place(word, 677.9, 692.9);
      place(walk.byName(HELPFUL), 808.4, 836.4);
      pane.scrollTop = start;
      /* A transfer onto the whole answer is noted: Steam glides the whole answer after it. */
      const toWholeAnswer = vi.fn(() => true);
      registerAnswerBubbleNav("live", { current: { TakeFocus: toWholeAnswer } });
      await walk.press("onMoveUp");
      expect(at()).toBe("kiting");
      if (toWholeAnswer.mock.calls.length > 0) steamBubbleGlide(bubble, pane, 48, 765);
      if (where === "wholly on screen") expect(pane.scrollTop).toBeCloseTo(wanted, 0);
      steamGlide(word, pane, "padded", { paneTop: 48, dockTop: 661.6, steamTopMargin: true });
      act(() => void vi.advanceTimersByTime(1000));
      expect(pane.scrollTop).toBeCloseTo(wanted, 0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("a word under a shut cover is never a stop, the cover is one both ways", async () => {
    const answer = `${part("Keep kiting the swarm.")}\n\n\`\`\`bonsai-spoiler\nSave an overclock.\n\`\`\``;
    const { page, walk } = drawOnHelpful(answer, focused);
    expect(page.host.querySelector(".bonsai-spoiler-reveal-target")).not.toBeNull();
    const up = await walk.walk("onMoveUp", "part 1");
    const down = await walk.walk("onMoveDown", HELPFUL);
    expect(up).toEqual([HELPFUL, COVER, "kiting", "part 1"]);
    expect(down).toEqual(["part 1", "kiting", COVER, HELPFUL]);
  });

  it.each(WALK_RULES.map((rule) => [rule ?? "no scroll", rule] as const))(
    "A on a cover puts the highlight on tap to hide, which is a stop both ways, and B shuts it with the highlight on it (%s)",
    async (_rule, rule) => {
      const answer = `${part("Go home first.")}\n\n\`\`\`bonsai-spoiler\nThe door is behind the statue.\n\`\`\``;
      const { page, walk, at } = drawOnHelpful(answer, focused);
      const { scrolled } = rule ? glideEveryPress(page, rule) : { scrolled: () => 0 };
      expect(await walk.walk("onMoveUp", "part 1")).toEqual([HELPFUL, COVER, "part 1"]);
      await walk.press("onMoveDown");
      expect(at()).toBe(COVER);
      const press = async (kind: "onActivate" | "onCancelButton") => {
        /* The highlight may stand on the button inside the stop. */
        const stop = page.ring()!.closest<PanelNavEl>(".bonsai-spoiler-reveal-target, .bonsai-spoiler-collapse-target")!;
        await act(async () => void stop.__nav![kind]!({ preventDefault: () => {} }));
      };
      await press("onActivate");
      expect(at()).toBe(HIDE);
      expect(await walk.walk("onMoveDown", HELPFUL)).toEqual([HIDE, HELPFUL]);
      /* A press on the way up may read the answer on by scrolling, with the highlight where it is. */
      const up = [at()];
      for (let i = 0; i < 6 && at() !== "part 1"; i += 1) {
        const before = `${at()} ${scrolled()}`;
        await walk.press("onMoveUp");
        expect(`${at()} ${scrolled()}`, "a press that did nothing").not.toBe(before);
        if (at() !== up[up.length - 1]) up.push(at());
      }
      expect(up).toEqual([HELPFUL, HIDE, "part 1"]);
      await walk.press("onMoveDown");
      expect(at()).toBe(HIDE);
      await press("onCancelButton");
      expect(at()).toBe(COVER);
    },
  );
});
