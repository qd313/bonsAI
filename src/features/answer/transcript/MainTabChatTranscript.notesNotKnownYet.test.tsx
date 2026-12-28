/**
 * Title: No cover opens by itself before a finished answer's notes are known
 *
 * Purpose: A cover that names the boss the person asked about opens by itself, but not when it also names somebody the
 * turn protects. The turn's notes say who that is. When the answer finished while the panel was closed, the answer is
 * drawn first and the notes come with a second call. Until they are there every cover stays shut, and if the call fails
 * it stays shut. The other times are pinned as they were: an answer still being written, one that finishes while the
 * panel is open, and a turn whose notes are known and are none.
 *
 * Used for: MainTabChatTranscript.tsx (what it knows of a turn's notes) and unwrapAskedEntitySpoilerFences.ts (the
 * rule). The real Ask code and the real transcript run together, over a stand-in back end whose second call is held.
 *
 * Solves: The cover stood open until the second call was back, and for good when it failed.
 *
 * Does not: Say how long that call takes on a Deck, or read a saved chat from disk (its rows are handed in).
 */
import { useLayoutEffect, useRef } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { chatProps } from "../../../test-harness/earlierListTestKit";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";
import type { AskThreadCollapsedTurn, StrategyGuideBranchesPayload } from "../../../types/bonsaiUi";
import type { ChatSlotTurnTransparency, KbAttachedNote } from "../../../types/inputTransparency";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "../../ask/flow/useBonsaiAskOrchestration";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";
import { SPOILER_HIDDEN_COPY_PLACEHOLDER } from "../reply-actions/answerCopyText";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const QUESTION = "How do I beat Old Hob?";
const SAID = "Keep your distance.";
/** Names the boss asked about, so it opens by itself; names Grimthak too, so it must not when his note is protected. */
const HIDDEN = "Old Hob wakes up when Grimthak plays dead.";
const COVER = `\`\`\`bonsai-spoiler\n${HIDDEN}\n\`\`\``;
/* Words below the cover: one that ends the live text so far waits a step, its mark may be the start of the next one. */
const ANSWER = `${SAID}\n\n${COVER}\n\nThen rest.`;

const note = (name: string, extra: Partial<KbAttachedNote> = {}) =>
  ({ name, kind: "boss", card: `${name} hits hard.`, trust_tier: "bonsai_memory", source_host: "", source_license: "", domain: "strategy", game_title: "Bell Tower", ...extra }) as KbAttachedNote;
const PROTECTED = [note("Old Hob"), note("Grimthak", { spoiler_protected: true })];
const HARMLESS = [note("Old Hob")];

const record = (notes: KbAttachedNote[]): ChatSlotTurnTransparency => ({
  route: "ollama", success: true, context_chips: [], overflow_skips: [], kb_attached_notes: notes,
});
const status = (extra: Partial<BackgroundRequestStatus>): BackgroundRequestStatus => ({
  ...idleBackgroundStatusFixture(), request_id: 7, question: QUESTION, app_id: "999001", app_name: "Bell Tower", app_context: "active",
  strategy_spoiler_asked_entity: "Old Hob", ask_mode: "speed", ...extra,
});
const finished = (extra: Partial<BackgroundRequestStatus> = {}) => status({ status: "completed", success: true, response: ANSWER, ...extra });
const writing = (words: string, notes: KbAttachedNote[]) =>
  status({ status: "pending", streaming: true, partial_response: words, kb_attached_notes: notes });

const coverButton = (box: ParentNode = document) => box.querySelector<HTMLElement>(".bonsai-spoiler-reveal-target button");
/** What a person sees of the cover right now. */
const look = () => ((document.body.textContent ?? "").includes(HIDDEN) ? "open" : coverButton() ? "shut" : "not there");

