/**
 * Title: The chat's situational hint rows, and the button inside a warning's own bubble
 *
 * Purpose: The rows that can sit under the chat's turns: "No game detected" and the
 * troubleshooting hint that points at the game-reading permission (with Open Permissions and
 * Dismiss). Also the one button a refusal carries: "Open the Ollama tab" in the "AI is not set up"
 * answer and "Ask anyway" in the low-memory warning (plan 104 G1, one button, two kinds). Moved out of
 * MainTabChatTranscript.tsx so that file has room under its size limit (plan 93, lane O3).
 *
 * Used for: MainTabChatTranscript.tsx draws the rows in the place they always sat and tells them which
 * message the newest turn carries; buildAnswerBubbleElement.tsx draws AnswerFootButton at the foot of
 * every bubble, where it shows only in the message's own bubble.
 *
 * Solves: The button used to be a row under the whole turn, after Helpful and Show details, borrowing
 * the troubleshooting row's Steam node. The maintainer picked it inside the warning's own bubble
 * (plan 107 L1; board 6, tab 8, Look E), under a thin line in the bubble's edge colour, in the chat's
 * small-button look with a lighter fill. It now has its own Steam nav node, registered as
 * "answer-row-button" while it shows, so the question box's Up still reaches it before the suggestion
 * chips (plan 104, row P104-M5-WARNING-FOCUS: on the Deck "Ask anyway" took two Up presses, through a
 * chip, workshop:test-evidence/plan104-P104-MEMORY-01.json), and Down from the warning's words lands on
 * it. The troubleshooting row keeps its own wiring; its node is still made by usePermHintNavTargets in
 * the transcript, whose hook order is recorded (tests/test_ask_hook_order.py).
 *
 * Does not: Decide what a troubleshooting question looks like (troubleshootingAskHeuristic); it
 * only asks it. Know which turn is the newest: the transcript's flags say which kind of message the
 * newest turn carries, and only the newest bubble hands its words to the button.
 */
