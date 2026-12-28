/**
 * Title: The small card that asks for a permission where it is needed
 *
 * Purpose: One question ("May bonsAI read this game's log and screenshots?"), one line on what it is good for, and two
 * buttons, Allow and Not now. Under them stands where to change it later.
 *
 * Used for: useLogQuestionCard.tsx (under a crash question in the chat), useMicAllowCard.tsx, useScreenshotAllowCard.tsx
 * and AllowSaveBox.tsx. useProtonFolderCard.tsx uses it with words of its own, to ask before a game's folder is named.
 *
 * Solves: Sending the person to another tab to flip a switch, and back to ask again.
 *
 * Does not: Save anything, or decide when to show (the caller does both). Does not guard against a second press: the
 * caller's presses must do nothing the second time, and it keeps the card up half a second after the first so the
 * second lands here (pressedCard.ts). Does not take the highlight: the caller hands it to `entryNav`.
 *
 * Allow is deaf for half a second after the highlight reaches Not now (useConfirmGap.ts), by A, tap or click, and does
 * nothing at all then: the second tap of a finger that brought the card up, or an A while Steam still has the highlight
 * on Allow, allows nothing. If Steam never says the highlight arrived, the half second starts once the last try to hand
 * it over is past. Not now is never held back.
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
import { useShownWholeRef } from "../../shared/dpad/useDockClearanceOnFocus";
import { useConfirmGap } from "../../shared/useConfirmGap";

/** How often the callers try to hand the highlight to Not now, and how far apart (pressedAllow.ts). */
export const LAND_TRIES = 12;
export const LAND_EVERY_MS = 60;

export type AllowCardProps = {
  title: string;
  /** What the permission is good for, in one line. */
  text: string;
  /** A line over the title, for a title that is only a name. */
  lead?: string;
  /** The two buttons' words. Left out: Allow and Not now. */
  allowLabel?: string;
  notNowLabel?: string;
  /** The small line under the buttons. Null: none. */
  foot?: string | null;
  /** A class of the caller's own, beside the card's. */
  className?: string;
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
export function AllowCard({
  title,
  text,
  lead,
  allowLabel = "Allow",
  notNowLabel = "Not now",
  foot = "You can change this any time under Permissions.",
  className,
  onAllow,
  onNotNow,
  onBack,
  entryNav,
}: AllowCardProps) {
  /* Shown whole above the dock, not only the button holding the ring. */
  const wholeRef = useShownWholeRef();
  const allowNav = useRef<NavRefHolder["current"]>(null);
  const allowEl = useRef<HTMLDivElement | null>(null);
  const notNowEl = useRef<HTMLDivElement | null>(null);
  const gap = useConfirmGap(LAND_TRIES * LAND_EVERY_MS);
  const press = () => gap.begin();
  const hop = (nav: NavRefHolder, el: HTMLElement | null) => takeHolderFocus(nav) || (el ? plainHop(el, "allow-card") : false);
  /* On the stop that holds the highlight, and consumed: else Steam leaves the panel as well (ContextChipLadder.tsx). */
  const back = onBack && {
    onCancelButton: (evt: unknown) => {
      (evt as { preventDefault?: () => void } | undefined)?.preventDefault?.();
      onBack();
    },
  };
  return (
    <div ref={wholeRef} className={`bonsai-note-card bonsai-allow-card${className ? ` ${className}` : ""}`}>
      {lead ? <div className="bonsai-allow-card__text">{lead}</div> : null}
      <div className="bonsai-allow-card__title">{title}</div>
      <div className="bonsai-allow-card__text">{text}</div>
      <div className="bonsai-note-card__buttons">
        <Focusable
          className="bonsai-note-card__btn"
          ref={allowEl}
          onOKButton={(evt: unknown) => gap.allows("ok", evt) && onAllow()}
          onClick={() => gap.allows("click") && onAllow()}
          {...({
            ...back,
            navRef: allowNav,
            onMoveRight: () => hop(entryNav, notNowEl.current),
            onPointerDown: press,
            onMouseDown: press,
            onTouchStart: press,
          } as Record<string, unknown>)}
        >
          {allowLabel}
        </Focusable>
        <Focusable
          className="bonsai-note-card__btn"
          ref={notNowEl}
          onOKButton={onNotNow}
          onClick={onNotNow}
          {...({
            ...back,
            navRef: entryNav,
            onGamepadFocus: gap.start,
            onMoveLeft: () => hop(allowNav, allowEl.current),
          } as Record<string, unknown>)}
        >
          {notNowLabel}
        </Focusable>
      </div>
      {foot ? <div className="bonsai-allow-card__foot">{foot}</div> : null}
    </div>
  );
}
