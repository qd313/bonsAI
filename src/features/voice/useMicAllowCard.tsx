/**
 * Title: "May bonsAI use the microphone?", when the button is pressed with the microphone off
 *
 * Purpose: Draws the small card at the end of the chat and does what its presses say. Allow saves the switch, then
 * starts listening. Not now (and B) takes the card away and does nothing else; the next press asks again. Either way the
 * card stays half a second, then the highlight goes back to the microphone button (pressedCard.ts).
 *
 * Used for: MainTab.tsx, which hands the card to the end of the chat (ChatEndSlot.tsx) and its press to the ask bar.
 *
 * Solves: Sending the person to another tab to flip a switch, and back to press the button again.
 *
 * Does not: Start the microphone by itself. The one press that starts it is Allow, after its save, while the tab that
 * showed the card is still there. Does not show under the Kids lock (MainTabMicPermissionHintRow.tsx does), nor take
 * that message away: its link leads to another tab, and B comes back to it.
 *
 * How a press is never doubled: while the card shows, the microphone button brings the highlight back to it and does
 * nothing more, and once the card was pressed, nothing at all; a second Allow does nothing.
 */
import { useEffect, useRef, useState } from "react";

import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { takeNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import type { ChatEndCard } from "../answer/transcript/ChatEndSlot";
import { AllowCard } from "../permissions/AllowCard";
import { allowAndSave, kidsLocked, useCardHighlight } from "../permissions/pressedAllow";
import { handOnFromCard } from "../permissions/pressedCard";

const toMic = () => {
  if (!takeNavFocus("ask-mic")) takeNavFocus("unified-input");
};

/*
 * In: whether the button was just pressed with the microphone off, the button's own press (told `true` when Allow has
 * saved the switch), and what takes the question back off the screen.
 * Out: the card, or null; and what the microphone button should do.
 * What can go wrong: the save after Allow. The person gets one sentence and nothing listens.
 */
export function useMicAllowCard({
  asked,
  onMicInput,
  onDone,
}: {
  asked?: boolean;
  onMicInput: (allowed?: boolean) => void;
  onDone?: () => void;
}): { card: ChatEndCard | null; onMicPress: () => void } {
  const notNowNav = useRef<NavRefHolder["current"]>(null);
  /* The card is on its way out: it stays up, though the question is answered and the switch may read on. */
  const [staying, setStaying] = useState(false);
  const shown = staying || (Boolean(asked) && !kidsLocked());
  useCardHighlight(notNowNav, shown);

  const answered = useRef(false);
  if (!shown) answered.current = false;
  const micRef = useRef(onMicInput);
  micRef.current = onMicInput;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  /* Another tab takes the card with it, and a save still on its way then starts nothing. The Kids lock's message
     stays: B from its link comes back to it. */
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
      if (!kidsLocked()) doneRef.current?.();
    };
  }, []);

  const onMicPress = () => {
    if (!shown) onMicInput();
    else if (!answered.current) takeHolderFocus(notNowNav);
  };
  if (!shown) return { card: null, onMicPress };

  const leave = async (pressedAt: number) => {
    await handOnFromCard(pressedAt, () => here.current && toMic());
    if (!here.current) return;
    setStaying(false);
    doneRef.current?.();
  };
  const notNow = () => {
    if (answered.current) return;
    answered.current = true;
    setStaying(true);
    void leave(performance.now());
  };
  const allow = async () => {
    if (answered.current) return;
    answered.current = true;
    const pressedAt = performance.now();
    setStaying(true);
    const saved = await allowAndSave({ microphone_access: true }, "The microphone is still off, so nothing was recorded.");
    if (!here.current) return;
    if (saved) micRef.current(true);
    await leave(pressedAt);
  };

  return {
    onMicPress,
    card: {
      entryNav: notNowNav,
      element: (
        <AllowCard
          title="May bonsAI use the microphone?"
          text="You speak your question. The sound stays on this Deck and is never saved."
          onAllow={() => void allow()}
          onNotNow={notNow}
          onBack={notNow}
          entryNav={notNowNav}
        />
      ),
    },
  };
}
