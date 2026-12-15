/**
 * Title: Reply actions row builder
 *
 * Purpose: Builds everything that can sit under one AI reply, below the
 * answer itself: the Helpful / Not really thumbs, the "what went wrong"
 * chips that appear once someone picks Not really, and the Show details
 * line. Not every reply shows all of them — one still arriving, or one
 * already rated, shows fewer, and half an answer (stopped, or its later part
 * failed) has no rating row at all.
 *
 *     ┌─ reply actions ─────────────────────┐
 *     │   Helpful   Not really              │  <- the thumbs
 *     │   Saved on this Deck                │  <- on a line of its own once Helpful is picked
 *     │   (only once Not really is picked)  │
 *     │   [chip] [chip]                     │  <- bad info / wrong game
 *     │   [chip] [chip] [chip]              │  <- spoiled / too long / short
 *     │   [chip] [chip] [chip]              │  <- wrong tip / outdated / wrong edition,
 *     │                                     │     only when the answer used a note (kbDemoteRows.tsx)
 *     │   (chip error text, if a chip failed)│
 *     │   [Suggest as a tip]                │  <- plan 100: under any finished answer, rated or not
 *     │   Saved <file>. To send it in: <link>│  <- the one line it leaves, once pressed
 *     │  ──────── Show details ↓ ───        │
 *     └───────────────────────────────────────┘
 *
 * Used for: MainTabChatTranscript, once per reply, and the wider chat
 * screen's D-pad wiring that connects this row to the reply above it and
 * whatever comes after it.
 *
 * Solves: This is a plain function, not a component, so the row it returns
 * plugs straight into the chat screen's own D-pad graph as a sibling of the
 * transcript, rather than living in an isolated component tree of its own.
 *
 * Does not: Send the follow-up question itself when a chip is pressed — see
 * useBonsaiAskOrchestration's reply-chip handling.
 *
 * How it works:
 * 1. Work out which pieces even show. Chips only appear once someone picks
 *    Not really; the Show details line only when a caller supplied its
 *    toggle. If none of that applies and there is no rating yet either, the
 *    whole row renders nothing.
 * 2. renderChipRow() draws one row of "what went wrong" chips from a list of
 *    chip ids, and is called twice — once for the three reasons about the
 *    answer itself, once for "too long" / "too short".
 * 3. Wire D-pad Up and Down between whichever pieces are showing, in the
 * order drawn above — a piece that is missing is skipped, so its
 *    neighbours reach past it (thumbs row down to Show details when there
 *    are no chips, and so on). Left and Right inside the thumbs row are
 *    Steam's own default sibling movement — Helpful, then Not really —
 *    except while the thumbs are greyed, when the row swallows the press
 *    instead of hopping between two dead buttons. While the five
 *    "What went wrong?" choices show, the stops follow the drawn rows: Up from
 *    Bad info is Helpful, Up from Wrong game or topic is Not really (both
 *    greyed by then, and still landed on), Down from Helpful is Bad info, and
 *    Down from Not really is Wrong game or topic (plan 79). The first choice is
 *    also a named stop ("reason-chips"), so a Down that leaves the answer's
 *    corner icons lands on the choices rather than stepping over them. Left
 *    on the Show details line has nowhere to go: the first and second Left
 *    in a row hold and the third goes out to Steam's menu (leftEdge.ts).
 * 4. Each row answers presses two ways — its own onMoveUp/onMoveDown, and a
 *    shared pressHandler() wired to onButtonDown — because Decky delivers a
 *    directional press through onButtonDown in practice, though onMoveUp and
 *    onMoveDown are the documented way and are kept as a backup. A focus
 *    check in pressHandler() stops the two from double-handling one press.
 * 5. Assemble the whole row's JSX in the same top-to-bottom order.
 *
 * Gotchas:
 * - Every hand-off between rows here that crosses into a different Deck
 *   navigation container — into the answer bubble, or into a glossary-term
 *   chip inside it — asks Steam for its own focus transfer first
 *   (takeAnswerBubbleNavFocus()) instead of calling focus() directly. A
 *   plain focus() only moves the browser's own idea of what is focused, and
 *   this repo has lost fixes to Steam's ring disagreeing with that before.
 * - This file has no hooks available to it (see Solves above), so the row
 *   elements it needs to remember between a render and a later key press are
 *   held in plain objects created fresh each render, not refs.
 */
