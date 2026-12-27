/**
 * Title: Turn header element builder
 * Purpose: Build the question bubble for a turn — its text, the Retry icon in its corner, the picture sign on a
 *   question sent with a screenshot, and an older question's small game or day tag in the "N earlier" list.
 * Used for: MainTabChatTranscript history and live turn slot rendering.
 * Solves: Consistent header focus behavior and expand/collapse activation on Deck.
 * Does not: Render answer body — see buildAnswerBubbleElement. Does not decide what Retry re-asks
 *   — the caller supplies the handler.
 * Retry is a Left-only stop: Up and Down never land on it. Left from the question text is
 *   the one way onto it, and Right is the way back. Something above that wants to enter this row
 *   goes to the question text through `takeOpenQuestionText`, never by letting Steam pick the row's
 *   first control. Up from the text is claimed too (`onMoveUpOut`): left to Steam it picks Retry, the
 *   nearest stop in the row. After A on Retry the highlight is on the question box, as after an Ask from the box.
 */
import React from "react";
import { Focusable } from "@decky/ui";
import { BonsaiChatSecondaryButton } from "../reply-actions/BonsaiChatSecondaryButton";
import { RefreshArrowIcon } from "../../../shared/icons/icons";
import {
  isDeckDirectionLeftEvent,
  isDeckDirectionRightEvent,
  isDownDeckButtonEvent,
  isUpDeckButtonEvent,
} from "../../../shared/dpad/focusNavigation";
import { focusRegisteredReplyStop, getReplyStop } from "../../../shared/dpad/replyStopRegistry";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import { noteLostFocusHop, panelLacksFocus } from "../../../shared/dpad/lostFocusHop";
import {
  focusDeckOwner,
  focusIntoAnswerFromAbove,
  focusReplyNotesLine,
  focusReplyShowReasoning,
  focusSummaryRowAboveAnswer,
  queryTurnSlot,
  turnDrawsAnAnswer,
} from "../../../shared/dpad/liveTurnFocusGraph";
import { takeQuestionBoxAfterPress } from "../../ask/bar/questionBoxFastPress";
import { buildPictureBadge } from "./pictureBadge";
import { fitOpenQuestionBubble } from "./questionBubbleFit";
import { focusOpenQuestionText, questionTextNav, registerQuestionText, takeOpenQuestionText } from "./questionTextStop";
import { clearQuestionCut, markQuestionCut } from "./questionCutCue";
import { noteQuestionPressed, questionIsPlacing } from "./openedQuestion";
import type { NavRefHolder } from "../../../shared/dpad/navFocusRegistry";

/** Steam's node round Retry, the way onto it while the page's focus is gone. Only the newest turn draws Retry. */
const retryNav: NavRefHolder = { current: null };

