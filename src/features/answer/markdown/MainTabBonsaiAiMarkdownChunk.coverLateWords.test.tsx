/**
 * Title: An opened spoiler cover stays open when the underlined words arrive late
 * Purpose: Pin what a player sees when a game's word list lands after they pressed A on a cover: the cover is
 *          still open, the highlight is still on the very same "Spoiler — tap to hide" line, and the words are
 *          underlined. With no words in the list nothing on screen moves either. The real transcript is drawn and
 *          the back end's answer is held back until after the press, for a finished answer and a live one.
 * Used for: MainTabBonsaiAiMarkdownChunk.tsx (its drawing rules must stay the same when the list changes) and
 *           glossaryStore.ts.
 * Solves: The list's arrival made new drawing rules, so React threw the answer away and drew it afresh: a fresh
 *         cover is shut, and the highlight was on an element that no longer existed.
 * Does not: Model Steam's own ring. The page's focus stands in for it, which is how these two lines are handed
 *           the highlight on the Deck (focusSpoilerFence).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";

import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "../transcript/MainTabChatTranscript";
import { resetSpoilerFenceOpenCountForTests } from "./MainTabBonsaiAiMarkdownChunk";
import { callDeckyWithTimeout } from "../../../shared/deckyCall";
import { announceKbLibraryChange, resetKbLibrarySignalForTests } from "../../knowledge-library/kbLibrarySignal";
import { TEST_GLOSSARY_TERMS, clearGlossary } from "../../../test-harness/glossaryTestTerms";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import type { SteamEl } from "../../../test-harness/steamRing";

vi.mock("../../../shared/deckyCall", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../shared/deckyCall")>()),
  callDeckyWithTimeout: vi.fn(),
}));

/* Steam's Focusable: it keeps the handlers Steam calls, so A can be pressed the way Steam presses it. */
vi.mock("@decky/ui", async () => ({
  ...(await import("../../../test-harness/fakeDeckyUi")),
  Focusable: (await import("../../../test-harness/steamRing")).SteamRingFocusable,
}));

const ANSWER =
  "Keep kiting between the waves.\n\n```bonsai-spoiler\nSave an overclock for the Dreadnought.\n```\n\nThen mine.";
/** Hollow Knight: a game whose answers keep their covers. The words themselves are only stand-ins. */
const COVERED_GAME = "367520";
const WORD = ".bonsai-drg-glossary-term";
const HIDE = ".bonsai-spoiler-collapse-target";

/** The back end's held answers, oldest first; a test lets them go when it wants the list to arrive. */
let held: ((terms: typeof TEST_GLOSSARY_TERMS) => void)[] = [];

async function listArrives(terms: typeof TEST_GLOSSARY_TERMS) {
  expect(held.length).toBeGreaterThan(0);
  await act(async () => held.splice(0).forEach((answer) => answer(terms)));
}

beforeEach(() => {
  clearGlossary();
  resetSpoilerFenceOpenCountForTests();
  held = [];
  vi.mocked(callDeckyWithTimeout).mockImplementation((method) =>
    method === "get_rag_corpus_glossary"
      ? new Promise((resolve) =>
          held.push((terms) =>
            resolve({
              ok: true,
              game_title: "Deep Rock Galactic: Survivor",
              terms: terms.map((t) => ({ id: t.id, term: t.term, alt_forms: t.altForms, peek: t.peek, full: t.full })),
            })
          )
        )
      : Promise.resolve({})
  );
});
afterEach(() => {
  clearGlossary();
  resetKbLibrarySignalForTests();
});

type Drawn = { turns: AskThreadCollapsedTurn[]; open: string; extra?: Partial<MainTabChatTranscriptProps> };
const finished: Drawn = {
  turns: [{ id: "t1", question: "how do I stay alive", answer: ANSWER, appId: COVERED_GAME }],
  open: "t1",
};
const finishedNamedGame: Drawn = {
  turns: [{ id: "t1", question: "how do I stay alive in Deep Rock Galactic: Survivor", answer: ANSWER }],
  open: "t1",
};
const newest: Drawn = {
  turns: [],
  open: "live",
  extra: { askThreadDisplayQuestion: "how do I stay alive in Deep Rock Galactic: Survivor", ollamaResponse: ANSWER },
};