/** The cover's look after every single drawing, not only at the end. */
let seen: string[] = [];
let ask: ReturnType<typeof useBonsaiAskOrchestration>;
let choices: StrategyGuideBranchesPayload | null = null;
const fixed = {
  desktopDebugNoteAutoSave: false, filesystemWrite: false, strategySpoilerMaskingEnabled: true, askMode: "speed", unifiedInput: "",
  setUnifiedInput: vi.fn(), unifiedInputPersistenceMode: "no_persist", effectiveOllamaPcIp: "127.0.0.1:11434", selectedAttachment: null,
  setSelectedAttachment: vi.fn(), syncSettingsFromDisk: vi.fn(async () => undefined), unifiedInputFieldLayerRef: { current: null },
  unifiedInputHostRef: { current: null }, setNavigationMessage: vi.fn(), saveIp: vi.fn(), useLocalKnowledgeBase: false,
};
/** The panel: the Ask code's own values handed to the chat, as index.tsx hands them. */
function Panel() {
  const activeSlotIdRef = useRef<string | null>(null);
  ask = useBonsaiAskOrchestration({ ...fixed, activeSlotIdRef } as unknown as UseBonsaiAskOrchestrationArgs);
  useLayoutEffect(() => void seen.push(look()));
  const props: MainTabChatTranscriptProps = {
    ...chatProps({}, ask.askThreadCollapsed, ask.expandedTurnKey),
    strategySpoilerMaskingEnabled: true,
    askMode: "speed",
    isAsking: ask.isAsking,
    ollamaContext: ask.ollamaContext,
    ollamaResponse: ask.ollamaResponse,
    askThreadDisplayQuestion: ask.askThreadDisplayQuestion,
    lastExchange: ask.lastExchange,
    lastRequestId: ask.lastRequestId,
    transparencySnapshot: ask.lastTransparency,
    askStopped: ask.askStopped,
    isStreamingPreview: ask.isStreamingPreview || ask.isStreamSettling,
    streamDisplayText: ask.streamDisplayText,
    liveThinking: { summary: ask.thinkingSummary, reasoning: ask.liveReasoning, kbAttachedNotes: ask.kbAttachedNotes },
    strategyGuideBranches: choices,
    onStrategyBranchPick: () => {},
  };
  return <MainTabChatTranscript {...props} />;
}

const pass = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

/** The second call, held until the test lets it go. */
let land: (reply: unknown) => Promise<void>;
let fail: () => Promise<void>;
function holdTheNotes(): void {
  setRpcHandler("get_input_transparency", () =>
    new Promise((resolve, reject) => {
      land = async (reply) => (resolve(reply), await pass(20));
      fail = async () => (reject(new Error("no answer")), await pass(20));
    }),
  );
}
const withNotes = (notes: KbAttachedNote[]) => ({ available: true, snapshot: { ...record(notes), raw_question: QUESTION, final_response: ANSWER } });

