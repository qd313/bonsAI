/**
 * Title: Ask bar press hand-offs
 *
 * Purpose: What the Ask button and the Stop button do with the D-pad ring once pressed. A press of
 * Ask fires the question and hands the ring on (to the question box after a send, back to Ask
 * itself when the box was empty); a press of Stop cancels the answer and hands the ring to the
 * question box. A press of the microphone in the short moment after Stop turned back into it is read
 * as the Stop the person meant, not as a new recording.
 *
 * Used for: MainTabUnifiedAskBar.tsx's Ask button, its Stop button and the microphone in Stop's place.
 *
 * Solves: Without a hand-off the ring was left on nothing (Ask) or on a control that changed its
 * meaning under it (Stop turning back into the microphone). Kept out of the component body so the
 * bar stays under its size limit.
 *
 * Does not: Decide whether a question can be sent (onAskOllama does), or draw either button.
 *
 * How it works:
 * 1. handleAskPress: ignore the press while an answer is running; fire onAskOllama; then, if there was
 *    a question, close Steam's keyboard and take the ring to the question box through Steam's own
 *    transfer, else keep the ring on Ask. The keyboard's Enter in the box sends through here too.
 * 2. handleStopPress: cancel, then take the ring to the question box.
 * 3. handleMicPress: remember when isAsking last went from true to false; a press within
 *    STOP_TURNS_MIC_GRACE_MS of that does what Stop does with the ring and starts nothing, a later
 *    press calls onMicInput.
 * 4. The moment isAsking goes from true to false (the answer finished, with no press), look where
 *    Steam's ring is. On nothing (and the page shown, no pop-up box open): take it to the question
 *    box through Steam's own transfer. Anywhere else, the corner button included: leave it alone.
 */
import { useCallback, useLayoutEffect, useRef } from "react";

