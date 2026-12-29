/**
 * Title: One line about a setting, with small buttons beside it
 *
 * Purpose: The framed line "Text size is now Large." with "Undo", and the same line with other words and no, one or two
 * buttons.
 *
 * Used for: useSettingLineCard.tsx, at the end of the chat, and UnderAnswerSlot.tsx, under an answer. Drawn after docs/demos/mockup-board-25 (`s1-said`) and
 * mockup-board-27 (`f27-line`).
 *
 * Does not: Know what a press does, change a setting, or answer Up and Down.
 *
 * Focus graph. With no button it is words only and no stop. Else one stop for each button, side by side:
 *
 *   [ first ] <- Left, Right -> [ second ]       `entryNav` is the first one's node
 *
 * Up, Down, Left on the first and Right on the last are not claimed here. They go to the container the line stands in,
 * which must answer them (ChatEndSlot.tsx and UnderAnswerSlot.tsx).
 *
 * The buttons draw the white ring themselves and Steam's frame is off on them. Steam places its frame once, when a
 * button takes the highlight, and a press here moves the button: the frame stayed where "Change it" had been.
 */
import { useRef, type ReactNode } from "react";
import { Focusable } from "@decky/ui";

import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { plainHop } from "../../shared/dpad/lostFocusHop";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { useComesUpAboveDock, type ComesUp } from "../answer/transcript/EndLine";
import { askSetting, askSettingValueWords, type AskSettingValue } from "./askSettingsList";

export type AskSettingLineProps = {
  children: ReactNode;
  buttons?: ReadonlyArray<{ label: string; onPress: () => void }>;
  /** The nav node of the first button: where the highlight enters. */
  entryNav?: NavRefHolder;
  /** The first button's own element, for a place that is found by it. */
  entryEl?: (el: HTMLElement | null) => void;
  /** What tells this line from the last one, and whether the page comes along to a new one. */
  coming?: unknown;
  comesUp?: ComesUp;
};

/** "<b>Text size</b> is now <b>Large</b>": the setting's name, the words between, and the value in the screen's words. */
export function settingAndValue(setting: string, between: string, value: AskSettingValue): ReactNode {
  return (
    <>
      <b>{askSetting(setting).name}</b> {between} <b>{askSettingValueWords(setting, value)}</b>
    </>
  );
}

export function AskSettingLine({ children, buttons = [], entryNav, entryEl, coming, comesUp }: AskSettingLineProps) {
  const lineRef = useComesUpAboveDock(coming, comesUp);
  const navs = useRef<NavRefHolder[]>([]);
  const els = useRef<(HTMLElement | null)[]>([]);
  const navOf = (i: number): NavRefHolder => (i === 0 && entryNav ? entryNav : (navs.current[i] ??= { current: null }));
  /* False at either end, and where Steam refuses: the press then goes on to the container. */
  const hopTo = (i: number) => {
    const el = els.current[i];
    return Boolean(buttons[i]) && (takeHolderFocus(navOf(i)) || (el ? plainHop(el, "setting-line") : false));
  };
  return (
    <div ref={lineRef} className="bonsai-note-card bonsai-allow-card bonsai-setting-line">
      <div className="bonsai-setting-line__words">{children}</div>
      {buttons.length > 0 ? (
        <div className="bonsai-note-card__buttons">
          {buttons.map(({ label, onPress }, i) => (
            <Focusable
              key={i}
              className="bonsai-note-card__btn"
              ref={(el: HTMLDivElement | null) => {
                els.current[i] = el;
                if (i === 0) entryEl?.(el);
              }}
              onOKButton={onPress}
              onClick={onPress}
              {...({
                navRef: navOf(i),
                onMoveLeft: () => hopTo(i - 1),
                onMoveRight: () => hopTo(i + 1),
                /* The button draws the white ring itself (userNotes.ts): Steam's frame stays where it was drawn. */
                noFocusRing: true,
              } as Record<string, unknown>)}
            >
              {label}
            </Focusable>
          ))}
        </div>
      ) : null}
    </div>
  );
}
