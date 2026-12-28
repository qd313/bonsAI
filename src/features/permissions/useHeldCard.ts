/**
 * Title: The presses on a card under words that wait
 *
 * Purpose: What every such card does alike: it takes the highlight when it comes, gives the waiting words to one press
 * only, or puts them back into the question box, and stays half a second, deaf, before it hands the highlight to the
 * question box and goes (pressedCard.ts).
 *
 * Used for: useLogQuestionCard.tsx (a crash question) and useSettingLineCard.tsx (words about one of bonsAI's settings).
 *
 * Solves: Words that are sent twice, or lost with the card.
 *
 * Does not: Draw the card, or hold the words (heldLogQuestion.ts).
 */
import { useEffect, useRef, useState } from "react";

import { takeNavFocus } from "../../shared/dpad/navFocusRegistry";
import { landOnChatEndCard } from "../answer/transcript/landOnChatEndCard";
import { putHeldLogQuestionBack, takeHeldLogQuestion, type HeldQuestion } from "../ask/flow/heldLogQuestion";
import { handOnFromCard } from "./pressedCard";

/* The words whose card has had the highlight: coming back from another tab does not pull it here again. */
let highlighted: HeldQuestion | null = null;

/* When the highlight came to that card, or the card itself while the highlight has not. */
let cameAt = 0;

/** How long ago the highlight came to the card, in milliseconds. */
export const heldCardShownFor = () => performance.now() - cameAt;

export type HeldCard = {
  /** Whether the card is drawn: something waits, or it was pressed a moment ago. */
  drawn: boolean;
  /** The waiting words, to the one press that got them; null to any press while the card is on its way out. */
  take: () => HeldQuestion | null;
  /** B: the words go back into the box. */
  back: () => void;
};

/* In: the words that wait under this card, or null. */
export function useHeldCard(held: HeldQuestion | null): HeldCard {
  const heldRef = useRef(held);
  heldRef.current = held;
  /* A ref, not state: the card must still be drawn in the very redraw that the words' leaving causes. */
  const staying = useRef(false);
  const [, redraw] = useState(0);
  /* A card whose tab has gone moves no highlight afterwards. */
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);

  useEffect(() => {
    if (!held || highlighted === held) return undefined;
    cameAt = performance.now();
    return landOnChatEndCard(() => {
      highlighted = held;
      cameAt = performance.now();
    });
  }, [held]);

  /* The highlight goes to the question box, as after every question sent. Not from a newer card. */
  const leave = async () => {
    await handOnFromCard(performance.now(), () => here.current && !heldRef.current && takeNavFocus("unified-input"));
    staying.current = false;
    redraw((n) => n + 1);
  };
  const take = () => {
    if (staying.current) return null;
    staying.current = true;
    const taken = takeHeldLogQuestion();
    if (taken) void leave();
    else staying.current = false;
    return taken;
  };
  const back = () => {
    if (staying.current || !heldRef.current) return;
    staying.current = true;
    putHeldLogQuestionBack();
    void leave();
  };
  return { drawn: held !== null || staying.current, take, back };
}
