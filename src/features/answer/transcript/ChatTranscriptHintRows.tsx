/**
 * Title: The chat's situational hint rows, and the button inside a warning's own bubble
 *
 * Purpose: The row that can sit under the chat's turns, "No game detected". Also the one button a
 * refusal carries: "Open the AI tab" in the "AI is not set up" answer and the
 * no-usable-model answers, "Ask anyway" in the low-memory warning and "Ask again" where no answer arrived (one
 * button, three kinds). Kept
 * out of MainTabChatTranscript.tsx so that file has room under its size limit.
 *
 * Used for: MainTabChatTranscript.tsx draws the rows in the place they always sat and tells them which
 * message the newest turn carries; buildAnswerBubbleElement.tsx draws AnswerFootButton at the foot of
 * every bubble, where it shows only in the message's own bubble.
 *
 * Solves: The button sits inside the warning's own bubble, under a thin line in the bubble's edge colour,
 * in the chat's small-button look with a lighter fill. It is not a row under the whole turn (after
 * Helpful and Show details), and it does not borrow the Steam node of the card at the chat's end. It has its own
 * Steam nav node, registered as "answer-row-button" while it shows, so the question box's Up reaches it
 * before the suggestion chips (without its own node, "Ask anyway" took two Up presses on the Deck, through
 * a chip: workshop:test-evidence/plan104-P104-MEMORY-01.json), and Down from the warning's words lands on
 * it.
 *
 * Does not: Draw the card that may stand in the place under this row (ChatEndSlot.tsx).
 * Know which turn is the newest: the transcript's flags say which kind of message the newest
 * turn carries, and only the newest bubble hands its words to the button.
 */
