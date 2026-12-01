/**
 * Title: "Ask anyway" and "Open the Ollama tab" sit inside the warning's own bubble (plan 107 L1)
 * Purpose: Pin the maintainer's pick (board 6, tab 8, Look E) at the level the Deck check looks at: the button is drawn
 *          inside the answer bubble that holds the warning, at its foot, under the warning's words, and the D-pad meets
 *          it right after the warning's last section on the way down and goes on down from it (never back up into the
 *          answer), for both messages that carry a button: the low-memory warning and "The AI is not set up". The
 *          real transcript is drawn into the panel's page (transcriptPanelWalk.tsx) with the chat's name above it and
 *          the dock's chips and a question box under it, every drawn row ten times its height so the turn is taller
 *          than the Deck's reading band, and Steam's glide runs after every press (deckAnswerWalk.ts's `steamGlide`,
 *          three rules). Each walk is bounded and visits no stop twice; every landing is on screen.
 * Used for: ChatTranscriptHintRows.tsx (the button, its own nav node, the "answer-row-button" registration),
 *           buildAnswerBubbleElement.tsx (the foot slot and Down from the last section onto it).
 * Solves: Before the move the button was drawn in a row under the whole turn, after Helpful and Show details: the
 *         place test and the landing-order tests below fail on that code.
 * Does not: Prove the question box's own Up order (MainTabChatTranscript.answerRowOrder.test.tsx draws the real box),
 *           or real pixels and colours (the Deck picture does).
 */
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  CHAT_NAME,
  QUESTION_BOX as BOX,
  drawChatNameAbove,
  drawDockUnder,
  glideEveryPress,
  transcriptPanelEachTest,
  walkOnScreen,
  type TranscriptWalk,
} from "../../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { leftsAt } from "../../../test-harness/steamLeftPress";
import { resetLeftEdgeForTests } from "../../../shared/dpad/leftEdge";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import type { MainTabChatTranscriptProps } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { MainTabChatTranscript } from "./MainTabChatTranscript";

const QUESTION = "how do I get past the first troll fight";
const WARNING =
  "Not enough free memory to start the AI. The Deck has about 3,401 MB free and the AI needs about 5,872 MB, so loading it would use more than is free (bonsAI keeps at least 2,000 MB back). To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck.";
const NO_AI =
  "The AI is not set up on this Deck yet. Open the Ollama tab and use Install Ollama, or point bonsAI at a PC running Ollama.";
const ROW = "summed-up row";
const COPY = "Copy reply text";
const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-chat-summary-note";

type Message = { label: string; text: string; button: string; over: Partial<MainTabChatTranscriptProps> };
const MESSAGES: Message[] = [
  { label: "the low-memory warning", text: WARNING, button: "Ask anyway", over: { onAskOllama: async () => {} } },
  { label: "\"The AI is not set up\"", text: NO_AI, button: "Open the Ollama tab", over: { onNavigateToOllama: () => {} } },
];

/** The two ways the message is on screen: just answered (the live turn), or reloaded as the newest saved turn with
 *  the "summed itself up" row above it (plan 107 T1). */
type Turn = "live" | "reloaded";
function props(m: Message, turn: Turn, over: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
  if (turn === "live") {
    return chatProps(
      {
        ollamaResponse: m.text,
        askThreadDisplayQuestion: QUESTION,
        lastExchange: { question: QUESTION, answer: m.text },
        liveReplyFeedbackRating: null,
        onRetryLastResponse: () => {},
        ...m.over,
        ...over,
      },
      [],
      "live",
    );
  }
  const turns: AskThreadCollapsedTurn[] = [{ id: "t1", question: QUESTION, answer: m.text, chatSummary: "written" }];
  return chatProps({ ollamaResponse: "", askThreadDisplayQuestion: "", lastExchange: null, ...m.over, ...over }, turns, "t1");
}

const panel = transcriptPanelEachTest();
const page = () => panel.page();

function names(el: HTMLElement): string | null {
  if (el.classList.contains("bonsai-chat-summary-note")) return ROW;
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return "question";
  return null;
}

/**
 * The chat's name above, the transcript, the dock's chips (their real Up) and a question box under them. The box's Up
 * asks for the button under a refusal before the chips, the order the real box keeps (useMainTabAskBarFocus).
 */
