/**
 * Title: "Tell me more" under a Quick answer
 *
 * Purpose: Pin what a person sees and presses, through the real transcript and the real Ask hook. The newest Quick
 * answer has the button at the foot of its bubble. One press asks the same question once more on Auto, with its picture,
 * and leaves the question box and the choice of Quick alone. The longer answer has no such button. The D-pad meets it
 * exactly once each way, the page's focus lost too, and it never stands beside "Show the rest".
 *
 * Used for: tellMeMore.ts, answerWay.ts, FoldableAnswer.tsx and the Ask hook.
 *
 * Does not: Say that the second answer is longer (the back end's tests, and a real AI), or measure real pixels.
 */
import { useState } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DOCK_TOP, PANE_TOP, drawFoldingChat } from "../../../test-harness/foldedAnswerPanel";
import { QUESTION_BOX, transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { registerNavFocus, unregisterNavFocus } from "../../../shared/dpad/navFocusRegistry";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "../../ask/flow/useBonsaiAskOrchestration";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const kit = transcriptPanelEachTest();

const MORE = "Tell me more";
const REST = "Show the rest ▸";
const LESS = "Show less ▾";
const SHORT = "Badges are your build. Each one needs badge points to wear.";
const LONG = Array.from({ length: 6 }, (_, i) => `Part ${i}: ` + "he teleports between every attack, so watch where he appears. ".repeat(5).trim()).join("\n\n");
const QUICK = { control: "quick", length: "glance" } as const;
const QUESTION = "how do badges work";
const PICTURE = { path: "/shots/1.jpg", name: "1.jpg", source: "recent", app_id: "" };

let id = "";
let count = 0;
beforeEach(() => (id = `more-${(count += 1)}`));

const saved = (over: Partial<AskThreadCollapsedTurn> = {}): AskThreadCollapsedTurn => ({ ...turn(id, QUESTION), answer: SHORT, way: QUICK, ...over });
type Props = Partial<MainTabChatTranscriptProps>;

describe("which answer offers it", () => {
  const draw = (turns: AskThreadCollapsedTurn[], over: Props = {}, open = id) =>
    render(<MainTabChatTranscript {...chatProps({ liveReplyFeedbackRating: null, ...over }, turns, open)} />).container;
  const button = (host: Element) => [...host.querySelectorAll("button")].find((b) => b.textContent === MORE);
  afterEach(() => cleanup());

  it("the newest Quick answer, saved or just written, inside its bubble", () => {
    expect(button(draw([saved()]))?.closest(".bonsai-chat-ai-bubble")).toBeTruthy();
    cleanup();
    const live = { expandedTurnKey: "live", askThreadDisplayQuestion: QUESTION, ollamaResponse: SHORT, lastExchange: { question: QUESTION, answer: SHORT, way: QUICK } } as Props;
    expect(button(draw([], live, "live"))?.closest(".bonsai-chat-ai-bubble")).toBeTruthy();
  });

  it.each<[string, Partial<AskThreadCollapsedTurn>]>([
    ["given on Auto", { way: { control: "auto", length: "balanced" } }],
    ["from before the choice was kept", { way: undefined }],
    ["to a thank-you", { way: { ...QUICK, smallTalk: true } }],
    ["with a length from the Developer tab", { way: { control: "quick", length: "detailed" } }],
    ["that was stopped", { outcome: "stopped" }],
    ["that failed", { outcome: "failed" }],
    ["with its rest missing", { restMissing: "lost" }],
    ["that worked", { worked: true }],
    ["that is the memory warning", { answer: "Not enough free memory to start the AI, and asking anyway may freeze the Deck." }],
    ["that says there is no AI", { answer: "The AI is not set up on this Deck yet. Open the AI tab." }],
    ["with no words", { answer: "No response text." }],
  ])("not one %s", (_name, over) => {
    expect(button(draw([saved(over)]))).toBeUndefined();
  });

  it("not while a question runs, nor while its choice buttons wait", () => {
    expect(button(draw([saved()], { isAsking: true }))).toBeUndefined();
    cleanup();
    const choices = { question: "Where?", options: [{ id: "a", label: "Gate" }, { id: "b", label: "Boss" }] } as Props["strategyGuideBranches"];
    expect(button(draw([saved()], { strategyGuideBranches: choices, onStrategyBranchPick: () => {} }))).toBeUndefined();
  });

  it.each(["summingUp", "otherJobRunning"])("not while a chat is summed up (%s): a question is not taken then", (busy) => {
    const chatSumUp = { summary: null, canSumUp: true, questionsAfterSummary: 1, summingUp: false, summingUpSeconds: null, otherJobRunning: false, startSumUp: () => {}, stopSumUp: () => {} };
    expect(button(draw([saved()], { chatSumUp }))).toBeDefined();
    cleanup();
    expect(button(draw([saved()], { chatSumUp: { ...chatSumUp, [busy]: true } }))).toBeUndefined();
  });

  it("not an older answer that is opened by hand", () => {
    const older = { ...saved(), id: "older" };
    expect(button(draw([older, saved({ way: { control: "auto", length: "balanced" } })], {}, "older"))).toBeUndefined();
    cleanup();
    expect(button(draw([older, saved()], {}, "older"))).toBeUndefined();
  });
});

describe("on the way through the chat", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const open = (over: Partial<AskThreadCollapsedTurn> = {}, rule?: SteamScrollRule, props: Props = {}) =>
    drawFoldingChat(kit, chatProps({ liveReplyFeedbackRating: null, ...props }, [saved(over)], id), { rule, above: 300 });

  it.each(["top", "padded", "center"].flatMap((rule) => [true, false].map((f) => [rule, f] as [SteamScrollRule, boolean])))(
    "is met once Down and once Up, right after the answer's words (%s, the page's focus %s)",
    async (rule, focused) => {
      const chat = await open({}, rule);
      chat.walk.put("question");
      chat.page.setFocused(focused);
      const walk = async (key: "onMoveDown" | "onMoveUp", until: string) => {
        const met = [chat.ring()];
        for (let i = 0; i < 15 && met[met.length - 1] !== until; i += 1) {
          await chat.go(key);
          const now = chat.ring();
          expect(met, `${met.join(" > ")} > ${now}`).not.toContain(now);
          met.push(now);
          if (now === MORE) {
            const box = chat.page.ring()!.getBoundingClientRect();
            expect(box.top >= PANE_TOP && box.bottom <= DOCK_TOP, `${box.top}`).toBe(true);
          }
        }
        return met;
      };
      const down = await walk("onMoveDown", QUESTION_BOX);
      expect(down[down.indexOf(MORE) - 1]).toBe("part 0");
      const up = await walk("onMoveUp", "question");
      expect(up[up.indexOf(MORE) + 1]).toBe("part 0");
    },
  );

  it("never stands beside Show the rest: an answer long enough to fold has that one alone", async () => {
    const chat = await open({ answer: LONG });
    const labels = () => [...chat.answer().querySelectorAll("button")].map((b) => b.textContent);
    expect(labels()).toEqual([REST]);
    chat.walk.put(REST);
    await chat.pressA();
    expect(labels()).toEqual([LESS]);
  });

  it.each([true, false])("hands the highlight down when it goes away under it (the page's focus %s)", async (focused) => {
    const chat = await open();
    chat.walk.put(MORE);
    chat.page.setFocused(focused);
    chat.show({ askThreadCollapsed: [saved({ worked: true })] });
    await chat.later(300);
    expect(chat.answer().textContent).not.toContain(MORE);
    expect(chat.ring()).toBe("Suggest as a tip"); // an answer that worked has no rating row
  });
});

