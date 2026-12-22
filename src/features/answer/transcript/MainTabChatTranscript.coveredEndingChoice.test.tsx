/**
 * Title: On a covered ending answer, the follow-up choice shows only after the cover is opened (plan 109 G5, card A)
 * Purpose: Pin board 8 tab 5's pick A at the level the Deck check looks at: what is drawn and where Steam's ring
 *          goes. An ending question's whole answer sits behind one cover (spoilers/ending_question_cover.py); the
 *          AI's follow-up question and its "A." / "B." buttons were drawn under the shut cover, in plain view, and
 *          their words can hint at the ending (Deck, 20 November, "How does Hollow Knight end?", both tries).
 *          With the cover shut the choice is not drawn and not a stop; A on the cover opens it, the ring goes to
 *          "Spoiler — tap to hide" and the choice appears under the answer, reachable by Down; B closes the cover
 *          and the choice goes with it.
 *          The real transcript is drawn into the panel's page with the chat's name above it and the dock's chips
 *          and question box under it; Steam's glide runs after every press (three rules); every walk is bounded
 *          and visits no stop twice; the ring is checked to be on a drawn stop after every press and after A and B.
 * Used for: MainTabChatTranscript.tsx (the choice's gate), strategyBranchesBehindCover.ts (the gate itself).
 * Solves: Before the fix the shut cover's walk went cover > "A." > "B." and the choice's words were on screen.
 * Does not: Model the stream (the choice is never drawn while an answer is still arriving), or a touch tap.
 */
import React from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CHAT_NAME,
  QUESTION_BOX,
  drawChatNameAbove,
  drawDockUnder,
  glideEveryPress,
  transcriptPanelEachTest,
  walkOnScreen,
  type TranscriptWalk,
} from "../../../test-harness/transcriptPanelWalk";
import { DECK_SCREEN, steamGlide, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { LINE, chatProps } from "../../../test-harness/earlierListTestKit";
import { repoRoot } from "../../../test-harness/repoPaths";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";
import { clearGlossary, primeGlossary } from "../../../test-harness/glossaryTestTerms";
import type { AskThreadCollapsedTurn, StrategyGuideBranchesPayload } from "../../../types/bonsaiUi";

/*
 * Steam's Focusable on the panel's page, and its A: the stand-in keeps the move handlers only, so the cover's own
 * `onActivate` (what A calls on the Deck) is kept on the element here, for `pressA` below.
 */
vi.mock("@decky/ui", async () => {
  const base = await (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi();
  const Inner = base.Focusable as React.ElementType;
  const Focusable = React.forwardRef<HTMLElement, Record<string, unknown>>(function WithActivate(props, ref) {
    const keep = (el: HTMLElement | null) => {
      if (el) (el as HTMLElement & { __activate?: unknown }).__activate = props.onActivate;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    };
    return <Inner {...props} ref={keep} />;
  });
  return { ...base, Focusable };
});

import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

type Case = { name: string; question: string; finished: string };
const CASES = (
  JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "ending-cover-answers.json"), "utf-8")) as { cases: Case[] }
).cases;

/** What the Deck showed on 20 November (plan 107 block A2, row P106-ENDING-COVER-01, try 1). */
const BRANCHES: StrategyGuideBranchesPayload = {
  question: "What is your current focus in Hollow Knight?",
  options: [
    { id: "explore", label: "Exploring the kingdom and finding abilities" },
    { id: "final", label: "Preparing for the final confrontation" },
  ],
};
/* The choice buttons by their letter: a stop's own words are cut to 40 letters, too short to tell A from its words. */
const A = "A.";
const B = "B.";
const COVER = "cover";
const HIDE = "tap to hide";
const WORD = "word:bench";
const STAMP =
  ".bonsai-drg-glossary-term, .bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-chat-summary-note, .bonsai-kb-notes-block";

