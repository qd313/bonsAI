/**
 * Title: Up through an answer with underlined words and covers in one part, to the question above it
 *
 * Purpose: The Deck's answer (workshop:test-evidence/plan118-T7-UP-LOOP.png): a word, a shut cover, more words, all in one
 * part. Up went from the whole answer to the cover, to the word and back to the whole answer, for ever. The question, the
 * chat's name and the tabs were out of reach.
 *
 * Used for: answerBubbleWordsUp.ts and the way in from the row under the answer (buildReplyActionsElement.tsx), through the
 * real transcript, with the panel's page in and out of the browser's focus and under Steam's scroll rules.
 *
 * Solves: Up meets each word and cover once, last to first, and then the question. Down is as it was.
 *
 * Does not: Know Steam's own step out of an answer to an older question, which has no Retry (there the press is Steam's).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { glideEveryPress, transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { WALK_RULES } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { clearGlossary, primeGlossary } from "../../../test-harness/glossaryTestTerms";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

/* Steam's transfer onto a part of an answer lands on the part, also with a word inside it (wordsLostFocus.test.tsx). */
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

const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-drg-glossary-term, .bonsai-spoiler-reveal-target";
/** A game with no spoiler profile of its own here, so a cover in the answer stays shut. */
const GAME = "367520";
const HELPFUL = "Mark reply helpful";
const QUESTION = "Your question";
const PART = "the whole part";

/** The back end puts a sentence under a cover without a blank line, so the cover stays inside the part. */
const cover = (words: string) => `\n\`\`\`bonsai-spoiler\n${words}\n\`\`\`\n`;
const DECK = `Keep kiting him. Dodge sideways.${cover("Hornet is faster than him.")}Heal after the slam.`;

function drawOnHelpful(answer: string, focused: boolean) {
  const page = panel.page();
  const question = "how do I beat him";
  const props = chatProps(
    {
      onReplyFeedback: () => {},
      liveReplyFeedbackRating: null,
      onRetryLastResponse: () => {},
      askThreadDisplayQuestion: question,
      ollamaResponse: answer,
      ollamaContext: { app_id: GAME, app_context: "active", app_name: "Hollow Knight" } as MainTabChatTranscriptProps["ollamaContext"],
      lastExchange: { question, answer } as MainTabChatTranscriptProps["lastExchange"],
      transparencySnapshot: { route: "ollama", success: true } as unknown as MainTabChatTranscriptProps["transparencySnapshot"],
    },
    [],
    "live",
  );
  const covers = () => Array.from(page.host.querySelectorAll(".bonsai-spoiler-reveal-target"));
  const names = (el: HTMLElement) => {
    if (el.classList.contains("bonsai-answer-stop")) return PART;
    const shut = el.closest(".bonsai-spoiler-reveal-target");
    return shut ? `cover ${covers().indexOf(shut) + 1}` : null;
  };
  const walk = panel.draw(<MainTabChatTranscript {...props} />, STAMP, names);
  expect(page.host.querySelectorAll(".bonsai-answer-stop"), "all of it is one part").toHaveLength(1);
  walk.put(HELPFUL);
  page.setFocused(focused);
  return { page, walk };
}

beforeEach(() => primeGlossary(GAME));
afterEach(() => clearGlossary());

/** The answer, and its stops from the top. */
const MIXES: Array<[string, string, string[]]> = [
  ["a word, a cover, text (the Deck's)", DECK, ["kiting", "cover 1"]],
  ["a word, a cover at the end", `Keep kiting him.${cover("Hornet is faster.")}`, ["kiting", "cover 1"]],
  ["two words, a cover", `Kite, then overclock.${cover("Hornet is faster.")}Heal after.`, ["Kite", "overclock", "cover 1"]],
  ["a word, a cover, a word", `Keep kiting him.${cover("Hornet is faster.")}Save an overclock.`, ["kiting", "cover 1", "overclock"]],
  ["a word, two covers", `Keep kiting him.${cover("Hornet is faster.")}Rest.${cover("Another one.")}Heal.`, ["kiting", "cover 1", "cover 2"]],
  ["a cover, a word, a cover", `He dives.${cover("Hornet is faster.")}Keep kiting him.${cover("Another one.")}Heal.`, ["cover 1", "kiting", "cover 2"]],
  ["a cover first, a word under it", `${cover("Hornet is faster.")}Keep kiting him.`, ["cover 1", "kiting"]],
  ["a cover and no word", `He dives.${cover("Hornet is faster.")}Heal after.`, ["cover 1"]],
];

describe.each([["kept", true], ["lost", false]] as const)("the page's focus %s", (_name, focused) => {
  describe.each(MIXES)("%s", (_what, answer, stops) => {
    it.each(WALK_RULES.map((rule) => [rule ?? "no scroll", rule] as const))("Up meets each once and gets to the question (%s)", async (_rule, rule) => {
      const { page, walk } = drawOnHelpful(answer, focused);
      const { scrolled } = rule ? glideEveryPress(page, rule) : { scrolled: () => 0 };
      const up = [HELPFUL];
      for (let i = 0; i < 12 && up[up.length - 1] !== QUESTION; i += 1) {
        const before = `${up[up.length - 1]} ${scrolled()}`;
        await walk.press("onMoveUp");
        const now = walk.nameOf(page.ring());
        /* A press may read the answer on by scrolling, with the highlight where it is. */
        expect(`${now} ${scrolled()}`, `a press that did nothing: ${up.join(" > ")}`).not.toBe(before);
        expect(walk.nameOf(page.active()), "the page's focus is where the highlight is").toBe(now);
        if (now !== up[up.length - 1]) up.push(now);
      }
      /* The box of the part may be a stop too, once. */
      expect(new Set(up).size, up.join(" > ")).toBe(up.length);
      expect(up.filter((name) => name !== PART)).toEqual([HELPFUL, ...[...stops].reverse(), QUESTION]);
    });
  });

  it("in the Deck's own places: the whole part, the cover, the word, the question", async () => {
    const { page, walk } = drawOnHelpful(DECK, focused);
    const place = (selector: string, top: number, bottom: number) => {
      page.host.querySelector<HTMLElement>(selector)!.getBoundingClientRect = () =>
        ({ top, bottom, left: 0, right: 270, width: 270, height: bottom - top }) as DOMRect;
    };
    place(".bonsai-chat-ai-bubble", 97, 231);
    place(".bonsai-answer-stop", 103, 226);
    place(".bonsai-drg-glossary-term", 108, 121);
    place(".bonsai-spoiler-reveal-target", 145, 199);
    expect(await walk.walk("onMoveUp", QUESTION)).toEqual([HELPFUL, PART, "cover 1", "kiting", QUESTION]);
  });

  it("Down from the question leaves the answer as before", async () => {
    const { walk } = drawOnHelpful(DECK, focused);
    walk.put(QUESTION);
    const down = await walk.walk("onMoveDown", HELPFUL);
    expect(down).toEqual([QUESTION, "cover 1", HELPFUL]);
  });
});
