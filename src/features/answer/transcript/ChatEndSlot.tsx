/**
 * Title: The place for one card at the end of the chat
 *
 * Purpose: Shows at most one thing between the last question and the suggestion chips: a question that waits for an
 * answer from the person, else what became of words about a setting (`setting`), else "Which step goes wrong?", else a line that is words only: how the fight went (`words`),
 * or whether the game's log was read (LogLine.tsx). With nothing to show it takes no room and is no stop.
 * After "Which step goes wrong?" and before the line comes "Look up the folder of ...?" (`protonFolder`).
 *
 * Used for: MainTabChatTranscript.tsx, under the turns. The cards come in through its `chatEndCards`.
 *
 * Solves: Several features want the same place. A card answers to one nav target, "chat-perm-hint-troubleshoot" (the
 * name of a note that stood here before), so every way to the place (Down from the chat, Up from the chips) reaches it
 * and nobody adds a stop to those chains.
 *
 * Does not: Draw a card's own frame or words, move the highlight onto a card that appears, or answer B. A card that
 * wants the highlight asks for it with `takeNavFocus("chat-perm-hint-troubleshoot")`. Up from the chips asks for
 * "chat-end-card-from-below" instead.
 *
 * Focus graph, while a card shows:
 *
 *   the chat's last stop (the summed-up note, Show details, an open panel's last stop, a closed question)
 *      | Down                       ^ Up
 *   the card                        the way in is `entryNav` when the card names one, else Steam picks the button; from
 *                                   below `entryNavFromBelow` comes first, so Up meets a list's last button first
 *      | Down                       ^ Up
 *   the suggestion chips (or the Show details line in their place), else the question box
 *
 * These are the ways out: they answer a press the card's own controls did not claim. Between its buttons a card moves the
 * highlight itself, Left and Right too, by transfer (docs/focus-graph.md, rules 2 and 21). An unclaimed Right holds, an
 * unclaimed Left holds twice and the third goes to Steam's menu (leftEdge.ts). When a card goes away under the
 * highlight, the highlight goes to the card in its place, else down.
 */
import { useCallback, useLayoutEffect, useRef, type ReactNode } from "react";
import { Focusable, PanelSectionRow } from "@decky/ui";

import { takeChipSlotFocus } from "../details/detailsSlotStore";
import type { TransparencySnapshot } from "../../../types/inputTransparency";
import { takeBottomOfTurns, takeSumUpNote } from "../../../shared/dpad/chatTranscriptNavHelpers";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import { takeNavFocus, type NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
import { useHandRingOnGone } from "../../../shared/dpad/useHandRingOnGone";
import { EndLine } from "./EndLine";
import { noteChatEndCardElement } from "./landOnChatEndCard";
import { LogLine } from "./LogLine";
import type { ChatEndCardNode } from "./useChatEndCardNode";

export type ChatEndCard = {
  element: ReactNode;
  /** The nav node of the button the highlight enters on, from above and by `takeNavFocus`. */
  entryNav?: NavRefHolder;
  /** The one it enters on from below, when that is another button. */
  entryNavFromBelow?: NavRefHolder;
  /** Words only just now: drawn in the same place, and no stop. */
  noStop?: boolean;
};

/** What the features hand in. The first of these that is set is drawn; `words` is a line, not a card, and no stop. */
export type ChatEndCards = { heldQuestion?: ChatEndCard | null; setting?: ChatEndCard | null; whichStep?: ChatEndCard | null; protonFolder?: ChatEndCard | null; words?: ReactNode };

export type ChatEndSlotProps = {
  cards?: ChatEndCards;
  chatEndCardNode: ChatEndCardNode;
  /** What the newest answer was made from, for the line about the game's log, which stands here when no card does. */
  made: TransparencySnapshot | null;
};

const goDown = () => takeChipSlotFocus() || takeNavFocus("unified-input");

/*
 * In: the cards on offer, where the place's nav target looks for the card's node, and what the newest answer was made from.
 * Out: the first card, else the line about the log, else nothing.
 * What can go wrong: nothing of its own; a card with no button in it takes the way in, and Steam then refuses it.
 */
export function ChatEndSlot({ cards, chatEndCardNode, made }: ChatEndSlotProps) {
  const kind = (["heldQuestion", "setting", "whichStep", "protonFolder"] as const).find((name) => cards?.[name]) ?? null;
  const card = kind ? cards![kind]! : null;
  const cardNav = useRef<NavRefHolder["current"]>(null);
  const entryNav = card?.entryNav;
  const entryNavFromBelow = card?.entryNavFromBelow;
  const isStop = card !== null && !card.noStop;
  useLayoutEffect(() => {
    if (!isStop) return undefined;
    chatEndCardNode.current = (fromBelow) => (fromBelow && entryNavFromBelow?.current) || entryNav?.current || cardNav.current;
    return () => {
      chatEndCardNode.current = null;
    };
  }, [kind, isStop, entryNav, entryNavFromBelow, chatEndCardNode]);
  const handOnRef = useHandRingOnGone(() => {
    if (!(isStop && takeNavFocus("chat-perm-hint-troubleshoot"))) goDown();
  });
  const cardRef = useCallback(
    (el: HTMLElement | null) => {
      noteChatEndCardElement(el);
      handOnRef(el);
    },
    [handOnRef],
  );
  if (!card && cards?.words) return <EndLine>{cards.words}</EndLine>;
  if (!card) return <LogLine made={made} />;
  if (card.noStop) return <PanelSectionRow key={kind}>{card.element}</PanelSectionRow>;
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