/** Two older questions above, so the turn starts lower and the walk has to scroll. */
const OLDER: AskThreadCollapsedTurn[] = [
  { id: "t-a", question: "where is the first charm", answer: "In the Crossroads." },
  { id: "t-b", question: "where is Greenpath", answer: "Past the Crossroads, to the west." },
];

const panel = transcriptPanelEachTest();
const page = () => panel.page();
beforeEach(() => resetSpoilerFenceOpenCountForTests());
/* Every test starts with no tap-to-define words held, so none leans on what an earlier one left. */
beforeEach(() => clearGlossary());

function names(el: HTMLElement): string | null {
  if (el.classList.contains("bonsai-drg-glossary-term")) return `word:${el.querySelector(".bonsai-drg-glossary-term-text")?.textContent?.trim().toLowerCase()}`;
  if (el.classList.contains("bonsai-strategy-branch-btn")) return el.textContent?.trim().slice(0, 2) ?? null;
  if (el.closest(".bonsai-spoiler-reveal-target")) return COVER;
  if (el.closest(".bonsai-spoiler-collapse-target")) return HIDE;
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return `question:${el.textContent?.slice(0, 16)}`;
  if (el.classList.contains("bonsai-chat-turn-row-header")) return `older row:${el.textContent?.slice(0, 16)}`;
  return null;
}

function endingTurn(c: Case, answer = c.finished): AskThreadCollapsedTurn {
  return { id: "t-end", question: c.question, answer };
}

function props(turn: AskThreadCollapsedTurn): MainTabChatTranscriptProps {
  return chatProps(
    {
      askMode: "strategy",
      strategySpoilerMaskingEnabled: true,
      strategyGuideBranches: BRANCHES,
      onStrategyBranchPick: () => {},
      lastExchange: { question: turn.question, answer: turn.answer },
    },
    [...OLDER, turn],
    turn.id,
  );
}

/**
 * The screen, drawn, with its tap-to-define words already answered. They are asked for at the first drawing, and their
 * arrival draws the answer's text afresh, an opened cover shut again. On the Deck they normally land before
 * anyone can press.
 */
async function drawScreen(turn: AskThreadCollapsedTurn): Promise<TranscriptWalk> {
  const s = panel.draw(<MainTabChatTranscript {...props(turn)} />, STAMP, names);
  await act(async () => {});
  drawChatNameAbove(page());
  drawDockUnder(page(), s, chipRowExitUp);
  return s;
}

/** The ring is on a stop that is drawn: connected, inside the page, and one of the stops Steam can see. */
function ringIsOnADrawnStop(s: TranscriptWalk): string {
  const ring = page().ring();
  expect(ring, "the ring is on nothing").not.toBeNull();
  expect(ring!.isConnected, `the ring sits on a stop that is not drawn (${s.nameOf(ring)})`).toBe(true);
  return s.nameOf(ring);
}

/**
 * A on the ring, as Steam delivers it on the Deck: the Focusable's own `onActivate`, on the ring or around it. Under a
 * glide rule Steam then scrolls the stop the ring landed on into view (the Deck's dock top, as glideEveryPress has it).
 */
async function pressA(rule?: SteamScrollRule): Promise<void> {
  await act(async () => {
    for (let el = page().ring() as (HTMLElement & { __activate?: () => void }) | null; el; el = el.parentElement as typeof el) {
      if (typeof el.__activate === "function") {
        el.__activate();
        break;
      }
    }
    await Promise.resolve();
  });
  await act(async () => {
    await Promise.resolve();
  });
  const pane = page().host.querySelector<HTMLElement>(".TabContentsScroll")!;
  const ring = page().ring();
  if (rule && ring && pane.contains(ring)) steamGlide(ring, pane, rule, { paneTop: DECK_SCREEN.paneTop, dockTop: 290 });
}

const choiceOnScreen = () => page().host.querySelectorAll(".bonsai-strategy-branch-picker").length;
const RULES: SteamScrollRule[] = ["top", "padded", "center"];

