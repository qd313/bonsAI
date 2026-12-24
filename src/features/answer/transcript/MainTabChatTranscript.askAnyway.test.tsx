/**
 * Title: The button under a refusal: "Ask anyway" and "Open the Ollama tab"
 *
 * Purpose: Draw the real transcript in the panel's page with the low-memory warning or "The AI is not set up" as the
 * answer, and pin where the button sits inside the warning's bubble, where the D-pad meets it, and that the question
 * box's Up reaches it first. Each block below is one old test file, with its own header above it.
 *
 * Used for: ChatTranscriptHintRows.tsx (the button and its "answer-row-button" stop), buildAnswerBubbleElement.tsx
 * (the foot slot), useMainTabAskBarFocus.ts (the box's Up).
 *
 * Does not: prove real pixels or colours (the Deck pictures do), or cover the room bar inside the warning
 * (MainTabChatTranscript.lowMemory.test.tsx).
 */
import { act, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  CHAT_NAME,
  QUESTION_BOX as BOX,
  dockChipsStop,
  glideEveryPress,
  transcriptPanelEachTest,
  walkOnScreen,
  type TranscriptWalk,
} from "../../../test-harness/transcriptPanelWalk";
import {
  SUMMED_UP_ROW as ROW,
  WARNING_QUESTION as QUESTION,
  WARNING_STAMP as STAMP,
  drawWarningScreen,
  walkThroughWarning,
  warningStopName as names,
  warningTurnProps,
  type WarningTurn as Turn,
} from "../../../test-harness/warningBubbleScreen";
import { DECK_SCREEN, steamGlide, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { leftsAt } from "../../../test-harness/steamLeftPress";
import { resetLeftEdgeForTests } from "../../../shared/dpad/leftEdge";
import { type AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import { useEffect, useRef } from "react";
import { Focusable } from "@decky/ui";
import { type PanelNavEl } from "../../../test-harness/lostFocusPanel";
import { registerNavFocus, takeNavFocus, unregisterNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { useMainTabAskBarFocus } from "../../ask/bar/useMainTabAskBarFocus";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();

// Title: "Ask anyway" and "Open the Ollama tab" sit inside the warning's own bubble
// Purpose: Pin the maintainer's pick (board 6, tab 8, Look E) at the level the Deck check looks at: the button is drawn
//          inside the answer bubble that holds the warning, at its foot, under the warning's words, and the D-pad meets
//          it right after the warning's last section on the way down and goes on down from it (never back up into the
//          answer), for both messages that carry a button: the low-memory warning and "The AI is not set up". The
//          real transcript is drawn into the panel's page (transcriptPanelWalk.tsx) with the chat's name above it and
//          the dock's chips and a question box under it, every drawn row ten times its height so the turn is taller
//          than the Deck's reading band, and Steam's glide runs after every press (deckAnswerWalk.ts's `steamGlide`,
//          three rules). Each walk is bounded and visits no stop twice; every landing is on screen.
// Used for: ChatTranscriptHintRows.tsx (the button, its own nav node, the "answer-row-button" registration),
//           buildAnswerBubbleElement.tsx (the foot slot and Down from the last section onto it).
// Solves: Before the move the button was drawn in a row under the whole turn, after Helpful and Show details: the
//         place test and the landing-order tests below fail on that code.
// Does not: Prove the question box's own Up order (MainTabChatTranscript.askAnyway.test.tsx draws the real box),
//           or real pixels and colours (the Deck picture does).
{
  const WARNING =
    "Not enough free memory to start the AI, and asking anyway may freeze the Deck.";
  const NO_AI =
    "The AI is not set up on this Deck yet. Open the Ollama tab and use Install Ollama, or point bonsAI at a PC running Ollama.";
  const PASSED_OVER =
    "someone/qwen3:1.7b was not used. It is a community copy, and “Open source only” is on. Turn that off in AI models, or install the starter set there.";
  const COPY = "Copy reply text";

  type Message = { label: string; text: string; button: string; over: Partial<MainTabChatTranscriptProps> };
  const MESSAGES: Message[] = [
    { label: "the low-memory warning", text: WARNING, button: "Ask anyway", over: { onAskOllama: async () => {} } },
    { label: "\"The AI is not set up\"", text: NO_AI, button: "Open the Ollama tab", over: { onNavigateToOllama: () => {} } },
    { label: "a passed-over model", text: PASSED_OVER, button: "Open the Ollama tab", over: { onNavigateToOllama: () => {} } },
  ];

  const page = () => panel.page();

  /** The chat's name above, the message (live, or reloaded with the "summed itself up" row above it), the dock and box. */
  const drawScreen = (m: Message, turn: Turn, over: Partial<MainTabChatTranscriptProps> = {}) =>
    drawWarningScreen(panel, warningTurnProps(m.text, turn, { ...m.over, ...over }, true));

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
            const { down, at } = await walkThroughWarning(page(), s, rule, focused, m.button);
            /* Never back up into the turn after the button: no section, no question, no summed-up row. */
            expect(down.slice(at + 1).some((n) => n !== BOX && /^(section |question|summed-up)/.test(n)), down.join(" > ")).toBe(false);
            if (turn === "reloaded") expect(down.indexOf(ROW), down.join(" > ")).toBeLessThan(at);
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
      await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledWith(QUESTION, { threadQuestionDisplay: QUESTION, keepQuestionBox: true }));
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
        expect(onAskOllama).toHaveBeenCalledWith(QUESTION, { threadQuestionDisplay: QUESTION, keepQuestionBox: true });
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
}

// Title: The question box's Up reaches the button under a refusal first: "Ask anyway" under the low-memory warning
//        and "Open the Ollama tab" under "The AI is not set up"
// Purpose: Pin what the Deck showed (workshop:test-evidence/plan104-P104-MEMORY-01.json): with the
//          low-memory warning on screen, the ring sat on the question box and "Ask anyway" took two Up presses,
//          through a suggestion chip. Here the real transcript draws the warning and its row, a stand-in question
//          box carries the real ask box's move handlers (useMainTabAskBarFocus), and the chips' stand-in carries the
//          real chips' Up (chipRowExitUp). One Up from the box must land on "Ask anyway", with the panel's page
//          holding the browser's focus and without it, and the walk on up must stay bounded with Steam's glide.
//          "Open the Ollama tab" is the same row, a second kind, and had the same two-press route: it gets the
//          same one-press order and the same checks.
// Used for: ChatTranscriptHintRows.tsx (the row registers itself as "answer-row-button" while either kind shows)
//           and useMainTabAskBarFocus.ts (the box's Up asks for that stop before the chips).
// Solves: Without the change the first Up lands on the chips; the "one Up" tests below fail on the old code.
// Does not: Model where Steam puts an unowned ring on the first press after an answer (on the Deck that is the
//           question box; nothing here decides it), the real ask box's other parts (paperclip, mode button, the
//           AI's own suggestion chip), or real pixel sizes: every element is a 4 px row in drawn order, so the glide
//           checks that no landing loops or hides under Steam's scroll, not where on screen each stop ends up.
{
  const QUESTION = "how do I get past the first troll fight";
  const WARNING =
    "Not enough free memory to start the AI, and asking anyway may freeze the Deck.";
  const ASK_ANYWAY = "Ask anyway";
  const NO_AI_ANSWER =
    "The AI is not set up on this Deck yet. Open the Ollama tab and use Install Ollama, or point bonsAI at a PC running Ollama.";
  const OPEN_OLLAMA = "Open the Ollama tab";
  const CHIPS = "suggestion chips";
  const BOX = "question box";
  const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-details-divider";
  /** The Deck's pane with the dock at 290 (deckAnswerWalk.ts): the band a stop must sit in after Steam's glide. */
  const DOCK_TOP = 290;
  /** Each drawn 4 px row stands 40 px tall in the glide's pane, so the turn is several times the band and must scroll. */
  const ROW_SCALE = 10;

  const page = () => panel.page();

  /** The ask box's text field: the real box's four moves (useMainTabAskBarFocus), its own nav node "unified-input". */
  function QuestionBox() {
    const refs = {
      unifiedInputFieldLayerRef: useRef<HTMLDivElement>(null),
      attachActionHostRef: useRef<HTMLDivElement>(null),
      askBarHostRef: useRef<HTMLElement>(null),
      presetCarouselHostRef: useRef<HTMLDivElement>(null),
    };
    const { unifiedInputDeckNavHandlers } = useMainTabAskBarFocus(refs, false);
    const navRef = useRef(null);
    useEffect(() => {
      registerNavFocus("unified-input", navRef);
      return () => unregisterNavFocus("unified-input", navRef);
    }, []);
    return (
      <Focusable {...({ navRef, ...unifiedInputDeckNavHandlers } as Record<string, unknown>)}>
        <textarea aria-label={BOX} tabIndex={0} />
      </Focusable>
    );
  }

  function props(over: Partial<MainTabChatTranscriptProps>): MainTabChatTranscriptProps {
    return chatProps(
      {
        ollamaResponse: WARNING,
        askThreadDisplayQuestion: QUESTION,
        lastExchange: { question: QUESTION, answer: WARNING },
        liveReplyFeedbackRating: null,
        onRetryLastResponse: () => {},
        onAskOllama: async () => {},
        ...over,
      },
      [],
      "live",
    );
  }

  /**
   * The screen as the Deck drew it: the transcript in the pane, then the chips, then the question box under them.
   * The chips' Down is the real chips' (the question box); their Up is the real chipRowExitUp.
   */
  function drawScreen(over: Partial<MainTabChatTranscriptProps> = {}): TranscriptWalk {
    const s = panel.draw(<MainTabChatTranscript {...props(over)} />, STAMP, () => null);
    registerNavFocus("preset-carousel", dockChipsStop(page(), chipRowExitUp).nav);
    (s.byName(CHIPS) as PanelNavEl).__nav!.onMoveDown = () => takeNavFocus("unified-input");
    const dock = page().doc.createElement("div");
    page().host.appendChild(dock);
    act(() => {
      render(<QuestionBox />, { container: dock });
    });
    return s;
  }

  /**
   * Steam's glide after every press (deckAnswerWalk.ts's `steamGlide`, under `rule`), in a pane with the Deck's top
   * and the dock at 290, every row `ROW_SCALE` times its drawn height so the turn is taller than the band, scrolled
   * to its end as after an answer. Returns a check that the ringed stop, when it is inside the pane, sits wholly in
   * the readable band, and a reading of how far the pane scrolled.
   */
  function withSteamGlide(rule: SteamScrollRule): { onScreen: () => void; scrolled: () => number } {
    const pg = page();
    const pane = pg.host.querySelector<HTMLElement>(".TabContentsScroll")!;
    let scroll = 0;
    Object.defineProperty(pane, "scrollTop", { get: () => scroll, set: (v: number) => (scroll = v), configurable: true });
    const proto = (pg.doc.defaultView as unknown as { Element: typeof Element }).Element.prototype;
    const drawn = proto.getBoundingClientRect;
    proto.getBoundingClientRect = function onDeckScreen(this: Element) {
      const r = drawn.call(this);
      if (this === pane || !pane.contains(this)) return r;
      const top = r.top * ROW_SCALE + DECK_SCREEN.paneTop - scroll;
      const height = r.height * ROW_SCALE;
      return { ...r, top, bottom: top + height, height, y: top } as DOMRect;
    };
    const contentHeight = pane.querySelectorAll("*").length * 4 * ROW_SCALE;
    scroll = Math.max(0, contentHeight - (DOCK_TOP - DECK_SCREEN.paneTop));
    const start = scroll;
    const press = pg.press.bind(pg);
    pg.press = (key, step) => {
      const out = press(key, step);
      const ring = pg.ring();
      if (ring && pane.contains(ring)) steamGlide(ring, pane, rule, { paneTop: DECK_SCREEN.paneTop, dockTop: DOCK_TOP });
      return out;
    };
    const onScreen = () => {
      const ring = pg.ring();
      if (!ring || !pane.contains(ring)) return;
      const r = ring.getBoundingClientRect();
      expect(r.top >= DECK_SCREEN.paneTop && r.bottom <= DOCK_TOP, `${ring.textContent?.slice(0, 30)} at ${r.top}-${r.bottom}`).toBe(true);
    };
    return { onScreen, scrolled: () => start - scroll };
  }

  describe.each([
    ["with the page's focus", true],
    ["with the page's focus gone", false],
  ])("the low-memory warning's row comes first going up, %s", (_label, focused) => {
    it("one Up from the question box lands on Ask anyway, not on the suggestion chips", async () => {
      const s = drawScreen();
      s.put(BOX);
      page().setFocused(focused);
      expect(await s.press("onMoveUp")).toBe("claimed");
      expect(s.nameOf(page().ring())).toBe(ASK_ANYWAY);
      expect(s.nameOf(page().active())).toBe(ASK_ANYWAY);
    });

    it.each(["top", "padded", "center"] as SteamScrollRule[])(
      "walking Up from the box under Steam's %s glide: Ask anyway first, no stop twice, every landing on screen, chips never",
      async (rule) => {
        const s = drawScreen();
        const { onScreen, scrolled } = withSteamGlide(rule);
        s.put(BOX);
        page().setFocused(focused);
        const trail: string[] = [BOX];
        for (let i = 0; i < 24; i++) {
          const before = page().ring();
          await s.press("onMoveUp");
          if (page().ring() === before) break;
          const now = s.nameOf(page().ring());
          expect(trail, `${now} visited twice: ${trail.join(" -> ")}`).not.toContain(now);
          trail.push(now);
          onScreen();
        }
        expect(trail[1]).toBe(ASK_ANYWAY);
        expect(trail).not.toContain(CHIPS);
        expect(trail.length).toBeGreaterThan(2);
        expect(scrolled(), "the walk never made Steam scroll: the glide was not tested").toBeGreaterThan(0);
      },
    );

    it("Down from Ask anyway still reaches the chips, then the question box: the chips are not lost", async () => {
      const s = drawScreen();
      s.put(ASK_ANYWAY);
      page().setFocused(focused);
      /* Since plan 107 L1 the button sits inside the warning's bubble, so the reply row under the answer comes first. */
      const trail = await s.walk("onMoveDown", BOX, 8);
      expect(trail[0]).toBe(ASK_ANYWAY);
      expect(trail.slice(-2)).toEqual([CHIPS, BOX]);
      expect(trail.some((n) => n.startsWith("Not enough free memory")), trail.join(" > ")).toBe(false);
    });

    it("A on Ask anyway, reached by one Up from the box, arms and asks; B there is left to Steam", async () => {
      resetFakeDeckyRpc();
      setRpcHandler("arm_ollama_ask_anyway", () => ({ armed: true }));
      const onAskOllama = vi.fn(async () => {});
      const s = drawScreen({ onAskOllama });
      s.put(BOX);
      page().setFocused(focused);
      await s.press("onMoveUp");
      expect(await s.button("onCancelButton")).toBe(false);
      expect(onAskOllama).not.toHaveBeenCalled();
      expect(s.nameOf(page().ring())).toBe(ASK_ANYWAY);
      (page().ring() as HTMLButtonElement).click(); // A on a Steam button is its click
      await vi.waitFor(() => expect(onAskOllama).toHaveBeenCalledWith(QUESTION, { threadQuestionDisplay: QUESTION, keepQuestionBox: true }));
    });

    it("B on the question box is not claimed by a plugin handler either", async () => {
      const s = drawScreen();
      s.put(BOX);
      page().setFocused(focused);
      expect(await s.button("onCancelButton")).toBe(false);
    });
  });

  /** The "AI is not set up" answer with its row; `onNavigateToOllama` undefined draws no row. */
  function noAiProps(onNavigateToOllama: (() => void) | undefined): Partial<MainTabChatTranscriptProps> {
    return { ollamaResponse: NO_AI_ANSWER, lastExchange: { question: QUESTION, answer: NO_AI_ANSWER }, onNavigateToOllama };
  }

  describe.each([
    ["with the page's focus", true],
    ["with the page's focus gone", false],
  ])("the \"AI is not set up\" answer's row comes first going up, %s", (_label, focused) => {
    it("one Up from the question box lands on Open the Ollama tab, not on the suggestion chips", async () => {
      const s = drawScreen(noAiProps(() => {}));
      s.put(BOX);
      page().setFocused(focused);
      expect(await s.press("onMoveUp")).toBe("claimed");
      expect(s.nameOf(page().ring())).toBe(OPEN_OLLAMA);
      expect(s.nameOf(page().active())).toBe(OPEN_OLLAMA);
    });

    it("Down from Open the Ollama tab still reaches the chips, then the question box", async () => {
      const s = drawScreen(noAiProps(() => {}));
      s.put(OPEN_OLLAMA);
      page().setFocused(focused);
      const trail = await s.walk("onMoveDown", BOX, 8);
      expect(trail[0]).toBe(OPEN_OLLAMA);
      expect(trail.slice(-2)).toEqual([CHIPS, BOX]);
      expect(trail.some((n) => n.startsWith("The AI is not set up")), trail.join(" > ")).toBe(false);
    });

    it("A on it, reached by one Up from the box, opens the Ollama tab; B there is left to Steam", async () => {
      const onNavigateToOllama = vi.fn();
      const s = drawScreen(noAiProps(onNavigateToOllama));
      s.put(BOX);
      page().setFocused(focused);
      await s.press("onMoveUp");
      expect(await s.button("onCancelButton")).toBe(false);
      expect(onNavigateToOllama).not.toHaveBeenCalled();
      (page().ring() as HTMLButtonElement).click(); // A on a Steam button is its click
      expect(onNavigateToOllama).toHaveBeenCalledTimes(1);
    });
  });

  describe("without either row, the box's Up is as it was", () => {
    it("under an ordinary answer the first Up from the box is the chips", async () => {
      const answer = "Block the troll's overhead slam, then hit its legs.";
      const s = drawScreen({ ollamaResponse: answer, lastExchange: { question: QUESTION, answer } });
      s.put(BOX);
      expect(await s.press("onMoveUp")).toBe("claimed");
      expect(s.nameOf(page().ring())).toBe(CHIPS);
    });

    it("under the \"AI is not set up\" answer with no way to the Ollama tab (no row) the first Up is the chips", async () => {
      const s = drawScreen(noAiProps(undefined));
      s.put(BOX);
      await s.press("onMoveUp");
      expect(s.nameOf(page().ring())).toBe(CHIPS);
    });

    it("while the question is asked again (the row is gone) the first Up from the box is the chips", async () => {
      const s = drawScreen({ isAsking: true });
      s.put(BOX);
      await s.press("onMoveUp");
      expect(s.nameOf(page().ring())).toBe(CHIPS);
    });
  });
}
