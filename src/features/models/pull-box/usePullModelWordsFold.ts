/**
 * Title: The AI models box's folded words, and what B does while they are open
 *
 * Purpose: Keeps whether the words behind "Pick a word or type a name" are open, and answers B for the box while they
 * are (board 11, tab 2, A): the first B folds the words and puts the ring on the button that opened them, from any stop
 * of the strip, the try-order row or the list; the next one is the dialog's own and closes the box.
 *
 * Used for: PullModelsModal.tsx, which puts `onB` on the group that holds the strip, the try-order row and the list.
 *
 * Solves: one B used to close the whole box, words and all, and the models already ticked were forgotten.
 *
 * Does not: answer B with the words folded (there must be no handler then: its mere presence keeps B from the dialog,
 * measured on the Deck 2026-08-28, see GlossaryTermChip.tsx), or B on Advanced, Done and Cancel, which are outside the
 * group. The open "Type a name" row answers B before this does and folds itself.
 *
 * Gotcha: one press is one step. A B held down or pressed twice fast must not fold the words and close the box in one
 * go, so after a fold the handler stays until SETTLE_MS have passed without a B, and swallows what comes. Every B counts,
 * not only one marked as a repeat: that mark is measured for the D-pad only, and a held B may carry none.
 */
import { useEffect, useRef, useState } from "react";

/** After B folds the words, how long another B does nothing. A person's next press on purpose comes later than this. */
const SETTLE_MS = 600;

type CancelEvent = { defaultPrevented?: boolean; preventDefault?: () => void; detail?: { is_repeat?: boolean } } | undefined;

/** In: how to put the ring on the button that opens the words. Out: the open state, and `onB`, undefined while B is the dialog's. */
export function usePullModelWordsFold(ringOnFoldButton: () => void) {
  const [open, setOpen] = useState(false);
  const [settling, setSettling] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const settle = () => {
    setSettling(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSettling(false), SETTLE_MS);
  };
  const onB = (e: CancelEvent): boolean => {
    // The open "Type a name" row has taken this press.
    if (e?.defaultPrevented) return true;
    e?.preventDefault?.();
    const held = e?.detail?.is_repeat === true;
    if (open && !held) {
      // The ring first, while the word it may be on is still drawn.
      ringOnFoldButton();
      setOpen(false);
      settle();
    } else if (!open) settle();
    return true;
  };
  return { open, setOpen, onB: open || settling ? onB : undefined };
}