export type BuildTurnHeaderElementArgs = {
  turnId: string;
  title: string;
  expanded: boolean;
  /**
   * A small tag at the end of the bubble, after the question: an older question's game when its open
   * day shows every game, or its day in the "N earlier" list grouped by game. Left out, the bubble has no tag.
   */
  tag?: string;
  /** How many screenshots went with the question. From one up the bubble carries the picture sign; never a stop. */
  pictures?: number;
  variant?: "history" | "live";
  isStreaming?: boolean;
  onActivate: () => void;
  /**
   * When set, the bubble gains a faded circular-arrow Retry icon on its left.
   *
   * Only the newest turn supplies it — Retry re-asks the question, and an older turn's is not what
   * would be sent. A turn without it renders as one Focusable, one stop.
   */
  onRetry?: () => void;
  /** Greys the Retry icon out and disconnects it while an answer is on its way. */
  retryDisabled?: boolean;
  /**
   * Attached to the question title span so the caller can measure whether the wrapped text
   * really overflows the five-line cap, so a short question does not fade at its right edge as
   * if there were more to read. Only meaningful while `expanded` — the caller only passes
   * one while the turn is open, since the collapsed single-line ellipsis never fades.
   */
  titleRef?: (el: HTMLSpanElement | null) => void;
  /**
   * True once the caller has measured that the title's content is taller than the box it is
   * capped to. Adds the modifier class the stylesheet keys the bottom fade off of — without it
   * the fade would draw on every open question, short ones included, because CSS alone cannot
   * tell whether text was cut.
   */
  titleOverflowing?: boolean;
  /**
   * Attached to the OUTER header element — the one that keeps the same key (`turn-header-
   * ${turnId}`) and stays mounted whether or not Retry is offered. Pressing A on an open
   * question closes it, and the highlight must not drop: while expanded and Retry showing,
   * activation sits on the INNER `.bonsai-chat-turn-row-body` stop; collapsing removes Retry,
   * which changes the header from two child stops to one and unmounts whichever one held the
   * ring. The outer element never goes away, so the caller can refocus it once that happens.
   */
  headerRef?: (el: HTMLElement | null) => void;
  /**
   * Up must not skip the answer sections and the chat slot row: with the archive expanded, Up
   * from the FIRST archived header ran all the way to the tab bar and Decky's back button
   * without the chat slot row ever taking the ring, though two Downs reach it normally
   * (measured on the Deck, 18 presses). Only the caller knows which header is
   * first, so this is opt-in: most headers get none and keep Steam's own default of moving to
   * the sibling above. When set, it is tried on a real Up move; a header lower in the list never
   * receives one, so it keeps landing on the header above it, Steam's default.
   */
  onMoveUp?: () => boolean;
  /**
   * Steam's nav node for the OUTER header, and the question-text stop inside it. Only the finish
   * restore uses them (useLiveTurnHeaderRingRestore): when the live turn is archived, the ring that
   * sat on its Retry or text is handed to the same stop of the archived header, through this nav
   * node first, since the old header and everything in it are gone.
   */
  headerNavRef?: { current: unknown };
  bodyRef?: (el: HTMLElement | null) => void;
  /**
   * What Down does on a CLOSED question, before Steam's own move. A closed question has no
   * answer under it, so Down would be Steam's: it walks into the next turn's row and, when that
   * row carries Retry, stops on Retry before the question. The caller hands this only for a turn
   * whose next turn may carry Retry; it returns whether the ring was placed (see
   * `takeOpenQuestionText`). Ignored on an open question, where Down goes into the answer, unless
   * `nothingUnderIt`.
   */
  onMoveDownPast?: () => boolean;
  /**
   * An open question with no stop under it: it was stopped before any words came, so only the line
   * "Stopped." is drawn. Down then goes past the turn by `onMoveDownPast`, never by Steam's own guess.
   */
  nothingUnderIt?: boolean;
  /**
   * Where Up goes from the open question's text: whatever is above the question's row --
   * the previous turn's header, the "N earlier" pill or the tab bar -- never Retry. Left
   * unclaimed, Steam's own Up picks Retry, the nearest stop in the row (measured on the Deck,
   * twice: workshop:test-evidence/plan79-P79-M8-EARLIER-RETRY-AFTER.json). The caller owns the target, since it is a
   * different container and only the transcript knows what sits above; it returns whether the ring
   * was placed. Only used on a question with Retry.
   */
  onMoveUpOut?: () => boolean;
};

/* A plain name for the question row. Never the question's words: a long question gave the rig no
   readable name at all, and a label made of the words could spoil. */
const QUESTION_ROW_LABEL = "Your question";

/* The text's own stop lives in questionTextStop.ts; the header's callers keep reaching it through here. */
export { focusOpenQuestionText, takeOpenQuestionText };

/**
 * Up past the place an answer bubble would be, on a turn whose answer is a checklist alone:
 * the nearest stop drawn above it, bottom up -- the summed-up row, the Show reasoning line, the "Read N of your notes"
 * line, then the question's own text, never Retry. The mirror of `focusIntoAnswerBody`'s way down. False on a turn
 * that draws an answer: there the answer's own last section is the stop above.
 */