/** The panel is opened again and finds this status. */
async function openThePanel(found: BackgroundRequestStatus): Promise<void> {
  setRpcHandler("get_background_game_ai_status", () => found);
  render(<Panel />);
  await pass(60);
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetSpoilerFenceOpenCountForTests();
  window.localStorage.clear();
  vi.useFakeTimers();
  seen = [];
  choices = null;
  holdTheNotes();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("the panel is opened again on an answer that finished while it was closed", () => {
  it("keeps the cover shut until the notes are there, and after, when they protect a name in it", async () => {
    await openThePanel(finished());
    expect(document.body.textContent).toContain(SAID);
    expect(look()).toBe("shut");
    await land(withNotes(PROTECTED));
    expect(look()).toBe("shut");
    expect(seen).not.toContain("open");
  });

  it("opens the cover as before once the notes are there and protect nothing in it", async () => {
    await openThePanel(finished());
    expect(look()).toBe("shut");
    await land(withNotes(HARMLESS));
    expect(look()).toBe("open");
  });

  it("opens the cover as before once it is known that the turn has no notes", async () => {
    await openThePanel(finished());
    await land(withNotes([]));
    expect(look()).toBe("open");
  });

  it.each([
    ["the call fails", () => fail()],
    ["the back end has nothing on it", () => land({ available: false })],
  ])("keeps the cover shut when %s, and a press opens it", async (_why, answerTheCall) => {
    await openThePanel(finished());
    await answerTheCall();
    await pass(20_000);
    expect(look()).toBe("shut");
    fireEvent.click(coverButton()!);
    expect(look()).toBe("open");
  });

  it("leaves a cover open that the person opened while the notes were on their way", async () => {
    await openThePanel(finished());
    fireEvent.click(coverButton()!);
    expect(look()).toBe("open");
    await land(withNotes(PROTECTED));
    expect(look()).toBe("open");
  });

  it.each([
    ["spoilers were said to be fine", { strategy_spoiler_consent_effective: true }],
    ["the game has no story to give away", { app_id: "548430", app_name: "Deep Rock Galactic" }],
  ])("waits for the notes also when %s: a protected name outranks that too", async (_why, extra) => {
    await openThePanel(finished(extra));
    expect(look()).toBe("shut");
    await land(withNotes([]));
    expect(look()).toBe("open");
  });

  it("Copy gives what the screen shows: hidden before the notes are there, open after", async () => {
    const copied = () => String(getRpcCallLog().filter((c) => c.method === "write_host_clipboard_text").at(-1)?.args[0]);
    const pressCopy = async () => {
      fireEvent.click(document.querySelector<HTMLElement>('[aria-label="Copy reply text"]')!);
      await pass(2_500);
    };
    await openThePanel(finished());
    await pressCopy();
    expect(copied()).toBe(`${SAID}\n\n${SPOILER_HIDDEN_COPY_PLACEHOLDER}\n\nThen rest.`);
    await land(withNotes(HARMLESS));
    await pressCopy();
    expect(copied()).toContain(HIDDEN);
  });

  it("the choice buttons under an answer that is all cover wait with it", async () => {
    choices = { question: "Where are you?", options: [{ id: "a", label: "Before the bell" }, { id: "b", label: "After the bell" }] };
    const buttons = () => document.querySelectorAll(".bonsai-strategy-branch-btn").length;
    await openThePanel(finished({ response: COVER }));
    expect([look(), buttons()]).toEqual(["shut", 0]);
    await land(withNotes([]));
    expect([look(), buttons()]).toEqual(["open", 2]);
  });
});

describe("the other times stay as they were", () => {
  /** Asks with the panel open; every status read gives what `now` holds. */
  let now: BackgroundRequestStatus;
  async function askWithThePanelOpen(): Promise<void> {
    now = idleBackgroundStatusFixture();
    setRpcHandler("get_background_game_ai_status", () => now);
    setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: 7, ask_mode: "speed" }));
    render(<Panel />);
    await pass(60);
    now = status({ status: "pending", kb_attached_notes: [] });
    await act(async () => {
      void ask.onAskOllama(QUESTION);
      await vi.advanceTimersByTimeAsync(2_000);
    });
  }
  const fromTheFirstCover = () => seen.slice(seen.findIndex((one) => one !== "not there"));

  it.each([
    ["none", []],
    ["harmless ones", HARMLESS],
  ])("an answer that finishes in front of the person never shows the cover shut (notes: %s)", async (_which, notes) => {
    await askWithThePanelOpen();
    now = writing(ANSWER, notes);
    await pass(4_000);
    expect(look()).toBe("open");
    seen = [];
    now = finished();
    await pass(4_000);
    expect(ask.isAsking).toBe(false);
    expect(ask.lastTransparency).toBeNull();
    await fail();
    expect(new Set(seen)).toEqual(new Set(["open"]));
  });

  it("nor does it open one there that the notes keep shut", async () => {
    await askWithThePanelOpen();
    now = writing(ANSWER, PROTECTED);
    await pass(4_000);
    now = finished();
    await pass(4_000);
    await land(withNotes(PROTECTED));
    expect(ask.isAsking).toBe(false);
    expect(new Set(fromTheFirstCover())).toEqual(new Set(["shut"]));
  });

  it("the panel opened again on an answer still being written opens the cover by the notes that come along", async () => {
    await openThePanel(writing(ANSWER, HARMLESS));
    await pass(4_000);
    expect(ask.isAsking).toBe(true);
    expect(new Set(fromTheFirstCover())).toEqual(new Set(["open"]));
  });
});

