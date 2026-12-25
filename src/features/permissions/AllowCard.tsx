/**
 * Title: The small card that asks for a permission where it is needed
 *
 * Purpose: One question ("May bonsAI read this game's log and screenshots?"), one line on what it is good for, and two
 * buttons, Allow and Not now. Under them stands where to change it later.
 *
 * Used for: useLogQuestionCard.tsx, under a crash question in the chat.
 *
 * Solves: Sending the person to another tab to flip a switch, and back to ask again.
 *
 * Does not: Save anything, or decide when to show (the caller does both). Does not guard against a second press: the
 * caller's presses must do nothing the second time. Does not take the highlight: the caller hands it to `entryNav`.
 *
 * Focus graph. Two stops side by side, and `entryNav` is on Not now, so an A pressed by habit allows nothing:
 *
 *   [ Allow ] <- Left, Right -> [ Not now ]       A presses, B on either is `onBack`
 *
 * Up, Down, Left on Allow and Right on Not now are not claimed here. They go to the container the card stands in, which
 * must answer them (in the chat that is ChatEndSlot.tsx).
 */
import { useRef } from "react";
import { Focusable } from "@decky/ui";

import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { plainHop } from "../../shared/dpad/lostFocusHop";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";

export type AllowCardProps = {
  title: string;
  /** What the permission is good for, in one line. */
  text: string;
  onAllow: () => void;
  onNotNow: () => void;
  /** B. Left out: B stays Steam's own. */
  onBack?: () => void;
  /** The nav node of Not now: where the highlight enters. */
  entryNav: NavRefHolder;
};

/*
 * In: the words, the presses, and the holder Steam fills with the node of Not now.
 * Out: the card.
 * What can go wrong: nothing of its own; a move between the buttons that Steam refuses is declined, not swallowed.
 */
export function AllowCard({ title, text, onAllow, onNotNow, onBack, entryNav }: AllowCardProps) {
  const allowNav = useRef<NavRefHolder["current"]>(null);
  const allowEl = useRef<HTMLDivElement | null>(null);
  const notNowEl = useRef<HTMLDivElement | null>(null);
  const hop = (nav: NavRefHolder, el: HTMLElement | null) => takeHolderFocus(nav) || (el ? plainHop(el, "allow-card") : false);
  /* On the stop that holds the highlight, and consumed: else Steam leaves the panel as well (ContextChipLadder.tsx). */
  const back = onBack && {
    onCancelButton: (evt: unknown) => {
      (evt as { preventDefault?: () => void } | undefined)?.preventDefault?.();
      onBack();
    },
  };
  return (
    <div className="bonsai-note-card bonsai-allow-card">
      <div className="bonsai-allow-card__title">{title}</div>
      <div className="bonsai-allow-card__text">{text}</div>
      <div className="bonsai-note-card__buttons">
        <Focusable
          className="bonsai-note-card__btn"
          ref={allowEl}
          onOKButton={onAllow}
          onClick={onAllow}
          {...({ ...back, navRef: allowNav, onMoveRight: () => hop(entryNav, notNowEl.current) } as Record<string, unknown>)}
        >
          Allow
        </Focusable>
        <Focusable
          className="bonsai-note-card__btn"
          ref={notNowEl}
          onOKButton={onNotNow}
          onClick={onNotNow}
          {...({ ...back, navRef: entryNav, onMoveLeft: () => hop(allowNav, allowEl.current) } as Record<string, unknown>)}
        >
          Not now
        </Focusable>
      </div>
      <div className="bonsai-allow-card__foot">You can change this any time under Permissions.</div>
    </div>
  );
}
