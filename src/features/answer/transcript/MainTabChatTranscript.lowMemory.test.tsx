/**
 * Title: The low-memory warning in the real transcript: the "Ask anyway" row and the room bar
 *
 * Purpose: Draw the real transcript in the panel's page with the low-memory warning and pin the "Ask anyway" row
 * under it and the room bar inside it, live and reopened from a saved chat. Each block below is one old test file,
 * with its own header above it.
 *
 * Used for: MainTabChatTranscript.tsx, ChatTranscriptHintRows.tsx, lowMemoryNotice.ts, lowMemoryRoomBar.tsx and its
 * mount in buildAnswerBubbleElement.tsx.
 *
 * Does not: prove real pixels or colours (the Deck pictures do), or cover where "Ask anyway" sits inside the bubble
 * (MainTabChatTranscript.askAnyway.test.tsx).
 */
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { dockChipsStop, transcriptPanelEachTest, type TranscriptWalk } from "../../../test-harness/transcriptPanelWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { registerNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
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

const panel = transcriptPanelEachTest();

// Title: "Ask anyway" under the low-memory warning (plan 104 G1)
// Purpose: Pin roadmap row P104-MEMORY-01 at the level the Deck check looks at: the warning the back end gives
//          instead of an answer carries an "Ask anyway" button (inside its own bubble since plan 107 L1); pressing it arms the back end's one-shot and then
//          sends the same question again, in that order; and the row is a D-pad stop that Steam's ring reaches and
//          leaves, with the panel's page holding the browser's focus and without it, hearing A and B.
// Used for: MainTabChatTranscript.tsx, ChatTranscriptHintRows.tsx and lowMemoryNotice.ts, the real transcript drawn
//           into the panel's page (transcriptPanelWalk.tsx) and pressed the way Steam calls it.
// Solves: Without the row the button text is missing and nothing arms the one-shot -- every check below fails on the
//         old code. The row borrows the "Open the Ollama tab" row's Steam node, so its chain is the same one.
// Does not: Prove the real Deck sends the second question through the ordinary path (the Deck check: P104-MEMORY-01
//           presses nothing; "Ask anyway" itself is pressed once with a light game and the limit raised).
{
  const QUESTION = "What is the first boss in God of War";
  /* The question row is named by its plain label, never its words (plan 109, NM1). */
  const QUESTION_STOP = "Your question";
  const WARNING =
    "Not enough free memory to start the AI, and asking anyway may freeze the Deck.";
  const ASK_ANYWAY = "Ask anyway";
  const DOCK = "suggestion chips";

  const page = () => panel.page();

  function props(over: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
    return chatProps(
      {
        ollamaResponse: WARNING,
        askThreadDisplayQuestion: QUESTION,
        lastExchange: { question: QUESTION, answer: WARNING },
        liveReplyFeedbackRating: null,
        onRetryLastResponse: () => {},
        ...over,
      },
      [],
      "live",
    );
  }

  const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-details-divider";
  function draw(over: Partial<MainTabChatTranscriptProps> = {}): TranscriptWalk {
    const s = panel.draw(<MainTabChatTranscript {...props(over)} />, STAMP, () => null);
    registerNavFocus("preset-carousel", dockChipsStop(page(), () => true).nav);
    return s;
  }
  const askAnywayButton = () =>
    Array.from(page().host.querySelectorAll("button")).find((b) => b.textContent === ASK_ANYWAY) ?? null;

  describe("the Ask anyway row under the low-memory warning", () => {
    it("is drawn under the warning; A arms the one-shot, then asks the same question again", async () => {
      resetFakeDeckyRpc();
      const order: string[] = [];
      setRpcHandler("arm_ollama_ask_anyway", () => {
        order.push("armed");
        return { armed: true };
      });
      const onAskOllama = vi.fn(async () => {
        order.push("asked");
      });
      const s = draw({ onAskOllama });
      expect(askAnywayButton()).not.toBeNull();
      s.put(ASK_ANYWAY);
      askAnywayButton()!.click(); // A on a Steam button is its click
      await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledTimes(1));
      expect(onAskOllama).toHaveBeenCalledWith(QUESTION, { threadQuestionDisplay: QUESTION });
      expect(order).toEqual(["armed", "asked"]);
      expect(getRpcCallLog().filter((c) => c.method === "arm_ollama_ask_anyway")).toHaveLength(1);
    });

    it("still asks again when arming times out: the warning comes back, which is the honest answer", async () => {
      resetFakeDeckyRpc();
      setRpcHandler("arm_ollama_ask_anyway", () => {
        throw new Error("down");
      });
      const onAskOllama = vi.fn(async () => {});
      draw({ onAskOllama });
      askAnywayButton()!.click();
      await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledTimes(1));
    });

    it("a second press before the arm call answers does nothing: one arm, one ask; a failed arm frees the press", async () => {
      resetFakeDeckyRpc();
      let finishArm: (v: unknown) => void = () => {};
      setRpcHandler("arm_ollama_ask_anyway", () => new Promise((r) => (finishArm = r)));
      const onAskOllama = vi.fn(async () => {});
      draw({ onAskOllama });
      askAnywayButton()!.click();
      askAnywayButton()!.click();
      await vi.waitFor(() => expect(getRpcCallLog().filter((c) => c.method === "arm_ollama_ask_anyway")).toHaveLength(1));
      expect(onAskOllama).not.toHaveBeenCalled(); // arm first, then ask
      finishArm({ armed: true });
      await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledTimes(1));
      expect(getRpcCallLog().filter((c) => c.method === "arm_ollama_ask_anyway")).toHaveLength(1);
      // The press is free again afterwards, also when arming fails.
      setRpcHandler("arm_ollama_ask_anyway", () => {
        throw new Error("down");
      });
      askAnywayButton()!.click();
      await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledTimes(2));
    });

    it("reads Asking… in the same update as the press, keeps its place, ignores a second A, and goes back when the question cannot start", async () => {
      resetFakeDeckyRpc();
      let finishArm: (v: unknown) => void = () => {};
      setRpcHandler("arm_ollama_ask_anyway", () => new Promise((r) => (finishArm = r)));
      let failAsk = true;
      const onAskOllama = vi.fn(async () => {
        if (failAsk) throw new Error("could not start");
      });
      const s = draw({ onAskOllama });
      s.put(ASK_ANYWAY);
      const button = askAnywayButton()!;
      act(() => button.click());
      // Same update as the press: no waiting. The button is the same one, still enabled, still holding the ring.
      expect(button.textContent).toBe("Asking…");
      expect(button.isConnected).toBe(true);
      expect(button.hasAttribute("disabled")).toBe(false);
      expect(s.nameOf(page().ring())).toBe("Asking…");
      act(() => button.click()); // a second A does nothing
      await vi.waitFor(() => expect(getRpcCallLog().filter((c) => c.method === "arm_ollama_ask_anyway")).toHaveLength(1));
      finishArm({ armed: true });
      await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledTimes(1));
      // The question could not start: the words come back so it can be pressed again.
      await vi.waitFor(() => expect(askAnywayButton()).not.toBeNull());
      failAsk = false;
      setRpcHandler("arm_ollama_ask_anyway", () => ({ armed: true }));
      askAnywayButton()!.click();
      await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledTimes(2));
    });

    it("is not drawn under an ordinary answer, without a way to ask, or while asking", () => {
      draw({ ollamaResponse: "Use the nail first.", lastExchange: { question: QUESTION, answer: "Use the nail first." } });
      expect(askAnywayButton()).toBeNull();
    });

    it("is not drawn without a way to ask again", () => {
      draw({ onAskOllama: undefined });
      expect(askAnywayButton()).toBeNull();
    });

    it("goes away while the next question is being answered", () => {
      draw({ isAsking: true });
      expect(askAnywayButton()).toBeNull();
    });

    it("is drawn when the warned turn has been reloaded as the newest archived turn, and asks that turn's question", async () => {
      resetFakeDeckyRpc();
      setRpcHandler("arm_ollama_ask_anyway", () => ({ armed: true }));
      const onAskOllama = vi.fn(async () => {});
      const turns = [{ id: "turn-1", question: QUESTION, questionDisplay: "the boss question", answer: WARNING }];
      panel.draw(
        <MainTabChatTranscript {...chatProps({ ollamaResponse: "", askThreadDisplayQuestion: "", lastExchange: null, onAskOllama }, turns, "turn-1")} />,
        STAMP,
        () => null,
      );
      askAnywayButton()!.click();
      await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledTimes(1));
      expect(onAskOllama).toHaveBeenCalledWith(QUESTION, { threadQuestionDisplay: "the boss question" });
    });
  });

  describe.each([
    ["with the page's focus", true],
    ["with the page's focus gone", false],
  ])("the Ask anyway row as a D-pad stop, %s", (_label, focused) => {
    it("is reached walking Down from the question, no stop twice, and Down from it goes on to the dock, never back up", async () => {
      const s = draw();
      s.put(QUESTION_STOP);
      page().setFocused(focused);
      const trail = await s.walk("onMoveDown", ASK_ANYWAY);
      expect(trail[trail.length - 1]).toBe(ASK_ANYWAY);
      page().setFocused(true);
      s.put(ASK_ANYWAY);
      page().setFocused(focused);
      /* Inside the warning's bubble since plan 107 L1: the reply row under the answer comes before the dock. */
      const onward = await s.walk("onMoveDown", DOCK);
      expect(onward[onward.length - 1]).toBe(DOCK);
      expect(onward.slice(1).filter((n) => trail.includes(n)), onward.join(" > ")).toEqual([]);
    });

    it("Up from the row lands on a stop of the answer above it, and the walk back up visits no stop twice", async () => {
      const s = draw();
      s.put(ASK_ANYWAY);
      page().setFocused(focused);
      const trail = await s.walk("onMoveUp", QUESTION_STOP);
      expect(trail[0]).toBe(ASK_ANYWAY);
      expect(trail).not.toContain(DOCK);
      expect(trail.length).toBeGreaterThan(1);
    });

    it("hears A (its click arms and asks) and leaves B to Steam: no handler claims it between the row and the panel", async () => {
      resetFakeDeckyRpc();
      setRpcHandler("arm_ollama_ask_anyway", () => ({ armed: true }));
      const onAskOllama = vi.fn(async () => {});
      const s = draw({ onAskOllama });
      s.put(ASK_ANYWAY);
      page().setFocused(focused);
      expect(await s.button("onCancelButton")).toBe(false);
      expect(onAskOllama).not.toHaveBeenCalled();
      expect(s.nameOf(page().ring())).toBe(ASK_ANYWAY);
      askAnywayButton()!.click();
      await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledTimes(1));
    });
  });
}

