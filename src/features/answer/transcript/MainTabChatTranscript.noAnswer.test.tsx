/**
 * Title: No answer arrived: the plain words, the real error under them, and "Ask again"
 *
 * Purpose: Draw the real transcript with a failed answer, live and as the newest saved turn, and check what a person
 * sees and what the D-pad meets: the plain sentence in the answer's letters, the error below it in small even letters,
 * then the button. Mock-up board 25, tab 2, "Plain words on top".
 *
 * Used for: noAnswerNotice.ts, buildAnswerBubbleElement.tsx, ChatTranscriptHintRows.tsx, shared/failureWords.tsx.
 *
 * Solves: The chat showed "Ollama request failed for model ... Check the Deck plugin log." and nothing to press.
 *
 * Does not: Prove real pixels (the Deck pictures do). Which words come from which failure is the back end's
 * (tests/test_no_answer_arrived.py).
 */
import { act, cleanup } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import {
  GLIDE_RULES,
  PAGE_FOCUS,
  WARNING_QUESTION as QUESTION,
  drawWarningScreen,
  walkThroughWarning,
  warningTurnProps,
  type WarningTurn,
} from "../../../test-harness/warningBubbleScreen";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { splitNoAnswer } from "./noAnswerNotice";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
const PLAIN = "No answer arrived. The connection to the AI was lost.";
const ERROR = "ConnectionResetError: [Errno 104] Connection reset by peer · gemma4:e2b-it-qat";
const FAILED = `${PLAIN}\n\n${ERROR}`;
const BUTTON = "Ask again";
const TURNS: WarningTurn[] = ["live", "reloaded"];

const draw = (turn: WarningTurn, text = FAILED, over = {}) =>
  drawWarningScreen(panel, warningTurnProps(text, turn, { onAskOllama: vi.fn(), ...over }));
const bubble = () => panel.page().doc.querySelector<HTMLElement>('[data-bonsai-answer-bubble="true"]')!;

describe.each(TURNS)("an answer that never came, on the %s turn", (turn) => {
  it("shows the plain words first and the real error right below, small and in even letters", () => {
    draw(turn);
    const small = bubble().querySelector<HTMLElement>(".bonsai-real-error")!;
    expect(small.textContent).toBe(ERROR);
    expect(small.style.fontFamily).toContain("monospace");
    expect(small.style.fontSize).toContain("10");
    const words = bubble().querySelector<HTMLElement>(".bonsai-answer-stop")!;
    expect(words.textContent).toBe(PLAIN);
    expect(words.compareDocumentPosition(small) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(bubble().textContent).toContain(`${ERROR}${BUTTON}`);
  });

  describe.each(PAGE_FOCUS)("%s", (_name, focused) => {
    it.each(GLIDE_RULES)("the D-pad goes words, button, on, and back the same way (scroll rule %s)", async (rule) => {
      const s = draw(turn);
      await walkThroughWarning(panel.page(), s, rule, focused, BUTTON);
    });
  });

  it("one press asks the same question again, once, and does not switch the memory check off", async () => {
    resetFakeDeckyRpc();
    const arm = vi.fn(async () => ({}));
    setRpcHandler("arm_ollama_ask_anyway", arm);
    let done = () => {};
    const ask = vi.fn(() => new Promise<void>((resolve) => (done = resolve)));
    draw(turn, FAILED, { onAskOllama: ask });
    const button = [...bubble().querySelectorAll("button")].find((b) => b.textContent === BUTTON)!;
    await act(async () => {
      button.click();
      button.click();
    });
    expect(ask.mock.calls).toHaveLength(1);
    expect((ask.mock.calls as unknown[][])[0][0]).toBe(QUESTION);
    expect(arm).not.toHaveBeenCalled();
    expect(button.textContent).toBe("Asking…");
    await act(async () => done());
  });
});

describe("any other answer", () => {
  it.each([
    "Hit him from below while he makes orbs.",
    "No answer arrived. That is what the letter says.\n\nIn the next room:\n\n- take the lamp\n- go left",
  ])("has no small letters and no button: %s", (text) => {
    draw("reloaded", text);
    expect(bubble().querySelector(".bonsai-real-error")).toBeNull();
    expect(bubble().querySelector(".bonsai-answer-foot")).toBeNull();
    expect(splitNoAnswer(text)).toBeNull();
    cleanup();
  });
});