function drawScreen(m: Message, turn: Turn, over: Partial<MainTabChatTranscriptProps> = {}): TranscriptWalk {
  const s = panel.draw(<MainTabChatTranscript {...props(m, turn, over)} />, STAMP, names);
  drawChatNameAbove(page());
  drawDockUnder(page(), s, chipRowExitUp);
  const box = s.byName(BOX) as HTMLElement & { __nav?: Record<string, unknown> };
  box.__nav!.onMoveUp = () => takeNavFocus("answer-row-button") || takeNavFocus("preset-carousel");
  return s;
}

const footButton = (m: Message) =>
  Array.from(page().host.querySelectorAll<HTMLButtonElement>("button")).find((b) => b.textContent === m.button) ?? null;

describe.each(MESSAGES)("the button under $label", (m) => {
  describe.each(["live", "reloaded"] as Turn[])("on the %s turn", (turn) => {
    it("is drawn inside the message's own bubble, at its foot, under its words, with a line above it and no row under the turn", () => {
      drawScreen(m, turn);
      const button = footButton(m)!;
      expect(button, "the button is drawn").not.toBeNull();
      const bubble = button.closest<HTMLElement>(".bonsai-chat-ai-bubble");
      expect(bubble, "the button is inside an answer bubble").not.toBeNull();
      expect(bubble!.textContent).toContain(m.text.slice(0, 30));
      const sections = Array.from(bubble!.querySelectorAll<HTMLElement>(".bonsai-answer-stop"));
      const lastWords = sections[sections.length - 1]!;
      expect(button.getBoundingClientRect().top, "the button is under the message's words").toBeGreaterThanOrEqual(
        lastWords.getBoundingClientRect().bottom,
      );
      const foot = button.closest<HTMLElement>(".bonsai-answer-foot");
      expect(foot, "the button sits in the bubble's foot").not.toBeNull();
      expect(bubble!.contains(foot)).toBe(true);
      expect(button.className).toContain("bonsai-chat-secondary-btn--soft");
      expect(page().host.querySelector(".bonsai-chat-no-ai-row"), "no separate row under the turn").toBeNull();
    });

    describe.each([
      ["with the page's focus", true],
      ["with the page's focus gone", false],
    ])("%s", (_f, focused) => {
      it.each(["top", "padded", "center"] as SteamScrollRule[])(
        "%s glide: down from the chat's name meets the button right after the message's words and goes on down; up from the box lands on it first",
        async (rule) => {
          const s = drawScreen(m, turn);
          const { onScreen, scrolled } = glideEveryPress(page(), rule);
          s.put(CHAT_NAME);
          page().setFocused(focused);
          const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
          const at = down.indexOf(m.button);
          expect(at, down.join(" > ")).toBeGreaterThan(0);
          expect(down[at - 1], down.join(" > ")).toMatch(/^section /);
          expect(down[down.length - 1], down.join(" > ")).toBe(BOX);
          /* Never back up into the turn after the button: no section, no question, no summed-up row. */
          expect(down.slice(at + 1).some((n) => n !== BOX && /^(section |question|summed-up)/.test(n)), down.join(" > ")).toBe(false);
          if (turn === "reloaded") expect(down.indexOf(ROW), down.join(" > ")).toBeLessThan(at);
          expect(scrolled(), "the walk never made Steam scroll: the glide was not tested").toBeGreaterThan(0);

          const up = await walkOnScreen(page(), s, "onMoveUp", CHAT_NAME, onScreen);
          expect(up[1], up.join(" > ")).toBe(m.button);
          expect(up[2], up.join(" > ")).toMatch(/^section /);
          expect(up[up.length - 1], up.join(" > ")).toBe(CHAT_NAME);
        },
      );

      it("Up from the button goes to the message's last section and Down from that section comes back to it", async () => {
        const s = drawScreen(m, turn);
        s.put(m.button);
        page().setFocused(focused);
        expect(await s.press("onMoveUp")).toBe("claimed");
        const section = s.nameOf(page().ring());
        expect(section).toMatch(/^section /);
        expect(await s.press("onMoveDown")).toBe("claimed");
        expect(s.nameOf(page().ring())).toBe(m.button);
      });

      it("B on the button is left to Steam", async () => {
        const s = drawScreen(m, turn);
        s.put(m.button);
        page().setFocused(focused);
        expect(await s.button("onCancelButton")).toBe(false);
        expect(s.nameOf(page().ring())).toBe(m.button);
      });
    });
  });
});

