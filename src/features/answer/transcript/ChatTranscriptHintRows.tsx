/**
 * Title: The chat's situational hint rows
 *
 * Purpose: The rows that can sit under the chat's turns: "No game detected", the
 * troubleshooting hint that points at the game-reading permission (with Open Permissions and
 * Dismiss), the "Open the Ollama tab" row under the "AI is not set up" answer, and the "Ask anyway" row under the low-memory warning
 * (plan 104 G1, the same row and the same stop, a second kind). Moved out of MainTabChatTranscript.tsx unchanged, so that file has room under its
 * size limit for the answer's sections (plan 93, lane O3).
 *
 * Used for: MainTabChatTranscript.tsx, in the same place the rows always sat.
 *
 * Solves: The "Open the Ollama tab" row (P96-F1): a Deck with no Ollama answers "The AI is not set
 * up on this Deck yet" and this row is the way to the Ollama tab. It borrows the troubleshooting
 * row's Steam nav node and move handlers (the two never show together), so Down from the answer's
 * Retry / Copy row lands on it with the same transfer the permission hint uses and no new hook.
 * The troubleshooting row keeps its own wiring exactly as before; the node itself is still made by
 * usePermHintNavTargets in the transcript, whose hook order is recorded
 * (tests/test_ask_hook_order.py).
 *
 * While the row shows ("Ask anyway" or "Open the Ollama tab") it also registers its node as
 * "answer-row-button", so the question box's Up reaches it before the suggestion chips (plan 104, row
 * P104-M5-WARNING-FOCUS: on the Deck "Ask anyway" took two Up presses, through a chip,
 * workshop:test-evidence/plan104-P104-MEMORY-01.json; "Open the Ollama tab" had the same route).
 *
 * Does not: Decide what a troubleshooting question looks like (troubleshootingAskHeuristic); it
 * only asks it.
 */
import type React from "react";
import { useEffect } from "react";
import { PanelSectionRow, Button, Focusable } from "@decky/ui";
import type { BonsaiCapabilityKey } from "../../permissions/permissionDeepLink";
import { useAskAnywayPressed } from "./lowMemoryNotice";
import { questionLooksLikeTroubleshootingAsk } from "./troubleshootingAskHeuristic";
import {
  dismissHintKeepingRing,
  troubleshootHintRowNavHandlers,
} from "../../../shared/dpad/chatTranscriptNavHelpers";
import { registerNavFocus, unregisterNavFocus } from "../../../shared/dpad/navFocusRegistry";
import type { PermHintNavTargets } from "./usePermHintNavTargets";
import { FOCUS_RING_BTN_CLASS, SETTINGS_GLASS_BTN } from "../../../styles/settingsGlassButton";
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
  const askAnywayPressed = useAskAnywayPressed();
  const answerRowShown =
    !isAsking && Boolean(props.showNoAiRow ? props.onNavigateToOllama : props.showLowMemoryRow && props.onAskAnyway);
  // The button under a refusal is what a person reading it wants next: the box's Up takes this node first
  // (useMainTabAskBarFocus). Registered only while the row shows, so the troubleshooting row keeps the chips' order.
  useEffect(() => {
    if (!answerRowShown) return undefined;
    registerNavFocus("answer-row-button", troubleshootHintNavRef);
    return () => unregisterNavFocus("answer-row-button", troubleshootHintNavRef);
  }, [answerRowShown, troubleshootHintNavRef]);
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
{answerRowShown ? (
  <PanelSectionRow>
    {/* Same Steam nav node and moves as the troubleshooting row below: the two never show together. */}
    <Focusable
      className="bonsai-chat-no-ai-row"
      flow-children="horizontal"
      {...({
        navRef: troubleshootHintNavRef,
        ...troubleshootHintRowNavHandlers(troubleshootHintButtonEls),
      } as Record<string, unknown>)}
    >
      <div className="bonsai-full-bleed-row" style={{ ...fullBleedRowStyle, display: "flex", gap: 8 }}>
        <Button
          focusable
          ref={troubleshootHintButtonRefs[0]}
          // The frosted look the plugin's other buttons wear: Decky's default drew it light (plan96-QA-LOOK3-main.json).
          className={FOCUS_RING_BTN_CLASS}
          onClick={props.showNoAiRow ? props.onNavigateToOllama : props.onAskAnyway}
          style={{ ...SETTINGS_GLASS_BTN, fontSize: textPx(11), padding: "4px 10px", minHeight: 34 }}
        >
          {props.showNoAiRow ? "Open the Ollama tab" : askAnywayPressed ? "Asking…" : "Ask anyway"}
        </Button>
      </div>
    </Focusable>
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