import { peekModalReturnFocus } from "../../../shared/dpad/modalReturnFocusRegistry";
import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { takeQuestionBoxAfterPress } from "./questionBoxFastPress";
import { getUiDocument, uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";

/*
 * How long after an answer ends a press on the corner button still counts as the Stop it was meant
 * for (seen on the Deck: the answer finished between the read of "Stop generation"
 * and the A press, and the A started a recording). 600 ms covers a press already on its way: seeing
 * the icon change and holding back takes a person about 400 to 500 ms, and the Deck adds its own press
 * delay. It stays short enough that someone who sees the microphone and means to use it is almost
 * never held back. If they are, the held-back press moves the ring to the question box (what Stop
 * does), so they walk the ring back down to the microphone and press A again. Timed with the
 * steady clock (performance.now), so a change of the Deck's wall clock cannot stretch or skip it.
 */
export const STOP_TURNS_MIC_GRACE_MS = 600;

/*
 * Where the ring goes when an answer finishes with no press. Measured on the Deck
 * (workshop:test-evidence/plan109-M-BOX.json, plan109-M-BOX-2.json): a question
 * sent with the keyboard's Enter leaves the ring on nothing -- the Enter path blurs the box to close the
 * keyboard, and nothing claims the ring after -- so once the answer was in, the first Down only placed the
 * ring, typing was refused, and the first RB changed no tab, every time. A ring on nothing goes to the
 * question box, where a person goes next (a follow-up). A ring anywhere else is left alone, the corner
 * button included: a late A meant for Stop must still find that button (handleMicPress's grace), not the
 * box, where an A opens Steam's keyboard; and the bar shows Stop during a Sum up too, so its end is no
 * answer finishing. Never while the page is hidden (Quick Access closed: its reopen has its own claim,
 * useAskBarInitialRingClaim.ts), and never while a pop-up box is open (the ring is its business, as in
 * askBarRingWatch.ts).
 */
function ringIsUnowned(): boolean {
  const doc = getUiDocument();
  if (doc.visibilityState === "hidden") return false;
  if (peekModalReturnFocus() !== null) return false;
  const owner = uiGamepadFocusElement();
  return !owner || owner === doc.body;
}

/** What Steam's own text field puts in the ref given to it as `refKeyboardHandle`. Decky's types omit it. */
type SteamKeyboardHandle = { HideVirtualKeyboard?: () => void };

/**
 * The press handlers for the Ask button, the Stop button and the microphone that takes Stop's place, and the ref
 * the question box fills with Steam's keyboard (`refKeyboardHandle`), so a send can close it.
 */
export function useAskBarPressHandlers(args: {
  isAsking: boolean;
  unifiedInput: string;
  onAskOllama: () => void | Promise<void>;
  onCancelAsk: () => void;
  onMicInput: () => void;
  focusAskPrimary: () => boolean;
}) {
  const { isAsking, unifiedInput, onAskOllama, onCancelAsk, onMicInput, focusAskPrimary } = args;

  /*
   * Every press of the Ask button would leave nothing highlighted, with a real question and an
   * empty box alike (measured four times). The cause lives outside this file: onAskOllama
   * (useBonsaiAskOrchestration.ts) blurs whatever the page's own focus happens to be sitting on
   * before it even checks whether there is a question to send -- dismissing the on-screen keyboard
   * is bound to activeElement, not to whether this press did anything. Nothing downstream then
   * claims the ring, so it drops to nothing, and the next D-pad press has to place it again -- on a
   * fresh panel, that placing press lands on Decky's own back arrow above the plugin.
   *
   * Handled at the press itself rather than in the orchestration hook: hand the ring on to somewhere
   * sensible right after firing the ask, through Steam's own transfer. A send moves it to the
   * question box, since a person may want to type a follow-up right away. An empty-box press never
   * sends anything, so the ring simply goes back to this same button -- a plain focus() here is
   * safe because it is not crossing a container, it is the button reclaiming itself.
   */
  const steamKeyboardRef = useRef<SteamKeyboardHandle | null>(null);
  const handleAskPress = useCallback(() => {
    if (isAsking) return;
    const hadQuestion = unifiedInput.trim().length > 0;
    void onAskOllama();
    if (hadQuestion) {
      /* Steam's keyboard is closed by its own call. A blur of the box only asks Steam to close it a tenth of a
         second later, and the ring coming back to the box on the next line calls that off: the keyboard then stood
         over the answer until B (seen on the Deck, workshop:test-evidence/plan117-B1-ENTER.json). */
      steamKeyboardRef.current?.HideVirtualKeyboard?.();
      takeQuestionBoxAfterPress();
    } else {
      focusAskPrimary();
    }
  }, [isAsking, unifiedInput, onAskOllama, focusAskPrimary]);

  /*
   * Stop hands the ring to the question box, like a send does. Measured on the Deck
   * (workshop:test-evidence/plan72-A2-STOP-RING-try1..3.json): Stop and Voice input are the
   * same corner button, so React keeps the one element when the answer ends and the ring stayed on
   * it, now reading "Voice input" -- the very next A turned the microphone on, 3 tries of 3. The
   * box is where a person goes next after cutting an answer short (a new or reworded question).
   */
  const handleStopPress = useCallback(() => {
    onCancelAsk();
    takeQuestionBoxAfterPress();
  }, [onCancelAsk]);

  // Stamped in a layout effect so the time is set, and the ring placed, before any press can reach them.
  const wasAskingRef = useRef(isAsking);
  const askEndedAtRef = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (wasAskingRef.current && !isAsking) {
      askEndedAtRef.current = performance.now();
      if (ringIsUnowned()) takeNavFocus("unified-input");
    }
    wasAskingRef.current = isAsking;
  }, [isAsking]);

  const handleMicPress = useCallback(() => {
    const endedAt = askEndedAtRef.current;
    if (endedAt !== null && performance.now() - endedAt < STOP_TURNS_MIC_GRACE_MS) {
      takeQuestionBoxAfterPress();
      return;
    }
    onMicInput();
  }, [onMicInput]);

  return { handleAskPress, handleStopPress, handleMicPress, steamKeyboardRef };
}