/**
 * Up from "tap to hide" until the ring leaves the answer: no press claimed while the ring stays put and the pane
 * does not move (the first G5c fix made the hide line a dead end: every further Up claimed, nothing moved), and the
 * stop it leaves to is not one already walked.
 */
async function upOutOfTheAnswer(s: TranscriptWalk, scrolled: () => number, trail: string[]): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const ring = page().ring();
    const shown = scrolled();
    const how = await s.press("onMoveUp");
    expect(how === "declined" || page().ring() !== ring || scrolled() !== shown, `Up claimed on ${s.nameOf(ring)} and nothing moved`).toBe(true);
    /*
     * Declined on a stop the stand-in cannot step from (the hide line's Focusable holds its button, so the stand-in
     * counts the button as the stop): Steam's own step up is the stop drawn before that button.
     */
    if (how === "declined" && page().ring() === ring && ring) {
      const all = s.stops();
      const prev = all[all.findIndex((el) => ring.contains(el)) - 1];
      expect(prev, `nothing above ${s.nameOf(ring)} for Steam to step to`).toBeTruthy();
      act(() => page().steamMove(prev!));
    }
    const now = page().ring();
    if (now && !now.closest(".bonsai-chat-ai-bubble")) {
      expect(trail, `${s.nameOf(now)} visited twice: ${trail.join(" > ")}`).not.toContain(s.nameOf(now));
      return s.nameOf(now);
    }
  }
  throw new Error(`Up never left the answer: ${trail.join(" > ")}`);
}

