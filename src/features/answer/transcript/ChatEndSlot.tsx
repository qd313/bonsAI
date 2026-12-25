/**
 * Title: The place for one card at the end of the chat
 *
 * Purpose: Shows at most one thing between the last question and the suggestion chips: a question that waits for an
 * answer from the person, else "Which step goes wrong?", else the troubleshooting note that always stood there, which
 * points at the game-reading permission (Open Permissions and Dismiss). With nothing to show it takes no room and is no stop.
 *
 * Used for: MainTabChatTranscript.tsx, under the turns. The cards come in through its `chatEndCards`.
 *
 * Solves: Several features want the same place, and every way to it (Down from the chat, Up from the chips) was made
 * for the troubleshooting note. A card answers to that same nav target, "chat-perm-hint-troubleshoot", so all of them
 * reach it and nobody adds a stop to those chains.
 *
 * Does not: Decide what a troubleshooting question looks like (troubleshootingAskHeuristic.ts). Does not draw a card's
 * own frame or words, move the highlight onto a card that appears, or answer B. A card that
 * wants the highlight asks for it with `takeNavFocus("chat-perm-hint-troubleshoot")`.
 *
 * Focus graph, while a card shows:
 *
 *   the chat's last stop (the summed-up note, Show details, an open panel's last stop, a closed question)
 *      | Down                       ^ Up
 *   the card                        the way in is `entryNav` when the card names one, else Steam picks the button
 *      | Down                       ^ Up
 *   the suggestion chips (or the Show details line in their place), else the question box
 *
 * These are the ways out: they answer a press the card's own controls did not claim. Between its buttons a card moves the
 * highlight itself, Left and Right too, by transfer (docs/focus-graph.md, rules 2 and 21). An unclaimed Right holds, an
 * unclaimed Left holds twice and the third goes to Steam's menu (leftEdge.ts). When a card goes away under the
 * highlight, the highlight goes to the card in its place, else down.
 */
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Button, Focusable, PanelSectionRow } from "@decky/ui";

import { takeChipSlotFocus } from "../details/detailsSlotStore";
import type { BonsaiCapabilityKey } from "../../permissions/permissionDeepLink";
import {
  dismissHintKeepingRing,
  takeBottomOfTurns,
  takeSumUpNote,
  troubleshootHintRowNavHandlers,
} from "../../../shared/dpad/chatTranscriptNavHelpers";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import { takeNavFocus, type NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
import { useHandRingOnGone } from "../../../shared/dpad/useHandRingOnGone";
import { textPx } from "../../../styles/textPx";
import { questionLooksLikeTroubleshootingAsk } from "./troubleshootingAskHeuristic";
import type { PermHintNavTargets } from "./usePermHintNavTargets";

export type ChatEndCard = {
  element: ReactNode;
  /** The nav node of the button the highlight enters on, from above, from below and by `takeNavFocus`. */
  entryNav?: NavRefHolder;
};

/** What the features hand in. The first of these that is set is drawn. */
export type ChatEndCards = { heldQuestion?: ChatEndCard | null; whichStep?: ChatEndCard | null };

export type ChatEndSlotProps = {
  cards?: ChatEndCards;
  navTargets: PermHintNavTargets;
  /** The troubleshooting note, which stands here when no card does. */
  note: TroubleshootingNoteProps;
};

type TroubleshootingNoteProps = {
  /** It has no business here now: a question is asked, the permission is on, it was dismissed, or a warning is up. */
  hidden: boolean;
  /** What is in the question box: the note shows while it reads like a troubleshooting question. */
  typed: string;
  rowStyle: CSSProperties;
  onNavigateToPermissions?: (capability: BonsaiCapabilityKey) => void;
  onDismiss: () => void;
};

const goDown = () => takeChipSlotFocus() || takeNavFocus("unified-input");

/*
 * In: the cards on offer, the place's nav targets, and the note.
 * Out: the first card, else the note, else nothing.
 * What can go wrong: nothing of its own; a card with no button in it takes the way in, and Steam then refuses it.
 */
export function ChatEndSlot({ cards, navTargets, note }: ChatEndSlotProps) {
  const kind = cards?.heldQuestion ? "heldQuestion" : cards?.whichStep ? "whichStep" : null;
  const card = kind ? cards![kind]! : null;
  const { chatEndCardNode } = navTargets;
  const cardNav = useRef<NavRefHolder["current"]>(null);
  const entryNav = card?.entryNav;
  useLayoutEffect(() => {
    if (!kind) return undefined;
    chatEndCardNode.current = () => entryNav?.current ?? cardNav.current;
    return () => {
      chatEndCardNode.current = null;
    };
  }, [kind, entryNav, chatEndCardNode]);
  const cardRef = useHandRingOnGone(() => {
    if (!(kind && takeNavFocus("chat-perm-hint-troubleshoot"))) goDown();
  });
  if (!card) return <TroubleshootingNote {...note} navTargets={navTargets} />;
  return (
    <PanelSectionRow key={kind}>
      <Focusable
        className="bonsai-chat-end-card"
        flow-children="vertical"
        ref={cardRef}
        {...({
          navRef: cardNav,
          onMoveUp: () => takeSumUpNote() || takeBottomOfTurns(),
          onMoveDown: goDown,
          onMoveLeft: (evt: unknown) => leftAtEdge("chat-end-card", evt),
          onMoveRight: () => true,
        } as Record<string, unknown>)}
      >
        {card.element}
      </Focusable>
    </PanelSectionRow>
  );
}

/*
 * In: whether it may show, what is typed, and its two presses.
 * Out: the note with Open Permissions and Dismiss, or nothing.
 * What can go wrong: nothing of its own; its D-pad wiring comes from the nav node the transcript made.
 */
function TroubleshootingNote({ hidden, typed, rowStyle, onNavigateToPermissions, onDismiss, navTargets }: TroubleshootingNoteProps & { navTargets: PermHintNavTargets }) {
  const { troubleshootHintNavRef, troubleshootHintButtonEls, troubleshootHintButtonRefs } = navTargets;
  if (hidden || !questionLooksLikeTroubleshootingAsk(typed)) return null;
  return (
    <PanelSectionRow>
      {/*
       * Wrapped in its own Focusable so Down/Up can be caught here: a Decky `Button` does not
       * forward `onMoveUp`/`onMoveDown`, and this row sits outside the live turn's own Focusable, so
       * Steam's default fallback (proven in the transcript to skip nearby rows and jump straight
       * to the session strip) cannot be trusted to land here. `flow-children="horizontal"` keeps
       * Left/Right between Open Permissions and Dismiss. `navRef` registers this row as a Steam nav
       * node (`focusChatPermissionHintRow` in chatTranscriptNavHelpers, `takeNavFocus` only). A button ref plus
       * a plain focus() would move `activeElement` but not the gamepad ring (measured on the Deck).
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
            ...rowStyle,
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
              onClick={() => dismissHintKeepingRing(troubleshootHintButtonEls, onDismiss)}
              style={{ fontSize: textPx(11), padding: "4px 10px", minHeight: 34 }}
            >
              Dismiss
            </Button>
          </div>
        </div>
      </Focusable>
    </PanelSectionRow>
  );
}
