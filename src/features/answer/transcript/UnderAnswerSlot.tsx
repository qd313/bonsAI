/**
 * Title: The place for one row of buttons right under an answer
 *
 * Purpose: Holds at most one row of small buttons between an answer and "Was this helpful?", for whatever a finished
 * answer has to offer next. With nothing to offer it draws nothing, takes no room and is no stop. A row may have words
 * beside its buttons: it is then the framed line about a setting (AskSettingLine.tsx).
 *
 * Used for: buildReplyActionsElement.tsx draws it first in the reply row, live or saved. MainTabChatTranscript.tsx asks
 * its `underAnswerRows` for the open question's rows.
 *
 * Solves: Several features want the same place. They hand in rows, the first one with a button is drawn, and the D-pad
 * wiring is here once.
 *
 * Does not: Decide what is offered, or when. Does not grey a button while a question is asked: hand in no row then.
 *
 * Focus graph. One stop per button, each with its own Steam nav node, because a transfer onto the row would land on the
 * button used last. The first one is the reply stop "under-answer", the way in from above and below:
 *
 *   the answer's last section, else the last choice button, else the checklist's last step (also Down from Copy)
 *      | Down                       ^ Up
 *   [ first ] <- Left, Right -> [ second ]       Right holds at the end; Left holds twice, the third goes to Steam's
 *      | Down                       ^ Up         menu (leftEdge.ts)
 *   Helpful, else "What went wrong?", else the note card or "Suggest as a tip", else Show details, else what is under it
 *
 * A is the button's own press and B is left to Steam. The buttons are keyed by place, so a button whose words change
 * keeps the highlight. When the whole row goes away under the highlight, the highlight goes down. A line with words says
 * itself where the highlight goes then (`rowRef`), with no button it is no stop, and when it comes above the control that
 * holds the highlight, that control stays where it was on the screen.
 */
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Focusable } from "@decky/ui";

import { keepRingInPlace } from "../../../shared/dpad/arrivesInPeace";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import { plainHop } from "../../../shared/dpad/lostFocusHop";
import { registerReplyStop, replyStopNavRef } from "../../../shared/dpad/replyStopRegistry";
import { useHandRingOnGone } from "../../../shared/dpad/useHandRingOnGone";
import type { ComesUp } from "./EndLine";
import { AskSettingLine } from "../../settings/AskSettingLine";
import { BonsaiChatSecondaryButton } from "../reply-actions/BonsaiChatSecondaryButton";

export type UnderAnswerRow = {
  /** In drawn order, left to right. A row with none is passed over. */
  buttons: ReadonlyArray<{ label: string; onPress: () => void }>;
  /** Words before the buttons; the buttons may then be none. */
  line?: { words: ReactNode; coming: unknown; comesUp: ComesUp; rowRef: (el: HTMLElement | null) => void };
};

/** What the features hand in, the most important first. */
export type UnderAnswerRows = ReadonlyArray<UnderAnswerRow | null | undefined>;

/** The one row that is drawn: the first with a button or words, or null. */
export function pickUnderAnswerRow(rows: UnderAnswerRows | undefined): UnderAnswerRow | null {
  return rows?.find((row) => row && (row.line || row.buttons.length > 0)) ?? null;
}

type NavHolder = ReturnType<typeof replyStopNavRef>;

/*
 * In: the row to draw (or null) and the reply row's own two ways out.
 * Out: the row, or nothing. Keep it mounted with null, or a row that goes away cannot hand the highlight on.
 * What can go wrong: a button that goes away under the highlight while the row stays is not caught here.
 */
export function UnderAnswerSlot({ row, up, down }: { row: UnderAnswerRow | null; up: () => boolean; down: () => boolean }) {
  const els = useRef<(HTMLElement | null)[]>([]);
  const laterNavs = useRef<NavHolder[]>([]);
  const rowRef = useHandRingOnGone(() => void down());
  const lineEl = useRef<HTMLDivElement | null>(null);
  const hasLine = Boolean(row?.line);
  /* Before it is painted. */
  useLayoutEffect(() => {
    if (hasLine && lineEl.current) keepRingInPlace(lineEl.current);
  }, [hasLine]);
  if (!row) return null;
  if (row.line) {
    const { words, coming, comesUp, rowRef: lineRef } = row.line;
    const line = (
      <AskSettingLine
        buttons={row.buttons}
        entryNav={replyStopNavRef("under-answer")}
        entryEl={(el) => registerReplyStop("under-answer", el)}
        coming={coming}
        comesUp={comesUp}
      >
        {words}
      </AskSettingLine>
    );
    return (
      <div ref={lineEl} className="bonsai-chat-under-answer-line">
        {row.buttons.length === 0 ? (
          line
        ) : (
          <Focusable
            className="bonsai-chat-under-answer"
            ref={lineRef}
            {...({ onMoveUp: up, onMoveDown: down, onMoveLeft: (evt: unknown) => leftAtEdge("under-answer", evt), onMoveRight: () => true } as Record<string, unknown>)}
          >
            {line}
          </Focusable>
        )}
      </div>
    );
  }
  const navOf = (i: number): NavHolder => (i === 0 ? replyStopNavRef("under-answer") : (laterNavs.current[i] ??= { current: null }));
  const stepTo = (i: number) => {
    try {
      const node = navOf(i).current;
      if (node?.TakeFocus && node.TakeFocus(true) !== false) return true;
    } catch {
      /* the plain hop below */
    }
    const el = els.current[i];
    return el ? plainHop(el, "under-answer") : true;
  };
  return (
    <Focusable
      className="bonsai-chat-reply-actions-row bonsai-chat-under-answer"
      flow-children="horizontal"
      ref={rowRef}
      {...({ onMoveUp: up, onMoveDown: down } as Record<string, unknown>)}
    >
      {row.buttons.map((button, i) => (
        <Focusable
          key={i}
          {...({
            navRef: navOf(i),
            onMoveLeft: (evt: unknown) => (i > 0 ? stepTo(i - 1) : leftAtEdge("under-answer", evt)),
            onMoveRight: () => (i < row.buttons.length - 1 ? stepTo(i + 1) : true),
          } as Record<string, unknown>)}
        >
          <BonsaiChatSecondaryButton
            onClick={button.onPress}
            replyStop={i === 0 ? "under-answer" : undefined}
            elRef={(el) => {
              els.current[i] = el;
            }}
          >
            {button.label}
          </BonsaiChatSecondaryButton>
        </Focusable>
      ))}
    </Focusable>
  );
}