describe.each(CASES)("an ending answer under its cover ($name)", (c) => {
  it("draws no follow-up choice while the cover is shut: none of its words, no stop", async () => {
    const s = await drawScreen(endingTurn(c));
    const text = page().host.textContent ?? "";
    expect(choiceOnScreen()).toBe(0);
    expect(text).not.toContain(BRANCHES.question);
    const stopNames = s.stops().map(s.nameOf);
    expect(stopNames).toContain(COVER);
    expect(stopNames).not.toContain(A);
    expect(stopNames).not.toContain(B);
  });

  it("still waits behind the cover when the back end's footer follows it", async () => {
    const s = await drawScreen(endingTurn(c, `${c.finished}\n\n*Sources: the game's own wiki.*`));
    expect(choiceOnScreen()).toBe(0);
    expect(s.stops().map(s.nameOf)).toContain(COVER);
  });

  it.each(RULES)("%s glide: shut, Down from the chat's name meets the cover and never A or B; Up is the mirror", async (rule) => {
    const s = await drawScreen(endingTurn(c));
    const { onScreen, scrolled } = glideEveryPress(page(), rule);
    s.put(CHAT_NAME);
    const down = await walkOnScreen(page(), s, "onMoveDown", QUESTION_BOX, onScreen);
    if (process.env.WALK_DEBUG) console.log("SHUT DOWN", rule, down.join(" > "));
    expect(down[down.length - 1], down.join(" > ")).toBe(QUESTION_BOX);
    expect(down, down.join(" > ")).toContain(COVER);
    expect(down, down.join(" > ")).not.toContain(A);
    expect(down, down.join(" > ")).not.toContain(B);
    expect(scrolled(), "the walk never made Steam scroll: the glide was not tested").toBeGreaterThan(0);

    /* Up from the question box comes back to the cover with no choice on the way. (Up from the cover itself is the
       answer's own walk, unchanged here, and the stand-in cannot follow it: its stop is the cover's inner button.) */
    const up = await walkOnScreen(page(), s, "onMoveUp", COVER, onScreen);
    if (process.env.WALK_DEBUG) console.log("SHUT UP  ", rule, up.join(" > "));
    expect(up, up.join(" > ")).toEqual([QUESTION_BOX, "suggestion chips", "Show details", "Suggest as a tip", COVER]);
  });

  it.each(RULES)("%s glide: A on the cover puts the ring on tap to hide, then the choice appears and Down reaches A and B", async (rule) => {
    const s = await drawScreen(endingTurn(c));
    const { onScreen } = glideEveryPress(page(), rule);
    s.put(COVER);
    await pressA(rule);
    expect(ringIsOnADrawnStop(s), "A did not hand the ring to the open cover's hide line").toBe(HIDE);
    onScreen();
    expect(choiceOnScreen(), "the choice did not appear once the cover was opened").toBe(1);
    expect(page().host.textContent).toContain(BRANCHES.question);

    const down = await walkOnScreen(page(), s, "onMoveDown", QUESTION_BOX, onScreen);
    if (process.env.WALK_DEBUG) console.log("OPEN DOWN", rule, down.join(" > "));
    expect(down[down.length - 1], down.join(" > ")).toBe(QUESTION_BOX);
    const at = down.indexOf(A);
    expect(at, down.join(" > ")).toBeGreaterThan(0);
    expect(down[at + 1], down.join(" > ")).toBe(B);

    /* Up from A goes back to the open cover's "tap to hide" line, where Down came from (plan 109 G5b). */
    const up = await walkOnScreen(page(), s, "onMoveUp", HIDE, onScreen);
    if (process.env.WALK_DEBUG) console.log("OPEN UP  ", rule, up.join(" > "));
    expect(up.slice(-3, -1), up.join(" > ")).toEqual([B, A]);
    expect(up[up.length - 1], up.join(" > ")).toBe(HIDE);
  });

  /*
   * The Deck, 2 December (block D1b, plan109-P109-G5-COVER-01.json): Down went tap to hide > A > B, but Up from A
   * went to "Answer, part 1" and skipped tap to hide. Up from A lands on tap to hide, and the walk between them is
   * the same both ways.
   */
  it.each(RULES)("%s glide: cover open, Up from A lands on tap to hide, the mirror of Down, and Up goes on out", async (rule) => {
    const s = await drawScreen(endingTurn(c));
    const { onScreen, scrolled } = glideEveryPress(page(), rule);
    s.put(COVER);
    await pressA(rule);
    expect(ringIsOnADrawnStop(s)).toBe(HIDE);
    onScreen();

    const down = await walkOnScreen(page(), s, "onMoveDown", B, onScreen);
    if (process.env.WALK_DEBUG) console.log("HIDE DOWN", rule, down.join(" > "));
    expect(down, down.join(" > ")).toEqual([HIDE, A, B]);

    const up = await walkOnScreen(page(), s, "onMoveUp", HIDE, onScreen);
    if (process.env.WALK_DEBUG) console.log("B UP     ", rule, up.join(" > "));
    expect(up, up.join(" > ")).toEqual([B, A, HIDE]);
    expect(ringIsOnADrawnStop(s)).toBe(HIDE);
    await upOutOfTheAnswer(s, scrolled, up);
  });

  it("B on tap to hide closes the cover: the ring goes back on the cover and the choice goes with it", async () => {
    const s = await drawScreen(endingTurn(c));
    s.put(COVER);
    await pressA();
    expect(choiceOnScreen()).toBe(1);
    expect(ringIsOnADrawnStop(s)).toBe(HIDE);
    expect(await s.button("onCancelButton")).toBe(true);
    expect(ringIsOnADrawnStop(s)).toBe(COVER);
    expect(choiceOnScreen()).toBe(0);
    expect(s.stops().map(s.nameOf)).not.toContain(A);
  });
});

/*
 * The Deck, 2 December (block P2, plan109-P109-G5B-COVER-UP-01-try2.json): an opened ending answer with an underlined
 * tap-to-define word ("bench"). Down went tap to hide > bench > A, but Up from A jumped back to tap to hide and skipped
 * the word. Up is the exact mirror of Down: B > A > the word > tap to hide.
 */
const HK_APP = "367520";
const BENCH = {
  id: "bench",
  term: "bench",
  peek: "A seat where you rest and save.",
  full: "A bench is where you rest, save your game and change your charms.",
  gameTitle: "Hollow Knight",
};
const BENCH_ANSWER =
  "```bonsai-spoiler\nRest at a bench before the last fight, then strike the Hollow Knight down.\n\n" +
  "The story then concludes with the player ascending to the Light.\n```";