export function focusAboveMissingAnswer(turnId: string): boolean {
  const slot = queryTurnSlot(turnId);
  if (!slot || turnDrawsAnAnswer(slot)) return false;
  return (
    focusSummaryRowAboveAnswer(turnId) ||
    focusReplyShowReasoning(slot) ||
    focusReplyNotesLine(slot) ||
    focusOpenQuestionText(turnId) ||
    // focus-patterns-allow: a question with no Retry registers no text stop, so its own row, inside this turn's slot.
    focusDeckOwner(slot.querySelector<HTMLElement>(".bonsai-chat-turn-row-header"))
  );
}

/* Steam places its own frame once, on a layer above the panel, and A then moves the row (the question above
   folds): the frame stayed where the row had been. Each stop draws its own (questionBubble.ts). */
const OWN_FRAME: Record<string, unknown> = { noFocusRing: true };

/** Plain function — header Focusable is a child of the turn-slot Focusable group. */
export function buildTurnHeaderElement(args: BuildTurnHeaderElementArgs): React.ReactElement {
  const {
    turnId,
    title,
    expanded,
    tag,
    pictures = 0,
    variant = "history",
    isStreaming = false,
    onActivate,
    onRetry,
    retryDisabled = false,
    titleRef,
    titleOverflowing = false,
    headerRef,
    onMoveUp,
    headerNavRef,
    bodyRef,
    onMoveDownPast,
    nothingUnderIt = false,
    onMoveUpOut,
  } = args;

  const headerClass = [
    "bonsai-chat-turn-row-header",
    variant === "live" ? "bonsai-chat-turn-row-header--live" : "bonsai-chat-turn-row-header--history",
    expanded ? "bonsai-chat-turn-row-header--expanded" : "bonsai-chat-turn-row-header--collapsed",
    isStreaming ? "bonsai-chat-turn-row-header--streaming" : "",
    tag ? "bonsai-chat-turn-row-header--tagged" : "",
    pictures ? "bonsai-chat-turn-row-header--pictured" : "",
  ]
    .filter(Boolean)
    .join(" ");

  /*
   * The open bubble shrinks to its longest line. Measured again only when the
   * text, Retry or the open state changes (the key), or the column's width does.
   */
  const fitKey = `${onRetry ? "retry" : "plain"}|${tag ?? ""}|${title}`;
  const outerRef = (el: HTMLElement | null) => {
    headerRef?.(el);
    fitOpenQuestionBubble(el, expanded, fitKey);
  };

  /* Same per-render holder pattern the reply row uses — this is a plain function, no hooks. */
  const bodyEl: { current: HTMLElement | null } = { current: null };

  /*
   * Down goes to the notes line first, then the Show reasoning line, and into the answer only when
   * there is neither: onto the summed-up row drawn right above the answer when it has one, else
   * its first section.
   *
   * On a turn where the model thought before it answered, that line sits between this question and
   * its answer, so it is the next thing down the screen. `focusRegisteredReplyStop` reports false
   * when no such line is mounted, which is every ordinary turn — so Down there goes straight into
   * the answer. The line's own Down then makes this same call into the answer. Written as a graph
   * in the transcript's own header (docs/focus-graph.md).
   */
  const focusAnswer = () => {
    if (!expanded || nothingUnderIt) return false;
    /* "Read N of your notes" sits right under the question, above the Show reasoning line. */
    if (focusReplyNotesLine(null)) return true;
    const lost = panelLacksFocus();
    if (focusReplyShowReasoning(null)) {
      /* This hop was dead on the Deck while the page lacked focus. The line has its own nav node, so it is
         Steam's transfer; the hop is logged while the page lacks focus. */
      if (lost) noteLostFocusHop("question-to-reasoning", "transfer", getReplyStop("show-reasoning"));
      return true;
    }
    /* The summed-up row sits right above the answer, so it comes before the first section. */
    return focusIntoAnswerFromAbove(turnId);
  };

  /*
   * `onMoveDown` is the handler Steam actually invokes for a D-pad press on device. Measured
   * on the Deck: with the ring on this header, a real DOWN press dispatched no DOM keyboard event
   * and never entered the bubble through `onButtonDown`-only wiring — the ring
   * skipped straight past the answer to the utility row. `onMoveDown`'s return value is honored
   * (true suppresses Steam's own move; ContextChipLadder's on-device runs prove both halves).
   * The `onButtonDown` twin stays for the string-shaped presses tests and desktop keyboards
   * deliver, with the string-only predicate so one press can never fire both — the pairing rule
   * documented in focusNavigation.ts.
   */
  /* A closed question has no answer to enter: it may hand the ring past itself instead. */
  const moveDown = () => focusAnswer() || ((!expanded || nothingUnderIt) && onMoveDownPast ? onMoveDownPast() : false);
  const headerNavHandlers: Record<string, unknown> = {
    onMoveDown: () => moveDown(),
    onButtonDown: (button: unknown) => {
      if (isDownDeckButtonEvent(button)) return moveDown();
      if (onMoveUp && isUpDeckButtonEvent(button)) return onMoveUp();
      return false;
    },
  };
  /*
   * Only handed to the first archived header (MainTabChatTranscript.tsx) — every other header
   * gets none here and keeps Steam's own default Up, onto the sibling header above it.
   */
  if (onMoveUp) headerNavHandlers.onMoveUp = () => onMoveUp();
  /* `navRef` is a real Steam Focusable prop that Decky's types omit, so it rides the same cast. */
  if (headerNavRef) headerNavHandlers.navRef = headerNavRef;

  const titleClassName = [
    "bonsai-chat-turn-row-title",
    titleOverflowing ? "bonsai-chat-turn-row-title--overflowing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  /*
   * A CLOSED question that is cut short fades at its right edge while the ring is on it, in
   * place of its three dots. The title is measured when the ring lands (questionCutCue.ts) and marked with a
   * data attribute the stylesheet reads together with Steam's own `gpfocus`; the mark is only a measurement,
   * so a finger that focuses the bubble sees nothing. Both Steam's gamepad call and the DOM focus are wired,
   * the pair the Answer language row uses (AboutRevealRow.tsx). An open question keeps its bottom fade.
   */
  const titleHolder: { current: HTMLElement | null } = { current: null };
  const cutCueHandlers: Record<string, unknown> = expanded
    ? {}
    : {
        onGamepadFocus: () => markQuestionCut(titleHolder.current),
        onGamepadBlur: () => clearQuestionCut(titleHolder.current),
        onFocus: () => markQuestionCut(titleHolder.current),
        onBlur: () => clearQuestionCut(titleHolder.current),
      };

  const titleText = (
    <span
      className={titleClassName}
      data-bonsai-turn-id={turnId}
      ref={
        expanded
          ? titleRef
          : (el: HTMLSpanElement | null) => {
              titleHolder.current = el;
              titleRef?.(el);
            }
      }
    >
      {title || "…"}
    </span>
  );
  const titleSpan = tag ? (
    <>
      {titleText}
      <span className="bonsai-chat-turn-row-tag">{tag}</span>
    </>
  ) : (
    titleText
  );

  /*
   * No Retry to offer — every turn but the newest: one Focusable, one D-pad stop, activation on
   * the bubble itself.
   */
  if (!onRetry) {
    /* Opening may give the row Retry, and the row is no stop then: openedQuestion.ts moves the highlight to the words. */
    const press = () => {
      if (!expanded) noteQuestionPressed(turnId);
      onActivate();
    };
    return (
      <Focusable
        key={`turn-header-${turnId}`}
        className={headerClass}
        ref={outerRef}
        onActivate={press}
        aria-expanded={expanded}
        aria-label={QUESTION_ROW_LABEL}
        data-bonsai-turn-id={turnId}
        {...headerNavHandlers}
        {...cutCueHandlers}
        {...OWN_FRAME}
      >
        {/* A second child only when there is a sign to draw: every other question is built as before. */}
        {pictures ? (
          <>
            {titleSpan}
            {buildPictureBadge(pictures)}
          </>
        ) : (
          titleSpan
        )}
      </Focusable>
    );
  }

  /*
   * With Retry, the bubble becomes a row of two stops: the icon, then the question text.
   *
   * The icon is positioned against the bubble's bottom-left corner rather than taking a column of
   * its own. As a flex child it reserved 26px down the whole height of the bubble, which on a
   * four-line question is a tall empty strip. Positioning
   * is against the bubble, not the column, so no measurement is involved.
   *
   * Activation moves onto the text child so a press on the icon cannot also open or close the
   * question. Down into the answer stays on the outer row: a Decky Button does not forward
   * onMove*, the measured reason recorded in buildReplyActionsElement.tsx.
   */
  /* By name, not a plain focus(): with the page's focus gone that left Steam's ring on Retry (focusStopHonestly). */
  const rightIntoQuestion = () => focusOpenQuestionText(turnId);
  /* With the page's focus gone a plain focus() onto Retry moves nothing but claims the press, so Steam's own
     transfer goes first then, and a refused one leaves the press to Steam. */
  const leftIntoRetry = () => {
    if (panelLacksFocus()) {
      const node = retryNav.current;
      if (!node?.TakeFocus || node.TakeFocus(true) === false) return false;
      noteLostFocusHop("question-to-retry", "transfer", getReplyStop("retry"));
    }
    return focusRegisteredReplyStop("retry");
  };

  /* The send drops the page's focus and greys Retry, so nothing held the highlight afterwards. It goes to the question
     box, as after an Ask from the box (useAskBarPressHandlers): another container, so only Steam's transfer. A fast
     second A does nothing there. */
  const retryPress = () => {
    onRetry();
    takeQuestionBoxAfterPress();
  };

  return (
    <Focusable
      key={`turn-header-${turnId}`}
      className={`${headerClass} bonsai-chat-turn-row-header--with-retry`}
      flow-children="horizontal"
      ref={outerRef}
      data-bonsai-turn-id={turnId}
      {...headerNavHandlers}
    >
      <Focusable
        className="bonsai-turn-retry-corner-slot"
        {...({
          navRef: retryNav,
          onMoveRight: () => rightIntoQuestion(),
          onButtonDown: (button: unknown) =>
            isDeckDirectionRightEvent(button) ? rightIntoQuestion() : false,
        } as Record<string, unknown>)}
      >
        <BonsaiChatSecondaryButton
          className="bonsai-turn-retry-corner"
          disabled={retryDisabled}
          onClick={retryPress}
          aria-label="Retry same prompt"
          replyStop="retry"
        >
          <RefreshArrowIcon size={14} />
        </BonsaiChatSecondaryButton>
      </Focusable>
      <Focusable
        className="bonsai-chat-turn-row-body"
        ref={(el: HTMLElement | null) => {
          const prev = bodyEl.current;
          bodyEl.current = el;
          registerQuestionText(turnId, el, prev);
          bodyRef?.(el);
        }}
        onActivate={onActivate}
        onOKButton={onActivate}
        aria-expanded={expanded}
        aria-label={QUESTION_ROW_LABEL}
        data-bonsai-turn-id={turnId}
        {...({
          ...OWN_FRAME,
          navRef: questionTextNav(turnId),
          fnScrollIntoViewHandler: () => questionIsPlacing(turnId), // Steam scrolls to it as ever, but for the opening
          /*
           * Left is the one way onto Retry: Up and Down never land on it. An unclaimed Up is Steam's,
           * and Steam picks Retry, the nearest stop in this row (measured on the Deck), so the text
           * claims Up and hands it to whatever sits above the row. Retry and the text are siblings in this row, so Left's plain focus is
           * the right move. A greyed Retry (an answer is on its way) makes this a dead end: two Lefts hold and the third
           * goes to Steam's menu. Only the move counts them, for Steam tells `onButtonDown` of the same press.
           */
          onMoveUp: () => onMoveUpOut?.() ?? false,
          onMoveLeft: (evt: unknown) => (retryDisabled ? leftAtEdge("question-text", evt) : leftIntoRetry()),
          onButtonDown: (button: unknown) => {
            if (isDeckDirectionLeftEvent(button)) return !retryDisabled && leftIntoRetry();
            if (isUpDeckButtonEvent(button)) return onMoveUpOut?.() ?? false;
            return false;
          },
        } as Record<string, unknown>)}
      >
        {titleSpan}
      </Focusable>
      {buildPictureBadge(pictures)}
    </Focusable>
  );
}
