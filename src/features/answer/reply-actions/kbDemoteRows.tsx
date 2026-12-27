/**
 * Title: Telling bonsAI a note it used was wrong (the rows under "What went wrong?")
 *
 * Purpose: When an answer used a note from the knowledge base and a person presses Not really, three more
 * reasons appear after the usual five: Wrong tip, Outdated, Wrong edition. Picking one marks the note so it ranks lower for questions like this one, and the reasons
 * are replaced by one line: "Marked not helpful" with an Undo beside it, and under it, in gold,
 * Noted — "<note>" will rank lower for questions like this. When the answer used two or three notes, the
 * reason first opens one more row, "Which note was it?": a column with each note's name, then "Both of
 * them" or "All of them" (the gold line then says "these notes"); B goes back to the reasons.
 *
 * Used for: buildReplyActionsElement.tsx draws these rows; useReplyDemote.ts holds what was picked
 * and makes the call through the function it is handed.
 *
 * Solves: A note that was wrong for the question came back on the next one all the same. The back end keeps
 * a count per note and ranks a marked note lower; this is the screen half.
 *
 * Does not: Call the plugin itself (the hook is handed the call), decide how far a note drops (the back end
 * does), or draw the five older reasons (buildReplyActionsElement.tsx).
 *
 * Focus graph (AGENTS.md, "Adding a new control"). Every stop here is its own Steam Focusable with its own
 * nav node and all four moves, A on `onOKButton` (a tap on `onClick`), so a move between two of them is
 * never left to Steam's own step inside one container, and each hears A because it sits inside the
 * plugin's own reply row:
 *
 *   [Spoiled it] [Too long] [Too short]              the five reasons' second row
 *      | Down (same column)          ^ Up (same column)
 *   [Wrong tip] --Right--> [Outdated] --Right--> [Wrong edition]     Left at the first and Right at the last hold
 *      | Down                          ^ Up (from Show details or the note card: the first chip)
 *   the note card's Keep, else Show details
 *
 *   after A on a reason, on an answer that used two or three notes:
 *   Not really (greyed)
 *      | Down                          ^ Up
 *   [ Glyphid Dreadnought        ]       A marks this note; B goes back to the reasons, the ring on the
 *      | Down                          ^ Up      reason picked; Left and Right hold
 *   [ Lootbug                    ]
 *      | Down                          ^ Up
 *   [ Both of them               ]       A marks every note
 *      | Down                          ^ Up
 *   the note card's Keep, else Show details
 *
 *   after A on a reason (one note), or on a note in the column:
 *   Not really (greyed)
 *      | Down                          ^ Up
 *   Marked not helpful          [Undo]     A undoes; Left and Right hold
 *      | Down                          ^ Up
 *   the note card's Keep, else Show details
 *
 * The ring is handed on after a press removes the stop that held it (handRingOnWhenGone.ts): onto the
 * column's first note or onto Undo after a reason, onto Undo after a note, back onto the reason after B or
 * Undo. When the call fails or times out, the marked line goes and the reasons come back with the problem in
 * words; Undo held the ring, so the ring goes back onto the reason that was picked.
 */
import React from "react";
import { Focusable } from "@decky/ui";