describe("an ending answer with an underlined word under its cover", () => {
  afterEach(() => clearGlossary());
  it.each(RULES)("%s glide: cover open, Down tap to hide > word > A > B, Up B > A > word > tap to hide > out", async (rule) => {
    primeGlossary(HK_APP, [BENCH]);
    const s = await drawScreen({ ...endingTurn(CASES[0]!, BENCH_ANSWER), appId: HK_APP });
    const { onScreen, scrolled } = glideEveryPress(page(), rule);
    s.put(COVER);
    await pressA(rule);
    expect(ringIsOnADrawnStop(s)).toBe(HIDE);
    onScreen();

    const down = await walkOnScreen(page(), s, "onMoveDown", B, onScreen);
    if (process.env.WALK_DEBUG) console.log("WORD DOWN", rule, down.join(" > "));
    expect(down, down.join(" > ")).toEqual([HIDE, WORD, A, B]);

    const up = await walkOnScreen(page(), s, "onMoveUp", HIDE, onScreen);
    if (process.env.WALK_DEBUG) console.log("WORD UP  ", rule, up.join(" > "));
    expect(up, up.join(" > ")).toEqual([B, A, WORD, HIDE]);
    expect(ringIsOnADrawnStop(s)).toBe(HIDE);
    const out = await upOutOfTheAnswer(s, scrolled, up);
    if (process.env.WALK_DEBUG) console.log("WORD OUT ", rule, out);
  });
});

/*
 * The Deck, 14 December (plan111-P111-M3-COVER-WORD-UP.json): with the cover already open, Down from "Your question"
 * landed on "Answer, part 1", not on "tap to hide". Every way in from above lands on "tap to hide", and the whole walk
 * from the question to the question box and back is the same list both ways (the maintainer's pick, board 10 tab 6: an
 * underlined word in the opened cover stays a stop).
 */
const CHARM = { ...BENCH, id: "charm", term: "charm", peek: "A badge that changes how you fight." };
const TWO_WORDS_ANSWER = BENCH_ANSWER.replace("then strike", "put your best charm on, then strike");
const NO_MATCH = "*No close match in my notes, this answer leans on the model's own knowledge.*";
const WAYS: Array<{ name: string; answer: string; stops: string[] }> = [
  { name: "no word", answer: CASES[0]!.finished, stops: [HIDE] },
  { name: "one word", answer: BENCH_ANSWER, stops: [HIDE, WORD] },
  { name: "two words", answer: TWO_WORDS_ANSWER, stops: [HIDE, WORD, "word:charm"] },
  { name: "a line of the plugin's own above the cover", answer: `${NO_MATCH}\n\n${BENCH_ANSWER}`, stops: ["section 0", HIDE, WORD] },
];
const UNDER_THE_ANSWER = [A, B, "Suggest as a tip", "Show details", "suggestion chips", QUESTION_BOX];

