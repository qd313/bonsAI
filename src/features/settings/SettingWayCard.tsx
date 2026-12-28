/**
 * Title: The card that shows the way to one of bonsAI's settings
 *
 * Purpose: "Answer language is on the Settings tab, under About." with "Take me there" and the quiet "Ask the AI
 * instead". For words that ask to see more spoilers: "You show spoilers yourself, on the Settings tab." with "Leave it"
 * as well.
 *
 * Used for: useSettingWayCard.tsx, at the end of the chat. Drawn in docs/demos/mockup-board-25 (`s1Where`, `s1Show`).
 *
 * Does not: Change a setting, know what a press does, or take the highlight: the caller hands it to `entryNav`.
 *
 * Focus graph. `entryNav` is on "Leave it" where it stands, because the place the other one leads to is the very switch
 * that opens every cover; else on "Take me there". From below the way in is "Ask the AI instead".
 *
 *   [ Take me there ] <- Left, Right -> [ Leave it ]       A presses, B on any of them is `onBack`
 *        | Down          ^ Up (to "Take me there")
 *   [ Ask the AI instead ]
 *
 * Every other press is not claimed here. It goes to the container the card stands in (ChatEndSlot.tsx).
 */
import { useRef } from "react";
import { Focusable } from "@decky/ui";

import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { plainHop } from "../../shared/dpad/lostFocusHop";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { useShownWholeRef } from "../../shared/dpad/useDockClearanceOnFocus";

type Stop = "go" | "leave" | "ai";

export type SettingWayCardProps = {
  title: string;
  onGo: () => void;
  /** Left out: no "Leave it". */
  onLeave?: () => void;
  onAskAi: () => void;
  onBack: () => void;
  entryNav: NavRefHolder;
  entryNavFromBelow: NavRefHolder;
};

export function SettingWayCard({ title, onGo, onLeave, onAskAi, onBack, entryNav, entryNavFromBelow }: SettingWayCardProps) {
  const wholeRef = useShownWholeRef();
  const otherNav = useRef<NavRefHolder["current"]>(null);
  const els = useRef<Partial<Record<Stop, HTMLElement | null>>>({});
  const navs: Record<Stop, NavRefHolder> = {
    go: onLeave ? otherNav : entryNav,
    leave: onLeave ? entryNav : otherNav,
    ai: entryNavFromBelow,
  };
  const hopTo = (to: Stop) => () => {
    const el = els.current[to];
    return takeHolderFocus(navs[to]) || (el ? plainHop(el, "setting-way-card") : false);
  };
  const stop = (name: Stop, className: string, label: string, onPress: () => void, moves: Record<string, () => boolean>) => (
    <Focusable
      className={className}
      ref={(el: HTMLDivElement | null) => {
        els.current[name] = el;
      }}
      onOKButton={onPress}
      onClick={onPress}
      {...({
        navRef: navs[name],
        /* On the stop that holds the highlight, and consumed: else Steam leaves the panel as well. */
        onCancelButton: (evt: unknown) => {
          (evt as { preventDefault?: () => void } | undefined)?.preventDefault?.();
          onBack();
        },
        ...moves,
      } as Record<string, unknown>)}
    >
      {label}
    </Focusable>
  );
  return (
    <div ref={wholeRef} className="bonsai-note-card bonsai-allow-card">
      <div className="bonsai-allow-card__title">{title}</div>
      <div className="bonsai-note-card__buttons">
        {stop("go", "bonsai-note-card__btn", "Take me there", onGo, {
          onMoveDown: hopTo("ai"),
          ...(onLeave ? { onMoveRight: hopTo("leave") } : {}),
        })}
        {onLeave ? stop("leave", "bonsai-note-card__btn", "Leave it", onLeave, { onMoveDown: hopTo("ai"), onMoveLeft: hopTo("go") }) : null}
      </div>
      {stop("ai", "bonsai-note-card__for bonsai-setting-way__ai", "Ask the AI instead", onAskAi, { onMoveUp: hopTo("go") })}
    </div>
  );
}