describe("the older answers of the chat", () => {
  const turn = (transparency: ChatSlotTurnTransparency | null): AskThreadCollapsedTurn => ({
    id: "t1", question: QUESTION, answer: ANSWER, askedEntity: "Old Hob", appId: "999001", appName: "Bell Tower", transparency,
  });
  const draw = (rows: AskThreadCollapsedTurn[], snapshot: MainTabChatTranscriptProps["transparencySnapshot"] = null) =>
    render(<MainTabChatTranscript {...chatProps({ strategySpoilerMaskingEnabled: true, transparencySnapshot: snapshot }, rows, "t1")} />);
  const another: AskThreadCollapsedTurn = { id: "t2", question: "Where is the map?", answer: "In the shop.", transparency: record([]) };

  it.each([
    ["with its record and no notes: open, as before", record([]), "open"],
    ["with its record and harmless notes: open, as before", record(HARMLESS), "open"],
    ["with its record and a protected name: shut, as before", record(PROTECTED), "shut"],
    ["with no record of its notes: shut", null, "shut"],
  ])("%s", (_what, own, expected) => {
    draw([turn(own), another]);
    expect(look()).toBe(expected);
  });

  /* The newest answer of a chat borrows the record of the last question asked, for Show details. That question may have
     been asked in another chat. The words are the ones the back end writes: the question and the answer in full. */
  type Snapshot = NonNullable<MainTabChatTranscriptProps["transparencySnapshot"]>;
  const lastAsked = (raw_question: string | null, final_response: string | null, notes: KbAttachedNote[]) =>
    ({ ...record(notes), raw_question, final_response }) as unknown as Snapshot;

  it.each<[string, Snapshot | null, string]>([
    ["and nothing asked since: shut", null, "shut"],
    ["and the last question is its own, with no notes: open", lastAsked(QUESTION, ANSWER, []), "open"],
    ["and the last question is its own, with a protected name: shut", lastAsked(QUESTION, ANSWER, PROTECTED), "shut"],
    ["and the last question is another chat's: shut", lastAsked("Where is the map?", "In the shop.", HARMLESS), "shut"],
    ["and the last question is the same one, answered in other words: shut", lastAsked(QUESTION, "Go left.", HARMLESS), "shut"],
    ["and the last record names no question (a recording): shut", lastAsked(null, null, []), "shut"],
  ])("the newest one, with no record of its own %s", (_what, last, expected) => {
    draw([turn(null)], last);
    expect(look()).toBe(expected);
    /* Show details borrows as before, whosever record it is. */
    expect(document.querySelectorAll(".bonsai-chat-details-divider")).toHaveLength(last ? 1 : 0);
  });

  it("an older question asked again word for word does not count as known by the record of the newest one", () => {
    draw([turn(null), { ...turn(null), id: "t2" }], lastAsked(QUESTION, ANSWER, []));
    expect(look()).toBe("shut");
  });

  it("the other question's game does not decide either: words beside broken marks stay covered", () => {
    const loose = "Go left.\n\n```bonsai-spoiler\nPress A.\n```\n```\nThe boss is your father.";
    const noGame = { ...turn(null), question: "how do I get past the bell", answer: loose, askedEntity: undefined, appId: undefined, appName: undefined };
    draw([noGame], lastAsked("Any tips?", "Dig.", [note("Dreadnought", { game_title: "Deep Rock Galactic" })]));
    expect(document.body.textContent).toContain("Go left.");
    expect(document.body.textContent).not.toContain("your father");
  });
});