describe("pressing Ask anyway inside the bubble", () => {
  const m = MESSAGES[0]!;
  it("reads Asking… beside a turning ring from the press, the same button, still enabled, still holding the ring", async () => {
    resetFakeDeckyRpc();
    let finishArm: (v: unknown) => void = () => {};
    setRpcHandler("arm_ollama_ask_anyway", () => new Promise((r) => (finishArm = r)));
    const onAskOllama = vi.fn(async () => {});
    const s = drawScreen(m, "live", { onAskOllama });
    s.put(m.button);
    const button = footButton(m)!;
    expect(button.querySelector(".bonsai-answer-foot__spin"), "no ring before the press").toBeNull();
    act(() => button.click());
    expect(button.textContent).toBe("Asking…");
    expect(button.querySelector(".bonsai-answer-foot__spin"), "the turning ring shows from the press").not.toBeNull();
    expect(button.isConnected).toBe(true);
    expect(button.hasAttribute("disabled")).toBe(false);
    expect(button.closest(".bonsai-chat-ai-bubble")).not.toBeNull();
    expect(s.nameOf(page().ring())).toBe("Asking…");
    finishArm({ armed: true });
    await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledWith(QUESTION, { threadQuestionDisplay: QUESTION }));
  });

  it("is not drawn in an ordinary answer's bubble, nor while the next question is answered", () => {
    const answer = "Block the troll's overhead slam, then hit its legs.";
    drawScreen(m, "live", { ollamaResponse: answer, lastExchange: { question: QUESTION, answer } });
    expect(page().host.querySelector(".bonsai-answer-foot")).toBeNull();
  });

  it("goes away while the question is asked again", () => {
    drawScreen(m, "live", { isAsking: true });
    expect(page().host.querySelector(".bonsai-answer-foot")).toBeNull();
  });
});

describe.each(MESSAGES)("only the newest turn's $label carries the button", (m) => {
  const OLDER_QUESTION = "where is the first charm";
  const turns: AskThreadCollapsedTurn[] = [
    { id: "t-old", question: OLDER_QUESTION, answer: m.text },
    { id: "t-new", question: QUESTION, answer: m.text },
  ];
  const drawOpen = (open: string, over: Partial<MainTabChatTranscriptProps> = {}) =>
    panel.draw(
      <MainTabChatTranscript {...chatProps({ ollamaResponse: "", askThreadDisplayQuestion: "", lastExchange: null, ...m.over, ...over }, turns, open)} />,
      STAMP,
      names,
    );
  const buttons = () => Array.from(page().host.querySelectorAll<HTMLButtonElement>("button")).filter((b) => b.textContent === m.button);

  it("an older turn opened by hand shows its words with no button and no empty foot line", () => {
    drawOpen("t-old");
    const bubble = page().host.querySelector<HTMLElement>(".bonsai-chat-ai-bubble")!;
    expect(bubble.textContent).toContain(m.text.slice(0, 30));
    expect(buttons().length, "buttons on screen").toBe(0);
    expect(page().host.querySelector(".bonsai-answer-foot")).toBeNull();
  });

  it("the newest turn opened shows one button, in its own bubble; A on it acts once, for the newest question", async () => {
    resetFakeDeckyRpc();
    setRpcHandler("arm_ollama_ask_anyway", () => ({ armed: true }));
    const onAskOllama = vi.fn(async () => {});
    const onNavigateToOllama = vi.fn();
    drawOpen("t-new", m.button === "Ask anyway" ? { onAskOllama } : { onNavigateToOllama });
    expect(buttons().length, "buttons on screen").toBe(1);
    const button = buttons()[0]!;
    expect(button.closest(".bonsai-chat-turn-slot")?.textContent).toContain(QUESTION.slice(0, 20));
    act(() => button.click());
    if (m.button === "Ask anyway") {
      await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledTimes(1));
      expect(onAskOllama).toHaveBeenCalledWith(QUESTION, { threadQuestionDisplay: QUESTION });
    } else {
      expect(onNavigateToOllama).toHaveBeenCalledTimes(1);
    }
  });
});

