/**
 * Title: "Look up the folder of <game>?", under an answer about a game's Proton data
 *
 * Purpose: Draws the card at the end of the chat and does what its presses say. "Look it up" asks the back end for that
 * game's folder line, which takes the general line's place in the answer. "Another game", and B, look nothing up.
 *
 * Used for: MainTab.tsx, which hands the card to the end of the chat (ChatEndSlot.tsx) and draws the turns it returns.
 *
 * Solves: The plugin names the exact folder only after the person has seen which game is meant: a wrong folder deletes
 * somebody's saves. The highlight starts on "Another game", so a press by habit looks nothing up.
 *
 * Does not: Decide which game is offered (the back end, proton_data_which_game.py), delete or save anything.
 *
 * Taking turns with the other cards: the slot shows a waiting question first, then "Which step goes wrong?", then this
 * one. `hidden` says another card is there (or a question runs): this one is then not drawn and takes no highlight.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";

import { takeNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { getUiDocument, uiGamepadFocusElement } from "../../shared/dpad/uiDocument";
import type { AskThreadCollapsedTurn } from "../../types/bonsaiUi";
import type { ChatEndCard } from "../answer/transcript/ChatEndSlot";
import { questionBoxOnScreen } from "../ask/flow/questionBox";
import { landOnChatEndCard } from "../answer/transcript/landOnChatEndCard";
import { AllowCard } from "../permissions/AllowCard";
import { handOnFromCard, stayAfterPress } from "../permissions/pressedCard";
import {
  answerToOfferFor,
  askForOffer,
  highlighted,
  isLookingFor,
  lookUp,
  offerFor,
  takeOffer,
  useProtonFolderStore,
  wasPressed,
  withFolderLines,
} from "./protonFolderCard";

/* The highlight is free to be moved: on nothing, or down on the question box and its row. Not while somebody reads, and
   not while words stand in the box: the card comes by itself, and would close the keyboard on the next question. */
function ringIsResting(): boolean {
  if (questionBoxOnScreen()?.words.trim()) return false;
  const owner = uiGamepadFocusElement();
  if (!owner?.isConnected || owner === getUiDocument().body) return true;
  return Boolean(owner.closest(".bonsai-main-tab-dock"));
}

const waitingLine = (
  <p className="bonsai-proton-wait">
    <i aria-hidden="true" className="bonsai-proton-wait__turning" />
    <span>Looking in Steam’s list…</span>
  </p>
);

export type ProtonFolderPieces = {
  /** The turns to draw: the ones handed in, a looked-up answer with its folder line. */
  turns: AskThreadCollapsedTurn[];
  card: ChatEndCard | null;
  /** The waiting line once the card has gone, or null. */
  words: ReactNode;
};

/*
 * In: the turns on screen, and whether something else holds the chat's end.
 * Out: the turns to draw, the card, and the waiting line.
 * What can go wrong: the back end does not answer; no card then, and the general line stays.
 */
export function useProtonFolderCard(turns: AskThreadCollapsedTurn[], hidden: boolean): ProtonFolderPieces {
  useProtonFolderStore();
  const newest = turns[turns.length - 1];
  const answerId = answerToOfferFor(newest);
  const newestRef = useRef(newest);
  newestRef.current = newest;
  useEffect(() => {
    if (answerId && newestRef.current) askForOffer(answerId, newestRef.current);
  }, [answerId]);

  const anotherNav = useRef<NavRefHolder["current"]>(null);
  /* The answer whose card was pressed and still stands, deaf, for half a second (pressedCard.ts). */
  const staying = useRef("");
  const [, redraw] = useState(0);
  /* A card whose tab has gone moves no highlight afterwards. */
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);

  const offer = answerId && !hidden ? offerFor(answerId) : null;
  const showCard = Boolean(offer) && (!wasPressed(answerId) || staying.current === answerId);

  useEffect(() => {
    if (!showCard || highlighted.has(answerId) || wasPressed(answerId)) return undefined;
    if (!ringIsResting()) {
      highlighted.add(answerId);
      return undefined;
    }
    return landOnChatEndCard(() => highlighted.add(answerId));
  }, [showCard, answerId]);

  const press = (look: boolean) => {
    const taken = takeOffer(answerId);
    if (!taken) return;
    const at = performance.now();
    staying.current = answerId;
    if (look) void lookUp(answerId, taken, stayAfterPress(at));
    void handOnFromCard(at, () => here.current && takeNavFocus("unified-input")).then(() => {
      staying.current = "";
      redraw((n) => n + 1);
    });
  };

  const looking = Boolean(answerId) && !hidden && isLookingFor(answerId);
  return {
    turns: withFolderLines(turns),
    card: showCard
      ? {
          entryNav: anotherNav,
          element: (
            <>
              <AllowCard
                className="bonsai-proton-card"
                lead="Look up the folder of"
                title={`${offer!.name}?`}
                text="bonsAI reads Steam’s list of games. Nothing is deleted."
                allowLabel="Look it up"
                notNowLabel="Another game"
                foot={null}
                onAllow={() => press(true)}
                onNotNow={() => press(false)}
                onBack={() => press(false)}
                entryNav={anotherNav}
              />
              {looking ? waitingLine : null}
            </>
          ),
        }
      : null,
    words: looking && !showCard ? waitingLine : null,
  };
}