// Title: The room bar inside the low-memory warning, in the real transcript (plan 110c, lane MC)
// Purpose: Pin the Deck check P110C-WARN-01 at its own level: the warning's bubble, just answered or reopened from a
//          saved chat, carries the room bar under its words and above "Ask anyway", with the Deck's own numbers
//          (6,601 free, 5,872 needed, 2,000 kept): an outline 78.4 percent of the line, a red stretch of 21.6 percent,
//          and "Too big by 1.2 GB: needs 5.7, room for 4.5." A warning without numbers draws no bar. The four numbers
//          the back end sends with the warning (plan 111, lane RN) draw the same bar whatever the words say: a reworded or
//          translated sentence still has its bar, a wrong marker is dropped, and a chat saved before the numbers were
//          kept still draws its bar from the sentence. The bar adds no
//          stop: the shared walk (warningBubbleScreen.tsx) runs Steam's glide after every press, is bounded, visits no
//          stop twice, and Up from "Ask anyway" still lands on the warning's words.
// Used for: lowMemoryRoomBar.tsx and its one mount in buildAnswerBubbleElement.tsx.
// Solves: Without the mount no bar is drawn in the bubble and the place, no-stop and live-equals-reopened checks fail.
//          Both warnings a person can meet are drawn whole: today's one sentence, and the longer one an old chat saved.
// Does not: Prove real pixels (the Deck picture does) or the question box's own Up order (answerRowOrder test).
{
  /* The longer warning older chats saved, with the Deck's own numbers (P110B-M-FOOT). */
  const WARNING =
    "Not enough free memory to start the AI. The Deck has about 6,601 MB free and the AI needs about 5,872 MB, so loading it would leave only about 729 MB (bonsAI keeps at least 2,000 MB back). To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck.";
  /* The warning as the back end sends it since plan 111 (LOW_MEMORY_MESSAGE in ollama_memory_guard.py). */
  const TODAY = "Not enough free memory to start the AI, and asking anyway may freeze the Deck.";
  const NO_NUMBERS = "Not enough free memory to start the AI. Close the game, or use the AI on a PC.";
  const ASK_ANYWAY = "Ask anyway";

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
      expect(buildAnswerCopyText({ body: text }), "Copy takes the words as shown").toBe(text);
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
}