import type { KbAttachedNote } from "../../../types/inputTransparency";
import {
  isDownDeckButtonEvent,
  isLeftDeckButtonEvent,
  isRightDeckButtonEvent,
  isUpDeckButtonEvent,
} from "../../../shared/dpad/focusNavigation";
import { elementHasFocus, elementHasGamepadFocus, getUiDocument, uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { pressThenHandRingOn } from "../../../shared/dpad/handRingOnWhenGone";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import { refocusPanelWindowIfLost } from "../../../shared/dpad/navFocusRegistry";
import { registerReplyStop, replyStopNavRef } from "../../../shared/dpad/replyStopRegistry";
import { formatDeckyRpcError } from "../../../shared/deckyCall";
import { kbNoteDisplayName } from "../../knowledge-library/buildKbNotesBlockElement";
import { FailureLines } from "../../../shared/failureWords";

/** The three reasons, in the order drawn. The ids are the back end's (the feedback log and the demote store). */
export type DemoteReasonId = "wrong_tip" | "outdated" | "wrong_edition";
const DEMOTE_REASONS: ReadonlyArray<{ id: DemoteReasonId; label: string }> = [
  { id: "wrong_tip", label: "Wrong tip" },
  { id: "outdated", label: "Outdated" },
  { id: "wrong_edition", label: "Wrong edition" },
];

/** What the back end answers: whether it was kept, the note's count now, and whether it is now left out. */
type DemoteNoteResult = { ok?: boolean; downs?: number; excluded?: boolean };
/** The plugin call (demoteNoteApi.ts), handed in so a test can stand in for it. */
export type DemoteNoteFn = (
  sectionId: number,
  kind: "tip" | "note",
  reason: DemoteReasonId,
  undo: boolean,
) => Promise<DemoteNoteResult>;

/** Where the rows are: the reasons (with the one last picked, for the ring's way back), "which note", or marked. */
export type ReplyDemoteState =
  | { phase: "reasons"; reason: DemoteReasonId | null; error?: string }
  | { phase: "which"; reason: DemoteReasonId; error?: string }
  | { phase: "done"; reason: DemoteReasonId; picked: KbAttachedNote[]; error?: string };

export const DEMOTE_START: ReplyDemoteState = { phase: "reasons", reason: null };

/** What a press here asks the hook to do. */
export type ReplyDemoteActions = {
  /** A reason was picked on an answer that used these notes: one is marked at once, more ask which. */
  choose: (reason: DemoteReasonId, notes: readonly KbAttachedNote[]) => void;
  /** A note (or every note) was picked in the "Which note was it?" column. */
  pick: (notes: readonly KbAttachedNote[]) => void;
  /** B in the column: back to the reasons, the reason remembered. */
  back: () => void;
  undo: () => void;
};

/** Everything the reply row needs to draw these rows for one answer. */
export type ReplyDemoteView = ReplyDemoteActions & { state: ReplyDemoteState; notes: readonly KbAttachedNote[] };

/** The notes that can be marked: only those the back end gave an id (an older saved chat has none). */
export function demotableNotes(notes: readonly KbAttachedNote[] | null | undefined): KbAttachedNote[] {
  return (notes ?? []).filter((n) => typeof n.section_id === "number" && n.section_id > 0);
}

/** Tip ids and note ids overlap, so the call says which. */
function demoteKind(note: KbAttachedNote): "tip" | "note" {
  return note.kind === "tip" ? "tip" : "note";
}

/** The gold line after a reason. A protected boss note keeps its neutral title here too. */
function demoteConfirmation(picked: readonly KbAttachedNote[]): string {
  const what = picked.length === 1 ? `"${kbNoteDisplayName(picked[0]!)}"` : "these notes";
  return `Noted — ${what} will rank lower for questions like this.`;
}

/** How a round of calls went: the first problem in plain words (null when none), and which notes took it. */
export type DemoteOutcome = { problem: string | null; took: KbAttachedNote[]; failed: KbAttachedNote[] };

/**
 * Make (or undo) the mark on every picked note, and say which took it: with "All of them" one call can fail
 * while the others are kept, and the rows must know which marks are real. Never throws.
 */
export async function sendDemotes(
  demoteNote: DemoteNoteFn | undefined,
  picked: readonly KbAttachedNote[],
  reason: DemoteReasonId,
  undo: boolean,
): Promise<DemoteOutcome> {
  if (!demoteNote) return { problem: "this build cannot mark notes yet", took: [], failed: [...picked] };
  const problems = await Promise.all(
    picked.map(async (note) => {
      try {
        const result = await demoteNote(note.section_id ?? 0, demoteKind(note), reason, undo);
        return result?.ok ? null : "the knowledge base did not keep it";
      } catch (e: unknown) {
        return formatDeckyRpcError(e);
      }
    }),
  );
  return {
    problem: problems.find((p): p is string => Boolean(p)) ?? null,
    took: picked.filter((_, i) => !problems[i]),
    failed: picked.filter((_, i) => Boolean(problems[i])),
  };
}

type NavHolder = { current: { TakeFocus?: (gamepad?: boolean) => unknown } | null | undefined };
type Moves = { up: () => boolean; down: () => boolean; left: () => boolean; right: () => boolean };

/**
 * Each reply's stops, by reply key, so a press handler from an earlier render reaches the element drawn on
 * the latest one (the same reason buildReplyActionsElement keeps its thumbs row's node by key). Undo uses
 * the "reason-chips" stop's own node: while it shows, it is that stop.
 */
type DemoteParts = {
  reasons: (HTMLElement | null)[];
  reasonNavs: NavHolder[];
  /** The "Which note was it?" column, top to bottom; its first stop uses the "reason-chips" node like Undo. */
  which: (HTMLElement | null)[];
  whichNavs: NavHolder[];
  undo: HTMLElement | null;
};
const partsByKey = new Map<string, DemoteParts>();

function partsFor(replyKey: string): DemoteParts {
  let parts = partsByKey.get(replyKey);
  if (!parts) {
    parts = { reasons: [], reasonNavs: DEMOTE_REASONS.map(() => ({ current: null })), which: [], whichNavs: [], undo: null };
    partsByKey.set(replyKey, parts);
  }
  return parts;
}

/**
 * Steam's transfer onto the stop's own node, then a plain focus, then the check that decides. First it asks the
 * panel's window for the browser's focus when the page lost it, as `takeNavFocus` and the checklist steps do
 * (strategyChecklistNav.ts): on the Deck the page was out of focus after Wrong tip and Undo, and a plain hop further
 * down then died. A window that refuses changes nothing.
 */
function landOn(nav: NavHolder | undefined, el: HTMLElement | null | undefined): boolean {
  if (!el?.isConnected) return false;
  refocusPanelWindowIfLost();
  try {
    nav?.current?.TakeFocus?.(true);
  } catch {
    /* the focus and the check below decide */
  }
  try {
    el.focus({ preventScroll: true });
  } catch {
    return false;
  }
  return elementHasFocus(el);
}

function focusReason(replyKey: string, index: number): boolean {
  const parts = partsFor(replyKey);
  const i = Math.min(Math.max(index, 0), DEMOTE_REASONS.length - 1);
  return landOn(i === 0 ? replyStopNavRef("demote-reasons") : parts.reasonNavs[i], parts.reasons[i]);
}

/**
 * Undo went away while it held the ring (a call that failed or timed out puts the reasons back): once the
 * redraw is in, and only if nothing else picked the ring up, put it on the reason Undo was for.
 */
function ringBackToReasonIfLost(replyKey: string, index: number): void {
  window.setTimeout(() => {
    const owner = uiGamepadFocusElement();
    if (owner && owner.isConnected && owner !== getUiDocument().body) return;
    focusReason(replyKey, index);
  }, 0);
}

function focusUndo(replyKey: string): boolean {
  return landOn(replyStopNavRef("reason-chips"), partsFor(replyKey).undo);
}

/** The column's stop `index` has this nav node: the first is the "reason-chips" stop's own. */
function whichNav(parts: DemoteParts, index: number): NavHolder {
  if (index === 0) return replyStopNavRef("reason-chips");
  while (parts.whichNavs.length <= index) parts.whichNavs.push({ current: null });
  return parts.whichNavs[index]!;
}

/** The ring onto the column's stop `index` (counted from the end when negative). */
function focusWhich(replyKey: string, index: number): boolean {
  const parts = partsFor(replyKey);
  const shown = parts.which.filter((el) => el?.isConnected).length;
  if (!shown) return false;
  const i = index < 0 ? Math.max(shown + index, 0) : Math.min(index, shown - 1);
  return landOn(whichNav(parts, i), parts.which[i]);
}

/**
 * The ring arriving from above (the reasons' second row, `column` its chip; or the thumbs while the reasons
 * are hidden): Undo when it shows, else the column's first note, else the reason in that column.
 */
export function focusDemoteFromAbove(replyKey: string, column = 0): boolean {
  return focusUndo(replyKey) || focusWhich(replyKey, 0) || focusReason(replyKey, column);
}

/**
 * The ring arriving from below (the note card or Show details): Undo when it shows, else the column's last
 * stop, else the first reason.
 */
export function focusDemoteFromBelow(replyKey: string): boolean {
  return focusUndo(replyKey) || focusWhich(replyKey, -1) || focusReason(replyKey, 0);
}

/** A press that arrives as both A and a click within this long counts once. */
const SAME_PRESS_MS = 400;
let lastOkAt = 0;

function press(action: () => void, fromOk: boolean): void {
  const now = Date.now();
  if (!fromOk && now - lastOkAt < SAME_PRESS_MS) return;
  if (fromOk) lastOkAt = now;
  action();
}

/**
 * One stop: a Steam Focusable that is a stop (`focusable`, since it holds only words), with its own node,
 * all four moves and A. `onButtonDown` answers the directions only, so A and B fall through to Steam.
 */
function demoteStop(o: {
  key: string;
  className: string;
  label: string;
  nav: NavHolder;
  moves: Moves;
  onPress: () => void;
  /** B on this stop; without one, B is left to Steam. */
  onBack?: () => void;
  elRef: (el: HTMLElement | null) => void;
  disabled?: boolean;
  children: React.ReactNode;
}): React.ReactElement {
  let self: HTMLElement | null = null;
  const act = o.disabled ? () => undefined : o.onPress;
  return (
    <Focusable
      key={o.key}
      className={`${o.className}${o.disabled ? " bonsai-kb-demote-chip--disabled" : ""}`}
      aria-label={o.label}
      aria-disabled={o.disabled || undefined}
      ref={(el: HTMLElement | null) => {
        self = el;
        o.elRef(el);
      }}
      onClick={() => press(act, false)}
      {...({
        focusable: true,
        noFocusRing: true,
        navRef: o.nav,
        onOKButton: () => press(act, true),
        onMoveUp: () => o.moves.up(),
        onMoveDown: () => o.moves.down(),
        onMoveLeft: () => o.moves.left(),
        onMoveRight: () => o.moves.right(),
        onButtonDown: (evt: unknown) => {
          if (self && !elementHasGamepadFocus(self)) return false;
          /* Named presses only: Steam's own comes to the moves above as well, and a Left counted twice never left the row. */
          if (isUpDeckButtonEvent(evt)) return o.moves.up();
          if (isDownDeckButtonEvent(evt)) return o.moves.down();
          if (isLeftDeckButtonEvent(evt)) return o.moves.left();
          if (isRightDeckButtonEvent(evt)) return o.moves.right();
          return false;
        },
        ...(o.onBack
          ? {
              onCancelButton: (evt: unknown) => {
                o.onBack!();
                (evt as { preventDefault?: () => void } | undefined)?.preventDefault?.();
                return true;
              },
            }
          : {}),
      } as Record<string, unknown>)}
    >
      {o.children}
    </Focusable>
  );
}

export type DemoteRowsArgs = {
  replyKey: string;
  view: ReplyDemoteView;
  /** The notes that can be marked (demotableNotes), at least one. */
  notes: KbAttachedNote[];
  /** An ask is running: the stops still take the ring, A does nothing. */
  disabled: boolean;
  /** Up from the reason in this column: the five reasons' second row. */
  upFromReason: (column: number) => boolean;
  /** Up from Undo or the column's first note: the thumbs, or whatever sits above the reply row. */
  upOut: () => boolean;
  /** Down out of these rows: the note card, else Show details and what follows. */
  downOut: () => boolean;
  /** The reasons' row element, for the reply row's "scroll the reasons out from behind the dock". */
  reasonsRowRef?: (el: HTMLElement | null) => void;
};

/**
 * In: the reply, what the hook holds for it, the notes, and where the ring goes when it leaves these rows.
 * Out: the three reasons as a row, the "Which note was it?" column, or the "Marked not helpful / Undo" line
 * and the gold line under it.
 * Can go wrong: nothing throws; a call that fails shows its words under the rows (the hook sets them).
 */
export function renderDemoteRows(a: DemoteRowsArgs): React.ReactElement {
  const { replyKey, view, notes, disabled } = a;
  const parts = partsFor(replyKey);
  const hold = () => true;
  /* A row's left end, and every pick of the one-column list: the first and second Left in a row hold and the third goes to Steam's menu (leftEdge.ts). */
  const holdLeft = () => leftAtEdge("demote-chip");
  const state = view.state;
  const error = state.error ? (
    <div className="bonsai-chat-reply-chip-error bonsai-kb-demote-error" role="alert">
      <FailureLines text={state.error} />
    </div>
  ) : null;

  const reasonIndex = (reason: DemoteReasonId | null) => DEMOTE_REASONS.findIndex((r) => r.id === reason);

  if (state.phase === "done") {
    const undo = () =>
      pressThenHandRingOn(parts.undo, view.undo, () => void focusReason(replyKey, reasonIndex(state.reason)));
    return (
      <>
        <div className="bonsai-kb-demote-done">
          <span className="bonsai-chat-feedback-row__label bonsai-chat-feedback-row--rated">Marked not helpful</span>
          {demoteStop({
            key: "undo",
            className: "bonsai-kb-demote-undo",
            label: "Undo, the note ranks as before",
            nav: replyStopNavRef("reason-chips"),
            moves: { up: a.upOut, down: a.downOut, left: holdLeft, right: hold },
            onPress: undo,
            disabled,
            elRef: (el) => {
              const was = parts.undo;
              parts.undo = el;
              if (!el && was && elementHasGamepadFocus(was)) ringBackToReasonIfLost(replyKey, reasonIndex(state.reason));
              /* While it shows, Undo is the stop a Down from the answer's end lands on (the reasons are gone). */
              registerReplyStop("reason-chips", el);
            },
            children: "Undo",
          })}
        </div>
        <div className="bonsai-kb-demote-noted" role="status">
          {demoteConfirmation(state.picked)}
        </div>
        {error}
      </>
    );
  }

  if (state.phase === "which") {
    const back = (el: HTMLElement | null) =>
      pressThenHandRingOn(el, view.back, () => void focusReason(replyKey, reasonIndex(state.reason)));
    const picks: Array<{ label: string; picked: KbAttachedNote[]; all: boolean }> = [
      ...notes.map((note) => ({ label: kbNoteDisplayName(note), picked: [note], all: false })),
      { label: notes.length === 2 ? "Both of them" : "All of them", picked: notes, all: true },
    ];
    parts.which.length = picks.length;
    const last = picks.length - 1;
    return (
      <>
        <span className="bonsai-chat-feedback-row__label">Which note was it?</span>
        <div className="bonsai-kb-demote-which">
          {picks.map((p, i) =>
            demoteStop({
              key: `which-${i}`,
              className: `bonsai-kb-demote-chip bonsai-kb-demote-pick${p.all ? " bonsai-kb-demote-pick--all" : ""}`,
              label: p.all ? `${p.label}, mark every note` : p.label,
              nav: whichNav(parts, i),
              moves: {
                up: i === 0 ? a.upOut : () => focusWhich(replyKey, i - 1),
                down: i === last ? a.downOut : () => focusWhich(replyKey, i + 1),
                left: holdLeft,
                right: hold,
              },
              onPress: () =>
                pressThenHandRingOn(
                  parts.which[i],
                  () => view.pick(p.picked),
                  /* A call that failed at once never drew Undo: the reasons are back, so the reason picked. */
                  () => void (focusUndo(replyKey) || focusReason(replyKey, reasonIndex(state.reason))),
                ),
              onBack: () => back(parts.which[i] ?? null),
              disabled,
              elRef: (el) => {
                parts.which[i] = el;
                /* The column's first note is the stop a Down from the answer's end lands on while it shows. */
                if (i === 0) registerReplyStop("reason-chips", el);
              },
              children: p.label,
            }),
          )}
        </div>
        {error}
      </>
    );
  }

  /* One note: marked at once, the ring to Undo. More: the column, the ring to its first note. */
  const choose = (reason: DemoteReasonId, index: number) =>
    pressThenHandRingOn(
      parts.reasons[index],
      () => view.choose(reason, notes),
      () => void (notes.length > 1 ? focusWhich(replyKey, 0) : focusUndo(replyKey) || focusReason(replyKey, index)),
    );
  return (
    <>
      <div
        className="bonsai-chat-reply-actions-row bonsai-chat-reply-actions-row--chips bonsai-kb-demote-row"
        ref={a.reasonsRowRef}
      >
        {DEMOTE_REASONS.map((reason, i) =>
          demoteStop({
            key: reason.id,
            className: "bonsai-kb-demote-chip",
            label: reason.label,
            /* Wrong tip's node is its registry stop's own, so a chain landing on it takes Steam's transfer. */
            nav: i === 0 ? replyStopNavRef("demote-reasons") : parts.reasonNavs[i]!,
            moves: {
              up: () => a.upFromReason(i),
              down: a.downOut,
              left: i > 0 ? () => focusReason(replyKey, i - 1) : holdLeft,
              right: i < DEMOTE_REASONS.length - 1 ? () => focusReason(replyKey, i + 1) : hold,
            },
            onPress: () => choose(reason.id, i),
            disabled,
            elRef: (el) => {
              parts.reasons[i] = el;
              if (i === 0) registerReplyStop("demote-reasons", el);
            },
            children: reason.label,
          }),
        )}
      </div>
      {error}
    </>
  );
}