import React from "react";
import { Focusable } from "@decky/ui";
import { BonsaiChatSecondaryButton } from "./BonsaiChatSecondaryButton";
import { ThumbsDecodeText } from "./ThumbsDecodeText";
import { ThumbDownOutlineIcon, ThumbUpOutlineIcon } from "../../../shared/icons/icons";
import type { ReplyMicroActionId } from "./replyMicroActions";
import { replyMicroActionById } from "./replyMicroActions";
import {
  focusDownFromReplyUtilityRow,
  focusReplyHelpful,
  focusReplyShowDetails,
  focusUpFromReplyActions,
  queryLiveTurnSlot,
  queryTurnSlot,
} from "../../../shared/dpad/liveTurnFocusGraph";
import {
  focusRegisteredReplyStop,
  getReplyStop,
  registerReplyStop,
  replyStopNavRef,
  setReplyStopUnavailable,
  type ReplyStopId,
} from "../../../shared/dpad/replyStopRegistry";
import { elementHasFocus, elementHasGamepadFocus, uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { pressThenHandRingOn } from "../../../shared/dpad/handRingOnWhenGone";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import {
  isDeckDirectionDownEvent,
  isDeckDirectionLeftEvent,
  isDeckDirectionRightEvent,
  isDeckDirectionUpEvent,
} from "../../../shared/dpad/focusNavigation";
import {
  getRegisteredAnswerBubble,
  takeAnswerBubbleNavFocus,
} from "../../../shared/dpad/answerBubbleElRegistry";
import { elementIsWithinViewportOf, focusLastAnswerChunk } from "../bubble/answerBubbleNavigation";
import { takeAnswerFootButton } from "../transcript/ChatTranscriptHintRows";
import {
  findNextDrgGlossaryTermChipInView,
  focusDrgGlossaryTermChip,
} from "../../../shared/dpad/glossaryTermRegistry";
import { findScrollablePanel, revealBelowKeepingAsItSettles } from "../../../shared/dpad/chatPanelScroll";
import { syncDetailsLine } from "../details/detailsSlotStore";
import { NoteOfferCard } from "../../user-notes/NoteOfferCard";
import { textPx } from "../../../styles/textPx";
import {
  demotableNotes,
  focusDemoteFromAbove,
  focusDemoteFromBelow,
  renderDemoteRows,
  type ReplyDemoteView,
} from "./kbDemoteRows";
import { renderSuggestTipRow } from "./suggestTipRow";
import type { ReplySuggestTipView } from "./useReplySuggestTip";

/* Option E, the maintainer's pick (plan 72): two short-worded chips on top, three below. */
const CHIP_ROW_REFINE: ReplyMicroActionId[] = ["bad_information", "misidentified_game"];
const CHIP_ROW_LENGTH: ReplyMicroActionId[] = ["unfenced_spoiler", "too_long", "too_short"];
/* The thumbs row's three pieces start this far apart when they decode in (ThumbsDecodeText). */
const THUMBS_DECODE_STEP_MS = 150;

export type BuildReplyActionsElementArgs = {
  replyKey: string;
  rating: "up" | "down" | null;
  onRate: (rating: "up" | "down") => void;
  showFeedback: boolean;
  /**
   * The reply is not a finished answer: Stop was pressed, or its later part failed, and only part of it was
   * kept. Then there is no rating at all: no "Was this helpful?", no thumbs, no reasons. Rating half an answer
   * says nothing about the reply, and the rating is saved, so it would quietly spoil the feedback that gets
   * read later (2026-09-05). The thumbs were greyed until the Deck drew them at full strength; gone since board
   * 11 tab 9, choice A. Retry, on the question above, stays live.
   */
  ratingUnavailable?: boolean;
  transparencyOpen?: boolean;
  onToggleTransparency?: () => void;
  chipsDisabled?: boolean;
  chipUsed?: boolean;
  chipError?: string | null;
  onChip?: (chipId: ReplyMicroActionId) => void;
  askInFlight?: boolean;
  /** When set, D-pad Up from reply actions focuses strategy chrome before the answer bubble. */
  onMoveUpFromReply?: () => boolean;
  /** D-pad Up from utility row (Retry / Show details) when no chip rows are visible. */
  onMoveUpFromUtility?: () => boolean;
  /** D-pad Up from the top row of reason chips, tried before the thumbs row. */
  onMoveUpFromChips?: () => boolean;
  /** D-pad Down from thumbs → utility row (Retry). */
  onMoveDownFromThumbs?: () => boolean;
  /** D-pad Down from utility row (Retry / Show details) → context hint / session strip. */
  onMoveDownFromUtility?: () => boolean;
  /**
   * Plan 98: the notes this answer used and the "the note was wrong" rows' state and presses. With a note
   * that can be marked, Not really adds Wrong tip, Outdated and Wrong edition after the five reasons.
   */
  demote?: ReplyDemoteView;
  /**
   * Plan 100: the "Suggest as a tip" button's state and press. With it, a finished answer that has text (and is not a
   * half-written one after Stop) gets the button between the note card and the Show details line, rated or not.
   */
  suggestTip?: ReplySuggestTipView;
};

/**
 * Steam's nav node for each reply's thumbs row, kept by reply key so a press handler from an earlier
 * render reads the node Steam filled in on the latest one (the answer bubble's registry does the
 * same, answerBubbleElRegistry.ts).
 */
type SteamNavHolder = { current: { TakeFocus?: (gamepad?: boolean) => unknown } | null | undefined };
const thumbsRowNavByKey = new Map<string, SteamNavHolder>();

/** Chip rows already seen once; a later render of the same row never scrolls again. */
const chipRowsSeen = new WeakSet<HTMLElement>();

/**
 * When the chips first appear because someone just pressed Not really (the ring is still in this
 * reply's own block), scroll the whole "What went wrong?" block out from behind the dock, keeping
 * the ring's control on screen. Measured on the Deck 2026-09-27
 * (plan72-A5b-BEFORE-SAVEROW-CHIPS.json): the page did not move and four of five chips sat behind
 * the dock. `el` is the last chip row, so revealing it brings the label and the rows above with
 * it. Scrolls only. A chat opening on a reply already rated down, ring elsewhere, is left alone.
 */
function revealChipsWhenTheyAppear(el: HTMLElement | null): void {
  if (!el || chipRowsSeen.has(el)) return;
  chipRowsSeen.add(el);
  const ring = uiGamepadFocusElement();
  if (!ring || !el.closest(".bonsai-chat-reply-actions")?.contains(ring)) return;
  revealBelowKeepingAsItSettles(el, uiGamepadFocusElement);
}

/**
 * One row of reason chips, as the Up hand-offs need it: Steam's nav node for the row and the chip
 * buttons in order. A fresh one per render, like `thumbsRowEl` below.
 */
type ChipRowParts = { nav: SteamNavHolder; chips: (HTMLElement | null)[] };

function newChipRowParts(): ChipRowParts {
  return { nav: { current: null }, chips: [] };
}

/**
 * Put the ring on chip `index` of a reason-chip row, clamped to the row's last chip. The row is its
 * own container, so Steam's transfer into it goes first and the plain focus after only moves
 * between chips inside it (AGENTS.md, "The Steam Deck focus graph"); the focus check decides.
 */
function focusChipInRow(row: ChipRowParts, index: number): boolean {
  const chips = row.chips.filter((c): c is HTMLElement => Boolean(c?.isConnected));
  if (!chips.length) return false;
  try {
    row.nav.current?.TakeFocus?.(true);
  } catch {
    /* the focus + check below decides */
  }
  const target = chips[Math.min(Math.max(index, 0), chips.length - 1)]!;
  try {
    target.focus({ preventScroll: true });
  } catch {
    return false;
  }
  return elementHasFocus(target);
}

/** Which chip in the row holds the ring, or -1. Reads Steam's ring, not `activeElement`. */
function ringChipIndex(row: ChipRowParts): number {
  return row.chips.findIndex((c) => elementHasGamepadFocus(c));
}

/**
 * Put the ring on Helpful or Not really whether or not the button is greyed. A greyed button still
 * takes the ring on the Deck (replyStopRegistry.ts), and under the choices it is the right landing:
 * the maintainer wants Up from the first row to meet the thumb drawn above. Helpful has its own nav
 * node; Not really sits in the thumbs row, so that row takes the transfer first and the plain focus
 * after only moves between siblings inside it (AGENTS.md, "The Steam Deck focus graph").
 */
function focusThumbEvenIfGreyed(id: "helpful" | "not-really", thumbsRowNav: SteamNavHolder): boolean {
  const el = getReplyStop(id);
  if (!el?.isConnected) return false;
  try {
    (id === "helpful" ? replyStopNavRef("helpful") : thumbsRowNav).current?.TakeFocus?.(true);
  } catch {
    /* the focus + check below decides */
  }
  try {
    el.focus({ preventScroll: true });
  } catch {
    return false;
  }
  return elementHasFocus(el);
}

function renderChipRow(
  chipIds: ReplyMicroActionId[],
  args: {
    chipsDisabled: boolean;
    onChip?: (chipId: ReplyMicroActionId) => void;
    rowClassName: string;
    parts: ChipRowParts;
    /* On the row, not a chip: a Decky button does not forward move props on the Deck. */
    onMoveUp: () => boolean;
    /** Down off the row, tried before Steam's own: the note card under the choices (plan 92). */
    onMoveDown?: () => boolean;
    rowRef?: (el: HTMLElement | null) => void;
    /** Registers the first chip under this reply-stop name, so a Down from above can land on it. */
    firstChipStop?: ReplyStopId;
  }
): React.ReactElement | null {
  const { chipsDisabled, onChip, rowClassName, parts, onMoveUp, onMoveDown, rowRef, firstChipStop } = args;
  if (!onChip) return null;
  const defs = chipIds.map((id) => replyMicroActionById(id)).filter(Boolean);
  if (!defs.length) return null;
  return (
    <Focusable
      className={rowClassName}
      flow-children="horizontal"
      ref={rowRef}
      {...({ navRef: parts.nav, onMoveUp, ...(onMoveDown ? { onMoveDown } : {}) } as Record<string, unknown>)}
    >
      {defs.map((def, i) => (
        <BonsaiChatSecondaryButton
          key={def!.id}
          disabled={chipsDisabled}
          onClick={() => onChip(def!.id)}
          aria-label={def!.label}
          elRef={(el: HTMLElement | null) => {
            parts.chips[i] = el;
            if (i === 0 && firstChipStop) registerReplyStop(firstChipStop, el);
          }}
        >
          {def!.label}
        </BonsaiChatSecondaryButton>
      ))}
    </Focusable>
  );
}

/*
 * A plain function, not a component, so the row it returns is a direct
 * sibling of the transcript in the D-pad graph rather than sitting inside
 * its own React tree — see the file header's Solves note.
 *
 * In: BuildReplyActionsElementArgs — the reply's own key, its current rating,
 * whether feedback and the chip rows should show, the Show
 * details callback, and the handful of D-pad hand-off functions a caller
 * can supply for the row's own Up and Down edges.
 * Out: the finished row, or null when nothing in it would show.
 * What can go wrong: a caller that forgets to supply onChip simply gets no
 * chip rows, even if rating is "down" — renderChipRow() returns null rather
 * than throwing. A half-written reply cannot be rated (see ratingUnavailable
 * above), so it draws no rating pieces; with no Show details either, the row
 * is an empty box, which section-6.ts hides so it leaves no gap.
 *
 * 1. Read the args apart and work out which optional pieces are showing:
 *    the thumbs, the chip rows, the Show details
 *    divider.
 * 2. Work out whether feedback is currently allowed to be given at all
 *    (an ask is running) and whether it has already been given (thumbsLocked).
 * 3. Build every D-pad hand-off this row can be asked for — moveUpFromReply,
 *    downFromThumbs, upIntoGlossaryChip, upFromRetry, upFromDivider,
 *    downFromDivider — each one trying its own neighbours first and falling
 *    back outward only once they all decline. See the file header's How it
 *    works for the order they chain in.
 * 4. If nothing would show at all, return null.
 * 5. Otherwise render the pieces top to bottom: thumbs (with the speaker at
 *    the row's right-hand end, or alone if there are no thumbs), the chip
 *    rows and any chip error, then the Show details line — each wired to the
 *    hand-offs built in step 3.
 */
export function buildReplyActionsElement(
  args: BuildReplyActionsElementArgs
): React.ReactElement | null {
  const {
    replyKey,
    rating,
    onRate,
    showFeedback,
    ratingUnavailable = false,
    transparencyOpen,
    onToggleTransparency,
    chipsDisabled = false,
    chipUsed = false,
    chipError = null,
    onChip,
    askInFlight = false,
    onMoveUpFromReply,
    onMoveUpFromChips,
    onMoveDownFromUtility,
    demote,
    suggestTip,
  } = args;

  /* Half an answer has no rating row, nor anything that hangs on one. */
  const showRating = showFeedback && !ratingUnavailable;
  const showChipRows = Boolean(onChip) && rating === "down" && !ratingUnavailable;
  /*
   * Plan 98: the three "the note was wrong" reasons, on an answer that used a note the back end gave an
   * id. Once one is picked, the reasons give way to "Which note was it?" (two or three notes) or to
   * "Marked not helpful" and Undo (kbDemoteRows.tsx).
   */
  const demoteNotes = showChipRows && demote ? demotableNotes(demote.notes) : [];
  const demoteOn = demoteNotes.length > 0;
  const showReasonRows = showChipRows && (!demoteOn || demote!.state.phase === "reasons");
  /* Helpful / Not really render only pre-rating or once rated down (a "rated up" reply shows the
     "Saved on this Deck" label instead) — same condition the row has always used. */
  const showThumbs = showRating && (rating === null || rating === "down");
  /*
   * "Saved on this Deck" takes the thumbs' place, on a line of its own. Plain words, not a D-pad
   * stop.
   */
  const showSavedLabel = showRating && rating === "up";
  const savedLabel = showSavedLabel ? (
    <span className="bonsai-chat-feedback-row__label bonsai-chat-feedback-row--rated">
      Saved on this Deck
    </span>
  ) : null;
  /*
   * The row of buttons under a reply is gone (D76, D77): Show details became the line below,
   * Copy moved into the answer bubble's corner and Retry onto the question bubble's. What is left
   * is the thumbs and the line.
   */
  const showDetailsDivider = Boolean(onToggleTransparency);
  const chipsInactive = chipsDisabled || chipUsed || askInFlight;
  const thumbsLocked = rating !== null;
  /* Same condition as the `disabled` prop below, on both thumbs — greyed for either reason. */
  const thumbsDisabled = askInFlight || thumbsLocked;
  /*
   * "A greyed-out button still takes the highlight" (roadmap), from above and below, not only
   * sideways. `swallowThumbsSideways` below already stops Left/Right landing on a greyed thumb;
   * this is the same fix for Up and Down, applied once here rather than at every caller —
   * `focusRegisteredReplyStop("helpful"/"not-really")` (liveTurnFocusGraph.ts, via
   * replyStopRegistry.ts) now reports "not available" regardless of which direction reaches it.
   * Measured on the Deck 2026-09-16 (plan56-GREYED-STEP-OVER-01-thumbs.json/.summary.json): a
   * greyed button still takes the D-pad ring on this build, so the walk needs to be told to skip it
   * rather than relying on the button refusing focus the way a native HTML `disabled` control would.
   * Called on every render, whether or not the row itself renders below — a re-render always
   * reflects this call's own `thumbsDisabled`, so there is nothing to clean up between renders.
   */
  setReplyStopUnavailable("helpful", thumbsDisabled || !showThumbs);
  setReplyStopUnavailable("not-really", thumbsDisabled || !showThumbs);
  /* The first choice is a landing for a Down from the answer's corner icons only while it can be
     pressed; spent or disabled choices are skipped like the greyed thumbs. */
  setReplyStopUnavailable("reason-chips", showReasonRows ? chipsInactive : askInFlight);
  /* Wrong tip stays a landing after one of the five was used (they grey out, it does not); only an ask stops it. */
  setReplyStopUnavailable("demote-reasons", askInFlight);
  /* Plan 100: "Suggest as a tip" is a landing on a finished answer with text, rated or not; an ask greys it like the thumbs. */
  const showSuggestTip = Boolean(suggestTip) && showRating;
  setReplyStopUnavailable("suggest-tip", !showSuggestTip || askInFlight);

  const liveSlot = () => queryLiveTurnSlot();
  /*
   * This reply's own turn, for the Up hand-offs. A finished answer is an ARCHIVED turn (its slot
   * reload moves it off "live"), so `liveSlot()` found nothing there and every Up check for the
   * choice buttons above this row reported "none" -- Up from Read aloud jumped into the answer
   * past them (plan 72 A-4, plan72-A4-UP-FAMILY-d.json). Same lookup the answer's own Down uses.
   */
  const turnSlot = () => queryTurnSlot(replyKey) ?? queryLiveTurnSlot();
  /*
   * True when a strategy branch picker or checklist is mounted between the answer bubble and this
   * row (MainTabChatTranscript draws them there, not this file). Checked before calling
   * `focusUpFromReplyActions`: that function's own last resort focuses the whole bubble rather than
   * its last section, which would undo CHAT-REPLY-ENTRY-01 for the ordinary reply if it ran on
   * every Up press. Gating on real presence keeps this row's own last-section fallback for the case
   * neither panel exists, and only adds the new hand-off when one of them does.
   */
  const hasStrategyChromeAboveReply = (slot: HTMLElement | null): boolean =>
    Boolean(slot?.querySelector(".bonsai-strategy-branch-picker, .bonsai-strategy-checklist-panel"));
  /*
   * Up from the thumbs row (Helpful / Not really) — the outer reply-actions container's own
   * `onMoveUp` falls back to the same handler. Measured on device 2026-09-04 (build f9a4c17,
   * CHAT-REPLY-ENTRY-01): this used to be a bare `() => false`, unconditionally yielding to Steam,
   * whose own geometry move landed on the bare answer bubble — never its last section — because
   * every ordinary reply has a thumbs row and this was the only path Up from it ever took. The
   * utility row (Retry / Show details) already had a last-resort chain
   * (`upFromRetry`/`upFromShowDetails` below); this gives the thumbs row the same one, minus the
   * hop to the utility row itself, since thumbs sits above it, not below.
   * `onMoveUpFromReply` is declared but has never had a supplier anywhere in this repo (checked
   * 2026-09-04) — kept rather than dropped, since the type already promises "focuses strategy
   * chrome before the answer bubble" and a caller that wants that ahead of the glossary chip and
   * the bubble fallback can still supply it without another signature change.
   *
   * Branch buttons and a checklist go ahead of the glossary chip and the bubble fallback, once
   * they exist, for the same reason `onMoveUpFromReply` is documented that way: measured on the
   * device 2026-09-05 (round35-spoiler-block-down-and-up), Up from Helpful walked straight past a
   * two-button branch picker into the answer's own paragraphs, never stopping on either button —
   * disagreeing with Down, which reaches them (via Steam's own sibling geometry, or now
   * `focusDownFromLiveAnswerBubble` below) before it ever reaches Helpful. `focusUpFromReplyActions`
   * (liveTurnFocusGraph.ts) already does exactly this hand-off and is already tested; this just
   * wires it in ahead of the chain that used to run unconditionally.
   */
  const moveUpFromReply = () => {
    if (onMoveUpFromReply?.()) return true;
    const slot = turnSlot();
    if (hasStrategyChromeAboveReply(slot) && focusUpFromReplyActions(slot)) return true;
    /* The summed-up row is drawn above the answer since plan 107 T1, so Up from here goes into the answer:
       the button at its foot first, when a warning carries one (plan 107 L1), then its words. */
    if (takeAnswerFootButton(getRegisteredAnswerBubble(replyKey))) return true;
    if (upIntoGlossaryChip()) return true;
    return focusLastAnswerChunk(replyKey);
  };
  /* Below the utility row sits the details line, then whatever was below the row before it. */
  const downFromDivider = () => {
    if (onMoveDownFromUtility?.()) return true;
    return focusDownFromReplyUtilityRow(liveSlot());
  };


  /*
   * With the "What went wrong?" choices showing, Down from the thumbs row goes straight to the
   * choice drawn under the button (plan 79, roadmap "Up and Down between the rating choices and the
   * speaker button go to the wrong place"): Helpful to Bad info, Not really to Wrong game or topic
   * (the speaker was a third starting point until plan 84 step 3 moved it to the answer's corner).
   * Left to Steam it followed the choice last left (plan79-P79-M7-RATING-ROW.json).
   */
  const downFromThumbsRow = () => {
    if (!showChipRows) return downFromThumbs();
    /* The reasons gave way to "Which note was it?" or the marked line: its first stop is next down. */
    if (!showReasonRows) return focusDemoteFromAbove(replyKey);
    if (elementHasGamepadFocus(getReplyStop("helpful"))) return focusChipInRow(refineRow, 0);
    if (elementHasGamepadFocus(getReplyStop("not-really"))) return focusChipInRow(refineRow, 1);
    return false;
  };

  const thumbsRowNav: SteamNavHolder = { current: null };
  thumbsRowNavByKey.set(replyKey, thumbsRowNav);
  /*
   * Plan 70 flow 4.1 (workshop:test-evidence/plan70-F4-THUMBS-UP.json, 3 of 3): Helpful swaps both
   * thumbs for "Saved on this Deck", so the button the ring was on is gone and nothing holds the
   * ring. Once the pressed button has been replaced -- and only if the ring was on it and nothing
   * else has it now -- hand the ring down to the next stop (Show details, else what follows it): the
   * row's own Down. (It went to the speaker in the same row until plan 84 step 3 moved that into the
   * answer's corner.) Not really keeps its (greyed) button, which still holds the ring, so nothing
   * moves there.
   */
  const rateKeepingRing = (value: "up" | "down") =>
    pressThenHandRingOn(
      getReplyStop(value === "up" ? "helpful" : "not-really"),
      () => onRate(value),
      () => {
        try {
          thumbsRowNavByKey.get(replyKey)?.current?.TakeFocus?.(true);
        } catch {
          /* the focus + check below decides */
        }
        downFromThumbs();
      },
    );


  /*
   * Row elements, captured at mount so a press handler can ask "is focus still mine?".
   *
   * `buildReplyActionsElement` is a plain function called during render, so a fresh holder per
   * render is the ref equivalent here — there are no hooks to use.
   */
  const thumbsRowEl: { current: HTMLElement | null } = { current: null };
  const dividerEl: { current: HTMLElement | null } = { current: null };
  /*
   * Steam's nav node for the utility row. Thumbs and utility are separate navigation containers, so
   * a DOM `focus()` alone cannot carry gamepad focus between them — see navFocusRegistry. A local
   * holder rather than the id registry: the row is built here, and a per-render object in the
   * module map would leave stale entries behind.
   */

  /*
   * D-pad handling goes through `onButtonDown`, which instrumentation confirmed is what Decky
   * delivers to these rows for a directional press (button 10 = DIR_DOWN).
   *
   * `onMoveDown` stays wired below because it is the documented mechanism and works elsewhere — the
   * answer bubble uses it — but it was never observed firing here. The focus guard makes the pair
   * safe rather than racy: whichever handler runs first moves focus off the row, and the second sees
   * that focus has left and yields instead of moving twice.
   *
   * What these handlers must NOT do is move focus with a DOM `focus()` when the destination is
   * outside this row's navigation container — that reports success without transferring Steam's
   * gamepad focus, which is what made three earlier fixes look correct. See navFocusRegistry.
   */
  const pressHandler = (
    rowEl: { current: HTMLElement | null },
    onDown: () => boolean,
    onUp: () => boolean
  ) => (evt: unknown): boolean => {
    const isDown = isDeckDirectionDownEvent(evt);
    const isUp = isDeckDirectionUpEvent(evt);
    if (!isDown && !isUp) return false;
    const el = rowEl.current;
    // Same reason as focusedStop: on Deck the row owns the gamepad ring while
    // activeElement can be somewhere else entirely, and this guard then refuses
    // a press that genuinely belongs to this row.
    if (el && !elementHasGamepadFocus(el)) return false;
    return isDown ? onDown() : onUp();
  };

  /*
   * "A greyed-out button still takes the highlight" (roadmap): Helpful and Not really always share
   * one disabled condition, so there is never a live sibling for Left/Right to land on inside this
   * row while it is greyed. Claiming the press (returning true) instead of yielding to Steam's own
   * horizontal flow keeps the ring from hopping onto — or between — two buttons that do nothing. A
   * live row is untouched: Steam's own Left/Right between Helpful and Not really is unchanged.
   *
   * The Read aloud speaker once shared this row (plan 62 section 3b) and made swallowing wrong while
   * it was there; it is gone, so a greyed pair has nowhere live to go sideways. The five "What went wrong?" choices below reach the greyed thumbs by Up and
   * need them to step to each other, so the press is left to Steam while they show.
   */
  const swallowThumbsSideways = () => thumbsDisabled && !showChipRows;

  /*
   * Column-preserving vertical hops when thumbs sit directly above utility
   * (no refinement chips): Helpful↔Retry, Not really↔Show details.
   * With chips between, yield (return false) so Decky advances to the chip row.
   */
  /*
   * Hand Steam's gamepad focus to the utility row *before* picking the column inside it.
   *
   * Without `TakeFocus`, the DOM `focus()` below sets `activeElement` while `gpfocus` stays on the
   * thumbs row, so Steam handles the press itself and lands on the utility row's first child —
   * Retry. That made "Not really → Down" go to Retry instead of Show details, and made
   * "Helpful → Down" look correct only because Retry is where Steam was going to land anyway.
   * Once focus is inside the row, a plain `focus()` moves between its two buttons (same container).
   */
  /*
   * Below the thumbs sits the Show details line — the button row that used to be here, and the
   * separate Read aloud line below it, are both gone.
   */
  /* Down to the Show details line, then what follows it. */
  const downToDetails = () => {
    if (showDetailsDivider && focusReplyShowDetails(liveSlot())) return true;
    return downFromDivider();
  };
  /* Down off the note card (plan 92), or off the rating row when no card is on offer: "Suggest as a tip" (plan 100)
     when it shows, then Show details and what follows it. */
  const downPastNoteCard = () => focusRegisteredReplyStop("suggest-tip") || downToDetails();
  const downFromThumbs = () => {
    if (showChipRows) return false;
    if (focusRegisteredReplyStop("note-keep")) return true;
    return downPastNoteCard();
  };
  /*
   * Last fallback on the way up: hand the ring straight to a glossary chip inside this turn's
   * answer bubble. Measured on-Deck 2026-08-28 (runs/DRG-GLOSSARY-02-dpad-chip-ladder.json step 3):
   * on a turn with no thumbs row, Up from Show details yielded to Steam, which landed on the
   * bubble — reaching the chip took Up-then-Down. This runs only after every existing fallback
   * declined, so a thumbs row or refinement chips still win when they exist, and turns with no
   * chip in view are unchanged.
   *
   * The bubble is a different navigation container, hence `takeAnswerBubbleNavFocus` before the
   * DOM focus — a bare `focus()` across that boundary moves `activeElement` while Steam's ring
   * stays put, and `focusDrgGlossaryTermChip`'s elementHasFocus check is what reports the truth.
   * `replyKey` and the bubble's answerKey are the same value per turn (`turn.id`, or "live").
   */
  const upIntoGlossaryChip = () => {
    const bubble = getRegisteredAnswerBubble(replyKey);
    if (!bubble) return false;
    const scroll = findScrollablePanel(bubble);
    if (!scroll) return false;
    const chip = findNextDrgGlossaryTermChipInView(
      bubble,
      (el) => elementIsWithinViewportOf(el, scroll),
      "up",
    );
    if (!chip) return false;
    takeAnswerBubbleNavFocus(replyKey);
    return focusDrgGlossaryTermChip(chip);
  };
  /*
   * Last of all: the answer bubble's own last section, when nothing above claimed the press
   * (typically no thumbs row and no glossary chip in view). Same double-landing shape as Down from
   * the turn header — filed 2026-09-02, "Down from the chat slot lands on the whole reply before
   * its first section" — approached from underneath: without this, Up yielded to Steam and landed
   * on the bare bubble, and only a second Up walked into its last `.bonsai-answer-stop`.
   */
  const upFromRetry = () => {
    const slot = turnSlot();
    /* The reason chips sit directly above this line: the bottom row, its first chip (plan 72 A-4); the
       "the note was wrong" row or its Undo when they show (plan 98). */
    if (demoteOn && focusDemoteFromBelow(replyKey)) return true;
    if (showChipRows && (focusChipInRow(lengthRow, 0) || focusChipInRow(refineRow, 0))) return true;
    if (focusReplyHelpful(slot)) return true;
    /* No live Helpful to land on (greyed and skipped — replyStopRegistry — or no thumbs row at
       all, a restored answer, say) — same branch/checklist hand-off as moveUpFromReply above, for
       the same reason. */
    if (hasStrategyChromeAboveReply(slot) && focusUpFromReplyActions(slot)) return true;
    /* The button at the answer's foot sits under its words (plan 107 L1): Down meets it first, so Up does last. */
    if (takeAnswerFootButton(getRegisteredAnswerBubble(replyKey))) return true;
    if (upIntoGlossaryChip()) return true;
    return focusLastAnswerChunk(replyKey);
  };

  /* Up from "Suggest as a tip" (plan 100): the note card's last stop when one is on offer (plan 92), else straight to the
     thumbs row above it (the separate Read aloud line this used to check for first is gone — see upFromRetry). */
  const upFromSuggestTip = () => focusRegisteredReplyStop("note-for") || upFromRetry();
  /* Up from Show details: "Suggest as a tip" when it shows, else where Up from it would go. */
  const upFromDivider = () => focusRegisteredReplyStop("suggest-tip") || upFromSuggestTip();

  /*
   * The two "What went wrong?" rows (plan 72 A-4). Measured on the Deck
   * (plan72-A4-UP-FAMILY-d.json): Up from Show details went straight to Read aloud, so no reason
   * chip could be reached going Up -- the chip lookup asked for the live turn, which a finished
   * answer is not. Each row now owns its Up: the bottom row goes to the chip in the same place in
   * the top row (the third chip, with no chip above it, to the top row's last); the top row goes to
   * the thumbs row -- Helpful, greyed or not -- and past that, the same way the thumbs row itself
   * goes Up. Down is Steam's own, as before.
   */
  /* The top row's nav node is the named stop's own, so a Down from the answer's corner icons can ask
     Steam's transfer into the row before landing on its first choice (focusRegisteredReplyStop). */
  const refineRow: ChipRowParts = { nav: replyStopNavRef("reason-chips"), chips: [] };
  const lengthRow = newChipRowParts();
  const upFromRefineRow = () => {
    if (onMoveUpFromChips?.()) return true;
    /* The thumbs above the choices, greyed or not: Bad info up to Helpful, Wrong game or topic up to
       Not really (plan 79). Greyed is the usual case here, since Not really was just pressed. */
    if (showThumbs && focusThumbEvenIfGreyed(ringChipIndex(refineRow) === 1 ? "not-really" : "helpful", thumbsRowNav)) {
      return true;
    }
    if (focusReplyHelpful(turnSlot())) return true;
    return moveUpFromReply();
  };
  const upFromLengthRow = () =>
    focusChipInRow(refineRow, ringChipIndex(lengthRow)) || upFromRefineRow();
  /* Down from the second row: the "the note was wrong" reason in the same column, when they show (plan 98). */
  const downFromLengthRow = () =>
    (demoteOn && focusDemoteFromAbove(replyKey, ringChipIndex(lengthRow))) || focusRegisteredReplyStop("note-keep");
  /* Out of the plan 98 rows: Up from Undo or the column's first note meets Not really (greyed) above it;
     Down is the note card, else Show details. */
  const upFromDemoteRows = () =>
    (showThumbs && focusThumbEvenIfGreyed("not-really", thumbsRowNav)) || focusReplyHelpful(turnSlot()) || moveUpFromReply();
  const downFromDemoteRows = () => focusRegisteredReplyStop("note-keep") || downPastNoteCard();

  if (!showFeedback && !showDetailsDivider && !showChipRows && rating === null) {
    return null;
  }

  return (
    <Focusable
      key={`reply-actions-${replyKey}`}
      className="bonsai-chat-reply-actions"
      flow-children="vertical"
      {...({
        onMoveUp: moveUpFromReply,
      } as Record<string, unknown>)}
    >
      {savedLabel}
      {showThumbs ? (
        <>
          {/* The words decode in once per answer (plan 105); the buttons are stops from the first frame. */}
          <span className="bonsai-chat-feedback-row__label">
            <ThumbsDecodeText text="Was this helpful?" answerKey={replyKey} />
          </span>
          <Focusable
            className="bonsai-chat-reply-actions-row"
            flow-children="horizontal"
            ref={(el: HTMLElement | null) => {
              thumbsRowEl.current = el;
            }}
            {...({
              navRef: thumbsRowNav,
              onMoveUp: moveUpFromReply,
              onMoveDown: downFromThumbsRow,
              onMoveLeft: swallowThumbsSideways,
              onMoveRight: swallowThumbsSideways,
              onButtonDown: (button: unknown) => {
                if (isDeckDirectionLeftEvent(button) || isDeckDirectionRightEvent(button)) {
                  return swallowThumbsSideways();
                }
                return pressHandler(thumbsRowEl, downFromThumbsRow, moveUpFromReply)(button);
              },
            } as Record<string, unknown>)}
          >
            {showThumbs ? (
              <>
                {/* Helpful's own nav node, so a move in from outside the row lands here rather than
                    on the button the row last held (replyStopNavRef, plan 74 lane 3). */}
                <Focusable {...({ navRef: replyStopNavRef("helpful") } as Record<string, unknown>)}>
                  <BonsaiChatSecondaryButton
                    disabled={thumbsDisabled}
                    onClick={() => rateKeepingRing("up")}
                    aria-label="Mark reply helpful"
                    replyStop="helpful"
                  >
                    <ThumbUpOutlineIcon size={14} />
                    <ThumbsDecodeText text="Helpful" answerKey={replyKey} delayMs={THUMBS_DECODE_STEP_MS} />
                  </BonsaiChatSecondaryButton>
                </Focusable>
                <BonsaiChatSecondaryButton
                  disabled={thumbsDisabled}
                  onClick={() => rateKeepingRing("down")}
                  aria-label="Mark reply not helpful"
                  replyStop="not-really"
                >
                  <ThumbDownOutlineIcon size={14} />
                  <ThumbsDecodeText text="Not really" answerKey={replyKey} delayMs={THUMBS_DECODE_STEP_MS * 2} />
                </BonsaiChatSecondaryButton>
              </>
            ) : null}
          </Focusable>
        </>
      ) : null}
      {showReasonRows ? (
        <span className="bonsai-chat-feedback-row__label">What went wrong?</span>
      ) : null}
      {showReasonRows
        ? renderChipRow(CHIP_ROW_REFINE, {
            chipsDisabled: chipsInactive,
            onChip,
            rowClassName: "bonsai-chat-reply-actions-row bonsai-chat-reply-actions-row--chips",
            parts: refineRow,
            onMoveUp: upFromRefineRow,
            firstChipStop: "reason-chips",
          })
        : null}
      {showReasonRows
        ? renderChipRow(CHIP_ROW_LENGTH, {
            chipsDisabled: chipsInactive,
            onChip,
            rowClassName: "bonsai-chat-reply-actions-row bonsai-chat-reply-actions-row--chips",
            parts: lengthRow,
            onMoveUp: upFromLengthRow,
            onMoveDown: downFromLengthRow,
            /* The last row drawn is the one scrolled out from behind the dock. */
            rowRef: demoteOn ? undefined : revealChipsWhenTheyAppear,
          })
        : null}
      {demoteOn
        ? renderDemoteRows({
            replyKey,
            view: demote!,
            notes: demoteNotes,
            disabled: askInFlight,
            upFromReason: (column) => focusChipInRow(lengthRow, column) || upFromLengthRow(),
            upOut: upFromDemoteRows,
            downOut: downFromDemoteRows,
            reasonsRowRef: revealChipsWhenTheyAppear,
          })
        : null}
      {chipError ? (
        <div
          className="bonsai-chat-reply-chip-error"
          style={{ color: "#f2a0a0", fontSize: textPx(11), lineHeight: 1.35, marginTop: 2 }}
          role="alert"
        >
          {chipError}
        </div>
      ) : null}
      {/* The note card (plan 92): on the newest answer only, never on the live turn (it is archived the moment the
          answer finishes, and a card drawn there would be rebuilt under the ring). It draws nothing unless a note is on offer. */}
      {showFeedback && replyKey !== "live" ? (
        <NoteOfferCard replyKey={replyKey} onMoveUpOut={upFromRetry} onMoveDownOut={downPastNoteCard} />
      ) : null}
      {showSuggestTip
        ? renderSuggestTipRow({ view: suggestTip!, disabled: askInFlight, up: upFromSuggestTip, down: downToDetails })
        : null}
      {showDetailsDivider ? (
        /*
         * Show details is a line across the reply, not a button in the row above (D76).
         *
         * Registered under the same stop name the button used, so focusReplyShowDetails and every
         * caller of it keep working — focusRegisteredReplyStop focuses whatever node is registered
         * and does not care that this one is not a <button>.
         *
         * Same handler placement rule as the row above: the move handlers go on this Focusable.
         * `pressHandler` only answers Up and Down, so an A press still falls through to
         * onOKButton rather than being swallowed — the trap decky-focus-graph.mdc warns about.
         */
        <Focusable
          className={`bonsai-chat-details-divider${
            askInFlight ? " bonsai-chat-details-divider--disabled" : ""
          }`}
          ref={(el: HTMLElement | null) => {
            /* The chip slot above the question box can stand in for this line (DetailsSlot.tsx). */
            syncDetailsLine(dividerEl.current, el, {
              open: Boolean(transparencyOpen),
              disabled: Boolean(askInFlight),
              toggle: onToggleTransparency,
            });
            dividerEl.current = el;
            registerReplyStop("show-details", el);
          }}
          /* Its own nav node, so Steam's transfer can carry the ring here from the dock. */
          {...({ navRef: replyStopNavRef("show-details") } as Record<string, unknown>)}
          /*
           * Two sources, deliberately not three. `onOKButton` is the D-pad A press; `onClick` is a
           * finger on the screen. `onActivate` is left off on purpose: Steam fires it for the A
           * press as well, so wiring all three would toggle twice on one press. The earlier-pill
           * row uses onActivate/onOKButton and is verified on the device rather than in a test
           * (the harness strips both) — this keeps a press testable without giving up touch.
           */
          onOKButton={askInFlight ? undefined : onToggleTransparency}
          onClick={askInFlight ? undefined : onToggleTransparency}
          aria-expanded={transparencyOpen}
          aria-label={transparencyOpen ? "Hide details" : "Show details"}
          {...({
            onMoveUp: upFromDivider,
            onMoveDown: downFromDivider,
            /* A dead end, as the dock's copy of this line is: two Lefts in a row hold, the third goes to Steam's menu
               (leftEdge.ts). Left unclaimed it went out on the first press (plan 106 lane F2). */
            onMoveLeft: (evt: unknown) => leftAtEdge("show-details-line", evt),
            onButtonDown: pressHandler(dividerEl, downFromDivider, upFromDivider),
            /*
             * B on "Hide details" shuts the panel and the ring stays on this line, which does not
             * remount (plan 74 lane 3). Only while open: the handler's mere presence eats B on the
             * device, so "Show details" leaves B to Steam as before.
             */
            ...(transparencyOpen && onToggleTransparency && !askInFlight
              ? {
                  onCancelButton: (evt: unknown) => {
                    onToggleTransparency();
                    (evt as { preventDefault?: () => void })?.preventDefault?.();
                  },
                }
              : {}),
          } as Record<string, unknown>)}
        >
          <span className="bonsai-chat-details-divider-rule" />
          <span className="bonsai-chat-details-divider-label">
            {transparencyOpen ? "Hide details ↑" : "Show details ↓"}
          </span>
          <span className="bonsai-chat-details-divider-rule" />
        </Focusable>
      ) : null}
    </Focusable>
  );
}