import type React from "react";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { PanelSectionRow, Button, Focusable } from "@decky/ui";
import type { BonsaiCapabilityKey } from "../../permissions/permissionDeepLink";
import { isLowMemoryAnswer, useAskAnywayPressed } from "./lowMemoryNotice";
import { isNoAiSetUpAnswer } from "./noAiSetUpNotice";
import { questionLooksLikeTroubleshootingAsk } from "./troubleshootingAskHeuristic";
import {
  dismissHintKeepingRing,
  troubleshootHintRowNavHandlers,
} from "../../../shared/dpad/chatTranscriptNavHelpers";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import { registerNavFocus, takeNavFocus, unregisterNavFocus, type NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
import type { PermHintNavTargets } from "./usePermHintNavTargets";
import { textPx } from "../../../styles/textPx";

export type ChatTranscriptHintRowsProps = {
  fullBleedRowStyle: React.CSSProperties;
  isAsking: boolean;
  /** No attachment, no running game, and something typed: the "No game detected" row shows. */
  showNoGameRow: boolean;
  gameContextReadEnabled: boolean;
  troubleshootingPermHintDismissed: boolean;
  unifiedInput: string;
  onNavigateToPermissions?: (capability: BonsaiCapabilityKey) => void;
  /** The newest answer is "The AI is not set up on this Deck yet" and there is a way to the Ollama tab. */
  showNoAiRow: boolean;
  onNavigateToOllama?: () => void;
  /** The newest answer is the low-memory warning and the question can be sent again. */
  showLowMemoryRow?: boolean;
  /** "Ask anyway": arms the back end's one-shot and sends the same question again. */
  onAskAnyway?: () => void;
  dismissTroubleshootingPermHint: () => void;
  navTargets: PermHintNavTargets;
};

/*
 * In: the transcript's flags for each row and the nav node the transcript made for the
 * troubleshooting row.
 * Out: zero to two rows, in the order they always sat.
 * What can go wrong: nothing new; the rows and their D-pad wiring are unchanged from the transcript.
 */
export function ChatTranscriptHintRows(props: ChatTranscriptHintRowsProps) {
  const { fullBleedRowStyle, isAsking, unifiedInput, onNavigateToPermissions, navTargets } = props;
  const { troubleshootHintNavRef, troubleshootHintButtonEls, troubleshootHintButtonRefs } = navTargets;
  // Pressed and not yet asking: the words change, the button stays mounted, enabled and a D-pad stop (a greyed or
  // unmounted Decky button loses the ring). A second press is ignored by askAnyway itself.
  // The button now sits inside the message's own bubble (AnswerFootButton below, plan 107 L1): this only says which
  // kind shows and what the press does. Before paint, so the bubble never draws a frame without it.
  const footKind: AnswerFootKind | null = isAsking
    ? null
    : props.showNoAiRow
      ? props.onNavigateToOllama
        ? "no-ai"
        : null
      : props.showLowMemoryRow && props.onAskAnyway
        ? "low-memory"
        : null;
  const footPressHandler = props.showNoAiRow ? props.onNavigateToOllama : props.onAskAnyway;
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
{!isAsking &&
!props.showNoAiRow &&
!props.showLowMemoryRow &&
!props.gameContextReadEnabled &&
!props.troubleshootingPermHintDismissed &&
questionLooksLikeTroubleshootingAsk(unifiedInput) ? (
  <PanelSectionRow>
    {/*
     * Wrapped in its own Focusable so Down/Up can be caught here: a Decky `Button` does not
     * forward `onMoveUp`/`onMoveDown`, and this row sits outside the live turn's own Focusable, so
     * Steam's default fallback (proven in the transcript to skip nearby rows and jump straight
     * to the session strip) cannot be trusted to land here. `flow-children="horizontal"` keeps
     * Left/Right between Open Permissions and Dismiss. `navRef` registers this row as a Steam nav
     * node (`focusChatPermissionHintRow` in chatTranscriptNavHelpers, `takeNavFocus` only) — the button-ref + plain-focus
     * approach this replaced moved `activeElement` but not the gamepad ring, measured on device
     * 2026-09-04 (build 49241e7).
     */}
    <Focusable
      className="bonsai-chat-troubleshoot-perm-hint-row"
      flow-children="horizontal"
      {...({
        navRef: troubleshootHintNavRef,
        ...troubleshootHintRowNavHandlers(troubleshootHintButtonEls),
      } as Record<string, unknown>)}
    >
      <div
        className="bonsai-full-bleed-row"
        style={{
          ...fullBleedRowStyle,
          fontSize: textPx(11),
          color: "#c8d8ea",
          lineHeight: 1.4,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div>
          Troubleshooting Ask detected. Enable <strong>Read game & screenshot context</strong> in Permissions
          to auto-attach Proton logs and screenshots (never turned on automatically).
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {onNavigateToPermissions ? (
            <Button
              focusable
              ref={troubleshootHintButtonRefs[0]}
              onClick={() => onNavigateToPermissions("steam_logs_read")}
              style={{ fontSize: textPx(11), padding: "4px 10px", minHeight: 34 }}
            >
              Open Permissions
            </Button>
          ) : null}
          <Button
            focusable
            ref={troubleshootHintButtonRefs[1]}
            onClick={() => dismissHintKeepingRing(troubleshootHintButtonEls, props.dismissTroubleshootingPermHint)}
            style={{ fontSize: textPx(11), padding: "4px 10px", minHeight: 34 }}
          >
            Dismiss
          </Button>
        </div>
      </div>
    </Focusable>
  </PanelSectionRow>
) : null}
    </>
  );
}

/* ---------- The button inside the message's own bubble (plan 107 L1, board 6 tab 8, Look E) ---------- */

/** Which message carries a button: the low-memory warning ("Ask anyway") or "The AI is not set up" ("Open the Ollama tab"). */
export type AnswerFootKind = "low-memory" | "no-ai";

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
 * Out: true when this bubble holds the button and Steam's transfer put the ring on it; false otherwise, so the
 * press goes on as before (past the answer, or into its words).
 */
export function takeAnswerFootButton(bubble: HTMLElement | null): boolean {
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
    kind !== null && (kind === "no-ai" ? isNoAiSetUpAnswer(props.answerText) : isLowMemoryAnswer(props.answerText));
  useEffect(() => {
    if (!mine) return undefined;
    registerNavFocus("answer-row-button", navRef);
    return () => unregisterNavFocus("answer-row-button", navRef);
  }, [mine]);
  if (!mine) return null;
  const asking = kind === "low-memory" && pressed;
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
        {kind === "no-ai" ? "Open the Ollama tab" : asking ? "Asking…" : "Ask anyway"}
      </Button>
    </Focusable>
  );
}
