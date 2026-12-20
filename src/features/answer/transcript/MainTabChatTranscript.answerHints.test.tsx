/**
 * Title: Small buttons and hints around a finished answer
 *
 * Purpose: Pin what the transcript hands a finished answer: the Suggest as a tip button, a troubleshooting hint that
 * stays dismissed for its chat, the hint row's nav registration, and the plugin's own sentence for an answer with no
 * words. Each block below is one old test file, with its own header above it.
 *
 * Used for: MainTabChatTranscript.tsx, useReplySuggestTip.ts, troubleshootHintDismissals.ts and noWordsAnswer.ts.
 *
 * Does not: prove real pixels (the Deck pictures do). The topic is loose: these files are grouped for what each
 * reads from the transcript.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import { type AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { getRpcCallLog } from "../../../test-harness/fakeDeckyRpc";
import { resetRememberedReplySuggestTipForTests } from "../reply-actions/useReplySuggestTip";
import { resetTroubleshootHintDismissalsForTests } from "./troubleshootHintDismissals";
import { type KbAttachedNote, type TransparencySnapshot } from "../../../types/inputTransparency";
import * as navFocusRegistry from "../../../shared/dpad/navFocusRegistry";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chatProps, renderChat } from "../../../test-harness/earlierListTestKit";
import { repoRoot } from "../../../test-harness/repoPaths";
import { kbNotesUsedByAnswer } from "../../knowledge-library/kbNoteUsedByAnswer";
import { UNREAD_CHOICES_TEXT } from "./noWordsAnswer";

// Title: The transcript hands each finished answer its "Suggest as a tip" button (plan 100, lane J)
// Purpose: Pin the wiring the reply-row tests cannot see: in the real transcript the button is drawn under the
//          newest finished answer, on a saved turn and on the answer that just finished, and under no older turn;
//          A on it makes the real plugin call with the question, the answer and the game the transcript knows
//          (id and name from the Ollama context), and the one line under the button reads "Saved <file>. To send
//          it in: <link>". With nothing to suggest (no answer at all) there is no button.
// Used for: MainTabChatTranscript.tsx, useReplySuggestTip.ts, buildReplyActionsElement.tsx.
// Does not: Walk the D-pad (buildReplyActionsElement.suggestTipWalk.test.tsx does) or reach the back end (the
//           plugin call is the harness's stand-in).
{

  const QUESTION = "how do i beat the mantis lords";
  const ANSWER = "Stay near the middle and dash through the first lunge, then heal after the second wave.";
  const GAME = { app_context: "active", app_id: "367520", app_name: "Hollow Knight" };

  function baseProps(over: Record<string, unknown>): MainTabChatTranscriptProps {
    return {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: GAME,
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "strategy",
      askThreadDisplayQuestion: "",
      lastExchange: { question: QUESTION, answer: ANSWER },
      lastRequestId: 5,
      liveReplyFeedbackRating: null,
      onReplyFeedback: () => {},
      onReplyMicroAction: () => {},
      ...over,
    } as unknown as MainTabChatTranscriptProps;
  }

  const turn = (id: string): AskThreadCollapsedTurn => ({
    id,
    question: QUESTION,
    answer: ANSWER,
    transparency: { route: "ollama", success: true, context_chips: [], overflow_skips: [], kb_attached_notes: [] },
  });

  const BUTTON = "[aria-label='Suggest as a tip']";
  const suggestCalls = () => getRpcCallLog().filter((c) => c.method === "suggest_rag_corpus_tip");

  describe("the button under the newest finished answer", () => {
    beforeEach(() => resetRememberedReplySuggestTipForTests());

    it("is drawn on a saved turn, and A sends the question, the answer and the game and draws the saved line", async () => {
      const before = suggestCalls().length;
      const t = turn("t1");
      const c = render(<MainTabChatTranscript {...baseProps({ askThreadCollapsed: [t], expandedTurnKey: t.id })} />).container;
      const button = c.querySelector<HTMLElement>(BUTTON);
      expect(button).not.toBeNull();
      await act(async () => fireEvent.click(button!));
      const sent = suggestCalls().slice(before).map((x) => x.args);
      expect(sent).toEqual([[QUESTION, ANSWER, "367520", "Hollow Knight", "mechanic"]]);
      expect(c.querySelector(".bonsai-chat-suggest-tip-line")?.textContent).toMatch(/^Saved .+\.json\. To send it in: https:\/\/github\.com\/qd313\/bonsAI\/issues\/new\?title=/);
    });

    it("is drawn on the answer that just finished (the live turn)", () => {
      const c = render(
        <MainTabChatTranscript
          {...baseProps({ askThreadCollapsed: [], expandedTurnKey: "live", askThreadDisplayQuestion: QUESTION, ollamaResponse: ANSWER })}
        />,
      ).container;
      expect(c.querySelectorAll(BUTTON)).toHaveLength(1);
    });

    it("is drawn once, under the newest turn and not under an older one", () => {
      const c = render(
        <MainTabChatTranscript {...baseProps({ askThreadCollapsed: [turn("t1"), turn("t2")], expandedTurnKey: "t2" })} />,
      ).container;
      expect(c.querySelectorAll(BUTTON)).toHaveLength(1);
    });

    it("is not drawn when there is no answer to suggest", () => {
      const c = render(
        <MainTabChatTranscript {...baseProps({ askThreadCollapsed: [], expandedTurnKey: "live", lastExchange: null })} />,
      ).container;
      expect(c.querySelector(BUTTON)).toBeNull();
    });
  });
}

// Title: A dismissed troubleshooting hint stays dismissed, for that chat
// Purpose: Pin that Dismiss on the "Troubleshooting Ask detected" hint survives the panel being
//          rebuilt (Quick Access closed and reopened) and belongs to the chat it was pressed in.
// Used for: MainTabChatTranscript.tsx's troubleshooting hint, troubleshootHintDismissals.ts.
// Solves: Roadmap "A dismissed troubleshooting hint comes back once Quick Access is closed and
//         reopened" -- the dismissal was plain screen state, lost on every rebuild
//         (workshop:test-evidence/plan70-L6-AFTER-DISMISS.json), and shared by every chat.
// Does not: Prove the ring's hand-off after Dismiss (handRingOnWhenGone.test.ts does).
{

  const HINT = /Troubleshooting Ask detected/;

  function props(overrides: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
    return {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
      unifiedInput: "why is my game crashing on launch",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "speed",
      askThreadCollapsed: [],
      expandedTurnKey: "live",
      askThreadDisplayQuestion: "",
      lastExchange: null,
      gameContextReadEnabled: false,
      onNavigateToPermissions: () => {},
      activeChatSlotId: "chat-a",
      ...overrides,
    };
  }

  describe("the troubleshooting hint's Dismiss", () => {
    beforeEach(() => resetTroubleshootHintDismissalsForTests());
    afterEach(() => resetTroubleshootHintDismissalsForTests());

    it("stays dismissed after the panel is rebuilt (Quick Access closed and reopened)", () => {
      const first = render(<MainTabChatTranscript {...props()} />);
      expect(screen.queryByText(HINT)).not.toBeNull();
      fireEvent.click(screen.getByText("Dismiss"));
      expect(screen.queryByText(HINT)).toBeNull();
      first.unmount();

      render(<MainTabChatTranscript {...props()} />);
      expect(screen.queryByText(HINT)).toBeNull();
    });

    it("belongs to the chat it was pressed in: another chat still shows the hint", () => {
      const { rerender } = render(<MainTabChatTranscript {...props()} />);
      fireEvent.click(screen.getByText("Dismiss"));
      expect(screen.queryByText(HINT)).toBeNull();

      rerender(<MainTabChatTranscript {...props({ activeChatSlotId: "chat-b" })} />);
      expect(screen.queryByText(HINT)).not.toBeNull();

      rerender(<MainTabChatTranscript {...props()} />);
      expect(screen.queryByText(HINT)).toBeNull();
    });
  });
}

// Title: Permission-hint row nav registration tests
// Purpose: Pin that the troubleshooting Ask hint row registers a Steam nav holder when mounted
//          and clears it when unmounted.
// Used for: MainTabChatTranscript.tsx — the mount/unmount half of PERM-JUMP-01's redo.
// Solves: The first fix (a registered button handle plus `focusDeckOwner`) measured wrong on device
//         2026-09-04 (build 49241e7): the DOM focus moved but Steam's ring did not follow, and the
//         defensive tabindex stamp corrupted the wrapping Focusable besides. The redo registers each
//         row's own Focusable as a Steam nav node (`navRef` + `registerNavFocus`) instead — this
//         file is the coverage that the registration itself happens at the right lifecycle moments;
//         MainTabChatTranscript.permissionHintFocus.test.ts covers what `focusChatPermissionHintRow`
//         does with a registered node once one exists.
// Does not: Prove Steam actually populates the ref on device — that is what the row being a real
//           Focusable buys, and the Deck check (PERM-JUMP-01) is what confirms it.
{

  function renderTranscript(overrides: Partial<MainTabChatTranscriptProps> = {}) {
    const props: MainTabChatTranscriptProps = {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: true,
      onOpenDesktopNoteSave: () => {},
      askMode: "speed",
      askThreadCollapsed: [],
      expandedTurnKey: null,
      askThreadDisplayQuestion: "",
      transparencySnapshot: { raw_question: "" } as TransparencySnapshot,
      ...overrides,
    };
    return render(<MainTabChatTranscript {...props} />);
  }

  describe("troubleshooting hint row nav registration", () => {
    afterEach(() => {
      navFocusRegistry.resetNavFocusRegistry();
    });

    it("registers a nav holder under chat-perm-hint-troubleshoot on mount and clears it on unmount", () => {
      const spy = vi.spyOn(navFocusRegistry, "registerNavFocus");

      const { unmount } = renderTranscript({
        unifiedInput: "why is my game crashing",
        gameContextReadEnabled: false,
        onNavigateToPermissions: () => {},
      });

      const registerCalls = spy.mock.calls.filter(([id]) => id === "chat-perm-hint-troubleshoot");
      expect(registerCalls.length).toBeGreaterThan(0);
      const [, holder] = registerCalls[registerCalls.length - 1]!;
      expect(holder).not.toBeNull();

      unmount();
      // Assert the outcome, not which function did it: the id no longer resolves to anything, so a
      // hop aimed here reports false and its caller falls through. (Was: assert the last call's
      // second argument was null — the old API's shape, which the identity-checked deregistration
      // of 2026-09-05 replaced.)
      expect(navFocusRegistry.takeNavFocus("chat-perm-hint-troubleshoot")).toBe(false);

      spy.mockRestore();
    });
  });
}

// Title: The plugin's own sentence for an answer the AI wrote no sentences in, as drawn
// Purpose: Pin board 11 tab 6's first pick (card f1-A, plan 111) at the level the Deck check looks at: the answer
//          says what happened and which button helps, in plain view, on the live turn and after the chat reloads it,
//          with the round arrow it speaks of beside the question.
// Used for: MainTabChatTranscript.tsx and noWordsAnswer.ts. The sentence is the back end's own
//          (tests/contracts/no-words-answers.json).
// Solves: "No response text." said nothing had come back, when a set of choices had.
// Does not: Decide which answer gets the sentence (the back end does, tests/test_no_words_answers.py).
{

  const CONTRACT = JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "no-words-answers.json"), "utf-8")) as {
    unread_choices: string;
  };
  const QUESTION = "how do I get past the Mantis Lords";

  describe("only a set of choices, and bonsAI could not read it", () => {
    afterEach(cleanup);

    const answer = CONTRACT.unread_choices;
    const saved = chatProps({ lastExchange: { question: QUESTION, answer } }, [{ id: "t1", question: QUESTION, answer }], "t1");
    const live = chatProps(
      { ollamaResponse: answer, askThreadDisplayQuestion: QUESTION, lastExchange: { question: QUESTION, answer }, onRetryLastResponse: () => {} },
      [],
      "live",
    );

    it.each([
      ["saved", saved],
      ["just finished", live],
    ])("%s: the answer is that sentence, whole, with the round arrow on the question", (_name, props) => {
      const { container } = renderChat(props, props.askThreadCollapsed ?? [], props.expandedTurnKey ?? null);
      const words = [...container.querySelectorAll(".bonsai-answer-stop")].map((s) => s.textContent?.trim()).join(" ");
      expect(words).toBe(answer);
      expect(container.querySelector('[aria-label="Retry same prompt"]')).not.toBeNull();
      expect(container.textContent).not.toContain("No response text.");
    });

    it("is the sentence the screen knows, and no note counts as used by it", () => {
      expect(UNREAD_CHOICES_TEXT).toBe(answer);
      const arrow = { name: "Round Arrow", card: "A list of choices. Press the round arrow again." } as unknown as KbAttachedNote;
      expect(kbNotesUsedByAnswer([arrow], "The Round Arrow is the one to pick.", QUESTION)).toHaveLength(1);
      expect(kbNotesUsedByAnswer([arrow], answer, QUESTION)).toEqual([]);
    });
  });
}
