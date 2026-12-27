/**
 * Title: "Suggest as a tip" sends what Copy would give, and hides what the screen hides
 *
 * Purpose: Draw an answer with a cover, press Copy and "Suggest as a tip" under it, and compare the two texts: the same,
 * letter for letter, just finished and saved, with the cover shut and with it open by itself, and under every setting
 * that decides about covers.
 *
 * Used for: useReplySuggestTip.ts (what a press sends) and MainTabChatTranscript.tsx, which hands it the facts of the
 * answer on screen.
 *
 * Solves: The tip was built without the turn's protected names and without the two spoiler settings. A cover that names
 * the boss asked about and a boss nobody asked about stayed shut on screen, and the file that is meant to be sent in
 * held its words.
 *
 * Does not: Test the button's own states (useReplySuggestTip.test.ts), or the file that is written (the back end's).
 */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { chatProps } from "../../../test-harness/earlierListTestKit";
import { getRpcCallLog, resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";
import type { LastExchangeSnapshot } from "../../../types/backgroundAsk";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import type { KbAttachedNote, TransparencySnapshot } from "../../../types/inputTransparency";
import { SPOILER_HIDDEN_COPY_PLACEHOLDER } from "../reply-actions/answerCopyText";
import { resetRememberedReplySuggestTipForTests } from "../reply-actions/useReplySuggestTip";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const QUESTION = "How do I beat Old Hob?";
const SAID = "Keep your distance.";
const HIDDEN = "Old Hob wakes up when Grimthak plays dead.";
const ANSWER = `${SAID}\n\n\`\`\`bonsai-spoiler\n${HIDDEN}\n\`\`\``;
const SHUT = `${SAID}\n\n${SPOILER_HIDDEN_COPY_PLACEHOLDER}`;
const OPEN = `${SAID}\n\n${HIDDEN}`;
const GAME = { app_id: "999001", app_name: "Bell Tower" };
const NO_STORY = { app_id: "548430", app_name: "Deep Rock Galactic" };

const note = (name: string, extra: Partial<KbAttachedNote> = {}) =>
  ({ name, kind: "boss", card: `${name} hits hard.`, trust_tier: "bonsai_memory", source_host: "", source_license: "", domain: "strategy", game_title: "Bell Tower", ...extra }) as KbAttachedNote;
const PROTECTED = [note("Old Hob"), note("Grimthak", { spoiler_protected: true })];
const record = (notes: KbAttachedNote[]) =>
  ({ route: "ollama", success: true, context_chips: [], overflow_skips: [], kb_attached_notes: notes }) as unknown as TransparencySnapshot;

type Screen = { notes: KbAttachedNote[] | null; game?: typeof GAME; more?: Partial<MainTabChatTranscriptProps> };
const exchange = (game: typeof GAME): LastExchangeSnapshot => ({ question: QUESTION, answer: ANSWER, askMode: "strategy", appName: game.app_name, askedEntity: "Old Hob" });
/** The newest answer, just finished: its notes are in the record, or not known yet (null). */
const live = ({ notes, game = GAME, more }: Screen) =>
  chatProps(
    {
      strategySpoilerMaskingEnabled: true, askThreadDisplayQuestion: QUESTION, ollamaResponse: ANSWER, lastExchange: exchange(game),
      ollamaContext: { ...game, app_context: "active", asked_entity: "Old Hob" }, transparencySnapshot: notes && record(notes), ...more,
    },
    [],
    "live",
  );
/** The same answer in a chat read from disk: nothing is known about it but what its row says. */
const saved = ({ notes, game = GAME, more }: Screen) => {
  const row: AskThreadCollapsedTurn = {
    id: "t1", question: QUESTION, answer: ANSWER, askedEntity: "Old Hob", appId: game.app_id, appName: game.app_name, transparency: notes && record(notes),
  };
  return chatProps({ strategySpoilerMaskingEnabled: true, lastExchange: exchange(game), ollamaContext: { ...game, app_context: "active" }, transparencySnapshot: null, ...more }, [row], "t1");
};

const sentBy = (method: string) => getRpcCallLog().filter((c) => c.method === method).at(-1)?.args;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
async function pressBoth(props: MainTabChatTranscriptProps) {
  const { container } = render(<MainTabChatTranscript {...props} />);
  const onScreen = (container.textContent ?? "").includes(HIDDEN);
  const copy = container.querySelector<HTMLElement>('[aria-label="Copy reply text"]');
  if (copy) fireEvent.click(copy);
  await settle();
  fireEvent.click(container.querySelector<HTMLElement>('[aria-label="Suggest as a tip"]')!);
  await settle();
  return { onScreen, copy: sentBy("write_host_clipboard_text")?.[0], tip: sentBy("suggest_rag_corpus_tip")?.[1] };
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetRememberedReplySuggestTipForTests();
});
afterEach(cleanup);

describe.each([
  ["just finished", live],
  ["saved, in a chat opened again", saved],
])("an answer %s", (_when, screen) => {
  it.each<[string, Screen, string]>([
    ["a protected name beside the boss asked about: hidden", { notes: PROTECTED }, SHUT],
    ["nothing protected in the cover: open", { notes: [note("Old Hob")] }, OPEN],
    ["the notes are not known: hidden", { notes: null }, SHUT],
    ["covers switched off: open", { notes: PROTECTED, more: { strategySpoilerMaskingEnabled: false } }, OPEN],
    ["a game with no story: open", { notes: [], game: NO_STORY }, OPEN],
    ["a game with no story and a protected name: hidden", { notes: PROTECTED, game: NO_STORY }, SHUT],
  ])("%s, in the tip as in Copy and on screen", async (_case, what, expected) => {
    const got = await pressBoth(screen(what));
    expect(got).toEqual({ onScreen: expected === OPEN, copy: expected, tip: expected });
  });
});

it("Hide more: a cover it keeps shut in a game with no story is not in the tip", async () => {
  const asked = "What is the best way down?";
  const props = live({ notes: [], game: NO_STORY, more: { spoilerTier: "strict", askThreadDisplayQuestion: asked, lastExchange: { ...exchange(NO_STORY), question: asked, askedEntity: "" }, ollamaContext: { ...NO_STORY, app_context: "active" } } });
  expect(await pressBoth(props)).toEqual({ onScreen: false, copy: SHUT, tip: SHUT });
});

it("under a question that was not sent, the button still means the answer before it, and hides by that answer's names", async () => {
  const answered = saved({ notes: PROTECTED }).askThreadCollapsed!;
  const refused = live({ notes: [], more: { ollamaResponse: "That input was not sent." } });
  const got = await pressBoth({ ...refused, askThreadCollapsed: answered });
  expect(got.tip).toBe(SHUT);
});

/** An older question about the same boss, with nothing protected: by its facts the cover would open. */
const before: AskThreadCollapsedTurn = { id: "t0", question: "How do I fight Old Hob?", answer: "Go left.", askedEntity: "Old Hob", appName: GAME.app_name, transparency: record([]) };

it("with the answer's words taken off the screen by the X, the button still hides by that answer's names", async () => {
  const cleared = live({ notes: PROTECTED, more: { ollamaResponse: "" } });
  const got = await pressBoth({ ...cleared, askThreadCollapsed: [before] });
  expect(got.tip).toBe(SHUT);
});

it("with the question before it opened instead, the tip is still the newest answer's and hides by its names", async () => {
  const newest = live({ notes: PROTECTED });
  const got = await pressBoth({ ...newest, askThreadCollapsed: [before], expandedTurnKey: "t0" });
  expect(got.tip).toBe(SHUT);
});