describe.each(MESSAGES)("going Up from under $label", (m) => {
  describe.each(["live", "reloaded"] as Turn[])("on the %s turn", (turn) => {
    describe.each([
      ["with the page's focus", true],
      ["with the page's focus gone", false],
    ])("%s", (_f, focused) => {
      it.each(["top", "padded", "center"] as SteamScrollRule[])(
        "%s glide: from the reply row under the answer, Up meets the button before the words, the same stops Down met",
        async (rule) => {
          const s = drawScreen(m, turn);
          const { onScreen } = glideEveryPress(page(), rule);
          s.put(CHAT_NAME);
          page().setFocused(focused);
          const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
          /* Between the answer's first section and the last stop above the chips: the stretch Up must retrace. */
          const first = down.findIndex((n) => n.startsWith("section "));
          const lowest = down.indexOf("suggestion chips") - 1;
          const stretch = down.slice(first, lowest + 1);
          expect(stretch, down.join(" > ")).toContain(m.button);
          expect(stretch[stretch.length - 1], "a stop is drawn under the answer").not.toBe(m.button);
          page().setFocused(true);
          s.put(stretch[stretch.length - 1]!);
          page().setFocused(focused);
          const up = await walkOnScreen(page(), s, "onMoveUp", stretch[0]!, onScreen);
          expect(up, `down: ${down.join(" > ")}`).toEqual([...stretch].reverse());
        },
      );
    });
  });
});

describe.each(MESSAGES)("Left on the button under $label", (m) => {
  it("follows the plugin's Left rule, as the message's words do: two Lefts hold, the third goes to Steam's menu", () => {
    const s = drawScreen(m, "live");
    resetLeftEdgeForTests();
    const world = { ring: () => page().ring(), move: (el: HTMLElement) => page().steamMove(el) };
    expect(leftsAt(footButton(m)!, world)).toEqual(["held", "held", "out"]);
    const words = s.stops().find((el) => el.classList.contains("bonsai-answer-stop"))!;
    expect(leftsAt(words, world)).toEqual(["held", "held", "out"]);
  });
});

/*
 * Plan 109 FA, the Deck's reading (workshop:test-evidence/plan109-M-GAPS.json, part 2): Right from the warning's words
 * went to Copy, and Left from Copy went back to the words, not to "Ask anyway" beside it. Copy and the button share the
 * bubble's foot, and Right from the button is Copy, so Left from Copy comes back to the button.
 */
describe.each(MESSAGES)("Left from the Copy icon under $label", (m) => {
  describe.each(["live", "reloaded"] as Turn[])("on the %s turn", (turn) => {
    describe.each([
      ["with the page's focus", true],
      ["with the page's focus gone", false],
    ])("%s", (_f, focused) => {
      it.each(["top", "padded", "center"] as SteamScrollRule[])(
        "%s glide: lands on the button, and Right from the button comes back to Copy",
        async (rule) => {
          const s = drawScreen(m, turn);
          const { onScreen } = glideEveryPress(page(), rule);
          page().setFocused(true);
          s.put(m.button);
          page().setFocused(focused);
          expect(await s.press("onMoveRight")).toBe("claimed");
          onScreen();
          expect(s.nameOf(page().ring())).toBe(COPY);
          expect(await s.press("onMoveLeft")).toBe("claimed");
          onScreen();
          expect(s.nameOf(page().ring())).toBe(m.button);
          expect(await s.press("onMoveRight")).toBe("claimed");
          expect(s.nameOf(page().ring())).toBe(COPY);
        },
      );

      it("Up from Copy still goes to the message's words", async () => {
        const s = drawScreen(m, turn);
        page().setFocused(true);
        s.put(COPY);
        page().setFocused(focused);
        expect(await s.press("onMoveUp")).toBe("claimed");
        expect(s.nameOf(page().ring())).toMatch(/^section /);
      });
    });
  });
});

describe("Left from the Copy icon under an ordinary answer", () => {
  it("still goes to the answer's words: there is no button to come back to", async () => {
    const answer = "Block the troll's overhead slam, then hit its legs.";
    const s = drawScreen(MESSAGES[0]!, "live", { ollamaResponse: answer, lastExchange: { question: QUESTION, answer } });
    s.put(COPY);
    expect(await s.press("onMoveLeft")).toBe("claimed");
    expect(s.nameOf(page().ring())).toMatch(/^section /);
  });
});