describe("a press", () => {
  const screen = { hook: null as unknown as ReturnType<typeof useBonsaiAskOrchestration>, box: "", type: (_: string) => {} };
  function Screen({ first }: { first: AskThreadCollapsedTurn }) {
    const [box, setBox] = useState("");
    const [args] = useState<UseBonsaiAskOrchestrationArgs>(() => ({
      desktopDebugNoteAutoSave: false, filesystemWrite: false, strategySpoilerMaskingEnabled: false,
      askMode: "auto", answerControl: "quick", unifiedInput: "", setUnifiedInput: setBox, unifiedInputPersistenceMode: "no_persist",
      effectiveOllamaPcIp: "127.0.0.1:11434", selectedAttachment: null, setSelectedAttachment: () => {},
      syncSettingsFromDisk: async () => undefined, unifiedInputFieldLayerRef: { current: null }, unifiedInputHostRef: { current: null },
      setNavigationMessage: () => {}, saveIp: () => {}, useLocalKnowledgeBase: false,
      achievementForQuestion: (q: string) => (q === QUESTION ? { name: "Badge Master", description: "Wear ten" } : null),
    }));
    const hook = useBonsaiAskOrchestration({ ...args, unifiedInput: box });
    Object.assign(screen, { hook, box, type: setBox });
    const own = hook.askThreadDisplayQuestion;
    return (
      <MainTabChatTranscript
        {...chatProps(
          {
            isAsking: hook.isAsking, askStopped: hook.askStopped, ollamaResponse: hook.ollamaResponse,
            ollamaContext: (hook.ollamaContext ?? {}) as never, askThreadDisplayQuestion: own, lastExchange: hook.lastExchange,
            onAskOllama: hook.onAskOllama, onRetryLastResponse: hook.onRetryLastResponse, liveReplyFeedbackRating: null,
          },
          [first],
          own ? "live" : first.id,
        )}
      />
    );
  }

  let status: Record<string, unknown>;
  beforeEach(() => {
    resetFakeDeckyRpc();
    status = {};
    let n = 0;
    setRpcHandler("start_background_game_ai", (p) => {
      status = { status: "pending", question: (p as { question: string }).question, request_id: (n += 1) };
      return { accepted: true, status: "pending", request_id: n };
    });
    setRpcHandler("get_background_game_ai_status", () => ({ ...idleBackgroundStatusFixture(), ...status }));
  });
  afterEach(() => cleanup());

  const sent = () => getRpcCallLog().filter((c) => c.method === "start_background_game_ai").map((c) => c.args[0] as Record<string, unknown>);
  const until = (test: () => void) => act(async () => void (await vi.waitFor(test, { timeout: 8000 })));
  const more = () => [...document.querySelectorAll("button")].find((b) => b.textContent === MORE);
  async function answer(control: "auto" | "quick") {
    Object.assign(status, { status: "completed", success: true, response: "A longer answer.", answer_plan: { control, length: control === "quick" ? "glance" : "balanced" } });
    for (let i = 0; i < 160 && screen.hook.isAsking; i += 1) await act(async () => void (await new Promise((r) => setTimeout(r, 50))));
    expect(screen.hook.isAsking).toBe(false);
  }

  it("asks the same question once, on Auto, and the longer answer has no such button", async () => {
    /* A real text field: the send takes the page's focus off whatever has it. */
    const field = document.body.appendChild(document.createElement("textarea"));
    const box = { current: { TakeFocus: () => (field.focus(), true) } };
    registerNavFocus("unified-input", box);
    render(<Screen first={saved({ attachments: [PICTURE] as AskThreadCollapsedTurn["attachments"], questionDisplay: "Badges?" })} />);
    act(() => screen.type("typed since"));
    const button = more()!;
    act(() => {
      fireEvent.click(button);
      fireEvent.click(button);
    });
    await until(() => expect(sent()).toHaveLength(1));
    expect(document.activeElement).toBe(field);
    expect(sent()[0]).toMatchObject({
      question: QUESTION, display_question: "Badges?", answer_control: "auto", answer_control_once: true, attachments: [PICTURE],
      achievement: { name: "Badge Master" },
    });
    expect(screen.box).toBe("typed since");
    expect(more()).toBeUndefined();
    await answer("auto");
    expect(document.body.textContent).toContain("A longer answer.");
    expect(more()).toBeUndefined();
    expect(sent()).toHaveLength(1);
    unregisterNavFocus("unified-input", box);
    field.remove();
  });

  it.each<[string, () => unknown]>([
    ["is refused", () => ({ accepted: false, status: "blocked", response: "That input was not sent." })],
    ["is not valid", () => ({ accepted: false, status: "invalid", response: "Request is invalid." })],
    ["cannot be sent", () => { throw new Error("no way through"); }],
  ])("is not offered under the message when the next question %s", async (_how, reply) => {
    render(<Screen first={saved()} />);
    act(() => screen.type(QUESTION));
    await act(async () => void screen.hook.onAskOllama());
    await until(() => expect(sent()).toHaveLength(1));
    await answer("quick");
    expect(more()).toBeDefined();
    setRpcHandler("start_background_game_ai", reply);
    act(() => screen.type("what next"));
    await act(async () => void screen.hook.onAskOllama());
    await until(() => expect(sent()).toHaveLength(2));
    await until(() => expect(screen.hook.isAsking).toBe(false));
    expect(document.body.textContent).toMatch(/not sent|invalid|no way through/);
    expect(more()).toBeUndefined();
  });

  it("leaves the choice alone: the next question is Quick again, and has the button", async () => {
    render(<Screen first={saved()} />);
    act(() => void fireEvent.click(more()!));
    await until(() => expect(sent()).toHaveLength(1));
    await answer("auto");
    act(() => screen.type("what next"));
    await act(async () => void screen.hook.onAskOllama());
    await until(() => expect(sent()).toHaveLength(2));
    expect(sent()[1]).toMatchObject({ question: "what next", answer_control: "quick" });
    await answer("quick");
    expect(more()).toBeDefined();
  });
});