/** Draws the answer, presses A on its cover, and gives back the line the highlight went to. */
async function openTheCover({ turns, open, extra }: Drawn) {
  const { container } = render(
    <MainTabChatTranscript
      {...chatProps({ strategySpoilerMaskingEnabled: true, onAskOllama: async () => {}, ...extra }, turns, open)}
    />
  );
  await act(async () => {});
  const cover = container.querySelector<SteamEl>(".bonsai-spoiler-reveal-target")!;
  cover.focus();
  act(() => void cover.__nav!.onButtonDown!({ detail: { button: 1 } }));
  const line = container.querySelector<HTMLElement>(HIDE)!;
  expect(line).not.toBeNull();
  expect(document.activeElement).toBe(line);
  return { container, line };
}

function expectStillOpenAndLit(container: HTMLElement, line: HTMLElement) {
  expect(container.querySelector(".bonsai-spoiler-reveal-target")).toBeNull();
  expect(container.querySelector(HIDE)).toBe(line);
  expect(document.activeElement).toBe(line);
}

describe.each([
  ["an earlier answer about the running game", finished],
  ["an earlier answer about a named game", finishedNamedGame],
  ["the newest answer", newest],
])("the word list arrives after A on the cover: %s", (_name, over) => {
  it("keeps the cover open and the highlight on it, and underlines the words", async () => {
    const { container, line } = await openTheCover(over);
    expect(container.querySelector(WORD)).toBeNull();
    await listArrives(TEST_GLOSSARY_TERMS);
    expectStillOpenAndLit(container, line);
    expect([...container.querySelectorAll(WORD)].map((el) => el.textContent)).toEqual(["kiting", "overclock"]);
  });

  it("keeps the cover open and the highlight on it when the game has no words", async () => {
    const { container, line } = await openTheCover(over);
    await listArrives([]);
    expectStillOpenAndLit(container, line);
    expect(container.querySelector(WORD)).toBeNull();
  });
});

describe("the word list changes while an opened cover is on screen", () => {
  it("keeps the highlight on a word inside the cover that is in both lists", async () => {
    const { container, line } = await openTheCover(finished);
    await listArrives(TEST_GLOSSARY_TERMS);
    const word = container.querySelector<HTMLElement>(`.bonsai-spoiler-expanded ${WORD}`)!;
    word.focus();
    expect(document.activeElement).toBe(word);
    act(() => announceKbLibraryChange({ installed: true, path: "", version: "2" }));
    await listArrives(TEST_GLOSSARY_TERMS.map((t) => ({ ...t, peek: `${t.peek} New.` })));
    expect(container.querySelector(HIDE)).toBe(line);
    expect(document.activeElement).toBe(word);
  });

  /** Other words, all in the same answer: "waves" is outside the cover, "Dreadnought" inside it. */
  const OTHER_WORDS = ["waves", "Dreadnought"].map((term) => ({ ...TEST_GLOSSARY_TERMS[0]!, id: term, term, altForms: [] }));
  const underlined = (root: ParentNode) => [...root.querySelectorAll(WORD)].map((el) => el.textContent);

  it.each([
    ["different words: the old underlines go and the new ones come", OTHER_WORDS, ["waves", "Dreadnought"], ["Dreadnought"]],
    ["no words: every underline goes", [], [], []],
  ])("%s, and the cover stays open", async (_name, next, everywhere, insideCover) => {
    const { container, line } = await openTheCover(finished);
    await listArrives(TEST_GLOSSARY_TERMS);
    expect(underlined(container)).toEqual(["kiting", "overclock"]);
    act(() => announceKbLibraryChange({ installed: true, path: "", version: "2" }));
    await listArrives(next);
    expectStillOpenAndLit(container, line);
    expect(underlined(container)).toEqual(everywhere);
    expect(underlined(container.querySelector(".bonsai-spoiler-expanded")!)).toEqual(insideCover);
    expect(container.textContent).toContain("Keep kiting between the waves.");
    expect(container.textContent).toContain("Save an overclock for the Dreadnought.");
  });
});
