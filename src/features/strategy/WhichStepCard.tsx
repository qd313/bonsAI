/**
 * Title: The card "Which step goes wrong?"
 *
 * Purpose: The steps of the checklist that came with the answer, and "Something else", one button each.
 *
 * Used for: useDidItWork.tsx, at the end of the chat after "Still stuck" (ChatEndSlot.tsx).
 *
 * Solves: The person picks what goes wrong with one press. The steps are the saved ones, so no AI has to think them up.
 *
 * Does not: Send anything or guard against a second press (the caller does), or take the highlight: the caller hands it
 * to the place, which gives it to `entryNav`.
 *
 * Focus graph. One stop per button, top to bottom. `entryNav` is on the first and `lastNav` on the last, where Up from
 * below comes in:
 *
 *   [ step 1 ]
 *      | Down   ^ Up      ... every button to the next one, by transfer
 *   [ Something else ]    A picks, B on any of them is `onBack`
 *
 * Up on the first, Down on the last, Left and Right are not claimed here. They go to ChatEndSlot.tsx, which answers them.
 */
import { useRef } from "react";
import { Focusable } from "@decky/ui";

import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { useShownWholeRef } from "../../shared/dpad/useDockClearanceOnFocus";
import type { StuckStep } from "./didItWork";

type Props = {
  steps: StuckStep[];
  onPick: (step: StuckStep) => void;
  onBack: () => void;
  /** The nav node of the first button: where the highlight enters from above, and when the card comes. */
  entryNav: NavRefHolder;
  /** The last button's: where it enters from below. Not filled when the card has one button. */
  lastNav: NavRefHolder;
};

/*
 * In: the steps in order, what a press does, and the holders Steam fills with the first and the last button's node.
 * Out: the card.
 * What can go wrong: nothing of its own; a move that Steam refuses is declined, and Steam then moves by the list's order.
 */
export function WhichStepCard({ steps, onPick, onBack, entryNav, lastNav }: Props) {
  /* Shown whole above the dock, its start first when it is taller than the room. */
  const wholeRef = useShownWholeRef();
  const later = useRef<NavRefHolder[]>([]);
  const navOf = (i: number): NavRefHolder =>
    i === 0 ? entryNav : i === steps.length - 1 ? lastNav : (later.current[i] ??= { current: null });
  return (
    <div ref={wholeRef} className="bonsai-note-card bonsai-allow-card">
      <div className="bonsai-allow-card__title">Which step goes wrong?</div>
      <Focusable className="bonsai-which-step__list" flow-children="vertical">
        {steps.map((step, i) => (
          <Focusable
            key={step.id}
            className="bonsai-note-card__btn"
            onOKButton={() => onPick(step)}
            onClick={() => onPick(step)}
            /* On the stop that holds the highlight, and consumed: else Steam leaves the panel as well. */
            onCancelButton={(evt: unknown) => {
              (evt as { preventDefault?: () => void } | undefined)?.preventDefault?.();
              onBack();
            }}
            {...({
              navRef: navOf(i),
              onMoveUp: () => i > 0 && takeHolderFocus(navOf(i - 1)),
              onMoveDown: () => i < steps.length - 1 && takeHolderFocus(navOf(i + 1)),
            } as Record<string, unknown>)}
          >
            <span className="bonsai-which-step__words">{step.words}</span>
          </Focusable>
        ))}
      </Focusable>
    </div>
  );
}