describe.each(WAYS)("into an ending answer whose cover is already open, from above ($name)", ({ answer, stops }) => {
  beforeEach(() => primeGlossary(HK_APP, [BENCH, CHARM]));
  afterEach(() => clearGlossary());
  const QUESTION = `question:${CASES[0]!.question.slice(0, 16)}`;

  async function opened(rule: SteamScrollRule) {
    const s = await drawScreen({ ...endingTurn(CASES[0]!, answer), appId: HK_APP });
    const glide = glideEveryPress(page(), rule);
    s.put(COVER);
    await pressA(rule);
    expect(ringIsOnADrawnStop(s)).toBe(HIDE);
    return { s, ...glide };
  }

  it.each(RULES)("%s glide: Down from the question to the question box, and Up is the same list reversed", async (rule) => {
    const { s, onScreen } = await opened(rule);
    s.put(QUESTION);
    const down = await walkOnScreen(page(), s, "onMoveDown", QUESTION_BOX, onScreen);
    if (process.env.WALK_DEBUG) console.log("QUESTION DOWN", rule, down.join(" > "));
    expect(down, down.join(" > ")).toEqual([QUESTION, ...stops, ...UNDER_THE_ANSWER]);

    const up = await walkOnScreen(page(), s, "onMoveUp", HIDE, onScreen);
    if (stops[0] !== HIDE) {
      /* A line above the cover is one more stop going Up; under the "top" rule a press may first only scroll. */
      for (let i = 0; i < 3 && ringIsOnADrawnStop(s) === HIDE; i++) await s.press("onMoveUp");
      up.push(ringIsOnADrawnStop(s));
      onScreen();
    }
    if (process.env.WALK_DEBUG) console.log("QUESTION UP  ", rule, up.join(" > "));
    expect(up, up.join(" > ")).toEqual([...stops, ...UNDER_THE_ANSWER].reverse());
  });

  it("Down from the older questions' line above goes to the question, then the same first stop", async () => {
    const { s } = await opened("padded");
    const older = page().host.querySelector<HTMLElement>(LINE)!;
    older.setAttribute("tabindex", "0");
    act(() => page().steamMove(older));
    await s.press("onMoveDown");
    expect(s.nameOf(page().ring())).toBe(QUESTION);
    await s.press("onMoveDown");
    expect(s.nameOf(page().ring())).toBe(stops[0]);
  });

  it("the panel's page without the browser's focus: every Down from the question still moves the ring, to the first button", async () => {
    const { s } = await opened("padded");
    s.put(QUESTION);
    page().setFocused(false);
    const down = [ringIsOnADrawnStop(s)];
    while (down[down.length - 1] !== A && down.length < 10) {
      await s.press("onMoveDown");
      const now = ringIsOnADrawnStop(s);
      expect(down, `${now} twice: ${down.join(" > ")}`).not.toContain(now);
      down.push(now);
    }
    if (process.env.WALK_DEBUG) console.log("LOST FOCUS DOWN", down.join(" > "));
    expect(down[down.length - 1], down.join(" > ")).toBe(A);
  });
});

/*
 * The live turn draws the same gate. Only the shut half is pinned here: in this stand-in A on a live turn's cover does
 * not open it, with or without a choice (seen while writing this test; not this change's). On the Deck the finished
 * answer becomes its saved twin at once (useChatSlots.applySlotTranscript), which is the turn walked above.
 */
describe("the same on the live turn, before the chat reload makes it a saved one", () => {
  it("holds the choice back while the cover is shut", () => {
    const c = CASES[0]!;
    const live = chatProps(
      {
        askMode: "strategy",
        strategySpoilerMaskingEnabled: true,
        strategyGuideBranches: BRANCHES,
        onStrategyBranchPick: () => {},
        askThreadDisplayQuestion: c.question,
        ollamaResponse: c.finished,
        lastExchange: { question: c.question, answer: c.finished },
      },
      [],
      "live",
    );
    const s = panel.draw(<MainTabChatTranscript {...live} />, STAMP, names);
    expect(s.stops().map(s.nameOf)).toContain(COVER);
    expect(choiceOnScreen()).toBe(0);
  });
});

describe("an answer that does not open with a cover keeps its choice in view", () => {
  it("draws the choice under an answer whose cover sits after a plain first sentence", async () => {
    const turn: AskThreadCollapsedTurn = {
      id: "t-boss",
      question: "how do I get past the Watcher Knights",
      answer: "Fight them one at a time.\n\n```bonsai-spoiler\nA second one joins at half health.\n```",
    };
    await drawScreen(turn);
    expect(choiceOnScreen()).toBe(1);
  });

  it("draws the choice when covers are switched off, even on an ending answer", () => {
    const turn = endingTurn(CASES[0]!);
    panel.draw(<MainTabChatTranscript {...props(turn)} strategySpoilerMaskingEnabled={false} />, STAMP, names);
    expect(choiceOnScreen()).toBe(1);
  });
});