import type React from "react";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { PanelSectionRow, Button, Focusable } from "@decky/ui";
import { takeAnswerFoldButton } from "../fold/answerFoldButton";
import { askAgain, isLowMemoryAnswer, useAskAnywayPressed } from "./lowMemoryNotice";
import { offersOllamaTab } from "./noAiSetUpNotice";
import { splitNoAnswer } from "./noAnswerNotice";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import { registerNavFocus, takeNavFocus, unregisterNavFocus, type NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
import { textPx } from "../../../styles/textPx";

export type ChatTranscriptHintRowsProps = {
  fullBleedRowStyle: React.CSSProperties;
  isAsking: boolean;
  /** No attachment, no running game, and something typed: the "No game detected" row shows. */
  showNoGameRow: boolean;
  /** The newest answer is one that sends a person to the AI tab (offersOllamaTab) and there is a way there. */
  showNoAiRow: boolean;
  onNavigateToOllama?: () => void;
  /** The newest answer is the low-memory warning and the question can be sent again. */
  showLowMemoryRow?: boolean;
  /** "Ask anyway": arms the back end's one-shot and sends the same question again. */
  onAskAnyway?: () => void;
};

/*
 * In: the transcript's flags for the row and for the button in the newest bubble.
 * Out: the row, or nothing.
 * What can go wrong: nothing of its own.
 */
export function ChatTranscriptHintRows(props: ChatTranscriptHintRowsProps) {
  const { fullBleedRowStyle, isAsking } = props;
  // Pressed and not yet asking: the words change, the button stays mounted, enabled and a D-pad stop (a greyed or
  // unmounted Decky button loses the ring). A second press is ignored by askAnyway itself.
  // The button sits inside the message's own bubble (AnswerFootButton, in this file): this only says which
  // kind shows and what the press does. Before paint, so the bubble never draws a frame without it.
  const reask = props.onAskAnyway;
  const footKind: AnswerFootKind | null = isAsking
    ? null
    : props.showNoAiRow
      ? props.onNavigateToOllama
        ? "no-ai"
        : null
      : props.showLowMemoryRow && props.onAskAnyway
        ? "low-memory"
        : reask // on any other answer the bubble looks for itself whether it is the one that never came
          ? "no-answer"
          : null;
  const footPressHandler = props.showNoAiRow
    ? props.onNavigateToOllama
    : footKind === "no-answer" && reask
      ? () => askAgain(reask)
      : reask;
  useLayoutEffect(() => setAnswerFoot(footKind, footPressHandler));
  useLayoutEffect(() => () => setAnswerFoot(null, undefined), []);
  return (
    <>
{!isAsking && props.showNoGameRow ? (
  <PanelSectionRow>
    <div
      className="bonsai-full-bleed-row"
      style={{
        ...fullBleedRowStyle,
        fontSize: textPx(10),
        color: "#8fa8c4",
        lineHeight: 1.35,
        fontStyle: "italic",
      }}
    >
      No game detected — capture & attach a screenshot or name the game for sharper answers.
    </div>
  </PanelSectionRow>
) : null}
    </>
  );
}

/* ---------- The button inside the message's own bubble ---------- */

/** Which message carries a button: the low-memory warning ("Ask anyway"), one sending a person to the AI tab, or an
 *  answer that never came ("Ask again"). */
export type AnswerFootKind = "low-memory" | "no-ai" | "no-answer";

/* Set by ChatTranscriptHintRows, read by the bubble: the kind redraws the foot when it changes; the press is read at the press. */
let footKind: AnswerFootKind | null = null;
let footPress: (() => void) | undefined;
let footEl: HTMLElement | null = null;
const footListeners = new Set<() => void>();
function setAnswerFoot(kind: AnswerFootKind | null, press: (() => void) | undefined): void {
  footPress = press;
  if (footKind === kind) return;
  footKind = kind;
  footListeners.forEach((fn) => fn());
}
function useAnswerFootKind(): AnswerFootKind | null {
  return useSyncExternalStore(
    (fn) => {
      footListeners.add(fn);
      return () => footListeners.delete(fn);
    },
    () => footKind,
  );
}

/*
 * In: the bubble the ring is moving into or leaving (its last section's Down, the reply row's Up).
 * Out: true when this bubble holds a button at its foot and Steam's transfer put the ring on it: a warning's, or a long
 * answer's "Show the rest" (a warning never folds, so it is one or the other). False otherwise, so the press goes on as
 * before (past the answer, or into its words).
 */
export function takeAnswerFootButton(bubble: HTMLElement | null): boolean {
  if (takeAnswerFoldButton(bubble)) return true;
  if (!footEl?.isConnected || !bubble?.contains(footEl)) return false;
  return takeNavFocus("answer-row-button");
}

export type AnswerFootButtonProps = {
  /** The answer as the bubble was handed it, or "" on any answer but the newest: the button shows only in the newest
   *  bubble whose words are the message. */
  answerText: string;
  /** Up: the message's last section (the bubble's way in from below). */
  onMoveUp: () => boolean;
  /** Down: on past the answer, the same chain as the last section's Down past the bubble. */
  onMoveDown: () => boolean;
  /** Right: the Copy icon drawn at the same foot, when it shows. */
  onMoveRight: () => boolean;
};

/*
 * In: the bubble's answer text and its three ways out.
 * Out: nothing, unless this answer is the message the newest turn carries and a press is possible: then the foot of
 * the bubble, a thin line in the bubble's own edge colour (section-6.ts) over the chat's small button in its lighter,
 * see-through look. From the press until the question starts it reads "Asking…" beside a small turning ring; it stays
 * mounted, enabled and the same element all that time (a greyed or unmounted Decky button loses the ring).
 * The D-pad: its own Steam nav node, registered as "answer-row-button" while it shows, so the question box's Up takes
 * it first (useMainTabAskBarFocus), and the last section's Down and the reply row's Up (buildReplyActionsElement) hand
 * the ring to it (takeAnswerFootButton). A Decky
 * button forwards no move props, so the moves sit on the Focusable around it. Up and Down never fall through to the
 * bubble's own handlers: from the foot those would step back into the answer, so a move with nowhere to go holds still.
 * B is left to Steam.
 * What can go wrong: nothing new. An older turn opened by hand holding the same kind of message is handed "" by the
 * bubble (only the newest answer passes its words), so it draws its words with no button and no foot line.
 */
export function AnswerFootButton(props: AnswerFootButtonProps) {
  const kind = useAnswerFootKind();
  const pressed = useAskAnywayPressed();
  const navRef = useRef<NavRefHolder["current"]>(null);
  const mine =
    kind === "no-ai"
      ? offersOllamaTab(props.answerText)
      : kind === "low-memory"
        ? isLowMemoryAnswer(props.answerText)
        : kind === "no-answer" && splitNoAnswer(props.answerText) !== null;
  useEffect(() => {
    if (!mine) return undefined;
    registerNavFocus("answer-row-button", navRef);
    return () => unregisterNavFocus("answer-row-button", navRef);
  }, [mine]);
  if (!mine) return null;
  const asking = kind !== "no-ai" && pressed;
  return (
    <Focusable
      className="bonsai-answer-foot"
      ref={(el: HTMLElement | null) => {
        if (el) footEl = el;
        else if (footEl && !footEl.isConnected) footEl = null;
      }}
      {...({
        navRef,
        onMoveUp: () => props.onMoveUp() || true,
        onMoveDown: () => props.onMoveDown() || true,
        onMoveRight: () => props.onMoveRight() || true,
        onMoveLeft: (evt: unknown) => leftAtEdge("answer-section", evt),
      } as Record<string, unknown>)}
    >
      <Button
        focusable
        className="bonsai-chat-secondary-btn bonsai-chat-secondary-btn--soft"
        onClick={() => footPress?.()}
      >
        {asking ? <span className="bonsai-answer-foot__spin" aria-hidden="true" /> : null}
        {kind === "no-ai" ? "Open the AI tab" : asking ? "Asking…" : kind === "no-answer" ? "Ask again" : "Ask anyway"}
      </Button>
    </Focusable>
  );
}
