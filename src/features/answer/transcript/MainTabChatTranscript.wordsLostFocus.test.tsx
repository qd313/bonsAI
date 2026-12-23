/**
 * Title: The underlined words of an answer, walked with the panel's page in and out of the browser's focus
 * Purpose: Pin what the Deck read with the page's focus gone (workshop:test-evidence/plan114-B7-LP-LOST.json): the
 *          underlined word was never a stop. Up went from Helpful straight to the answer's box, Down the same way
 *          back. With the page's focus the word is met both ways.
 * Used for: GlossaryTermChip.tsx (the word's own Steam nav node), through the real transcript.
 * Solves: The same presses must give the same stops in both states: one word, two in one part, words in two parts.
 *         A word under a shut cover is never a stop. Walked still and under Steam's three scroll rules.
 * Does not: Draw Steam's own frame round the word. Steam draws it, also with the page's focus gone (seen round the
 *           notes line in workshop:test-evidence/plan114-B2-DOCK-PADDING-focus-gone.png).
 */
import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { glideEveryPress, transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { WALK_RULES } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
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

const panel = transcriptPanelEachTest();

const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-details-divider, .bonsai-drg-glossary-term, .bonsai-spoiler-reveal-target";
/** A game with no spoiler profile of its own here, so a cover in the answer stays shut. */
const GAME = "367520";
const HELPFUL = "Mark reply helpful";
const COVER = "cover";
const names = (el: HTMLElement) =>
  el.classList.contains("bonsai-answer-stop") ? `part ${Number(el.getAttribute("data-bonsai-chunk-index")) + 1}`
  : el.closest(".bonsai-spoiler-reveal-target") ? COVER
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

  it("a word under a shut cover is never a stop", async () => {
    const answer = `${part("Keep kiting the swarm.")}\n\n\`\`\`bonsai-spoiler\nSave an overclock.\n\`\`\``;
    const { page, walk } = drawOnHelpful(answer, focused);
    expect(page.host.querySelector(".bonsai-spoiler-reveal-target")).not.toBeNull();
    const up = await walk.walk("onMoveUp", "part 1");
    const down = await walk.walk("onMoveDown", HELPFUL);
    expect(up).toEqual([HELPFUL, "kiting", "part 1"]);
    /* With the page's focus gone the part round the cover takes the ring in its place, and A there opens it. */
    expect(down).toEqual(["part 1", "kiting", focused ? COVER : "part 2", HELPFUL]);
  });
});
