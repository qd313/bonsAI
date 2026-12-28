/**
 * Title: Your notes, over the panel
 *
 * Purpose: What A on the "Read N of your notes" line opens: every note the person kept, newest first, one row each with its words, the game it is
 * for (or "Every game"), a switch, and a Remove button beside it, under the line "Ask reads the ones that
 * are on, every time you ask about that game." A on a row's words flips its switch; A on the bin removes
 * the note; B, or the Close button, closes the sheet and the ring goes back to the line that opened it.
 *
 * Opened from the line over an answer, the sheet starts with only the
 * notes that answer read (the line hands in their ids), then a last row, "Show all notes", that adds the rest
 * (the read ones stay first) and puts the ring on the first note it added. Every note can still be switched
 * off or removed through that row. Opened with no ids, with none, or when none of them is still there (the
 * notes were removed since), it lists every note newest first and draws no such row.
 *
 * When the notes cannot be read, the list's place holds a plain line, the real error and "Try again"
 * (UserNotesNotRead.tsx), never "You have no notes." The ring goes to Try again, which is one step above
 * Close; a try that works draws the notes and the ring goes to the first.
 *
 * Used for: NotesReadLine.tsx, through `openUserNotesSheet()`.
 *
 * Solves: The way to switch a note off, or remove it, from where the person noticed it was read. The
 * Search tab lists the same notes (and flips the same switches) through the same back-end calls.
 *
 * Does not: Decide which notes an answer read, or remember where the ring goes back to: the line does that
 * through userNotesStore.ts. It is a Steam popup (like the chat rename), so closing it rebuilds the tab
 * behind it, and it keeps nothing of its own past that.
 *
 * Focus (a popup of its own, so Steam walks the rows; no move handlers): the rows are siblings in one box
 * and a plain focus is the right move between them. After Remove the ring goes to the row now in its
 * place (or the one before, or Close), because the bin it was on is gone. "Show all notes" is one more stop
 * after the last note, in the same column (Down from a note's switch or bin reaches it, Down from it reaches
 * Close, Up from Close comes back to it, Left and Right hold still). The ring starts on the first note the
 * sheet shows, once the list has loaded.
 */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button, Focusable, ModalRoot, showModal } from "@decky/ui";

import { BonsaiModalScope } from "../../shared/BonsaiModalScope";
import { formatDeckyRpcError } from "../../shared/deckyCall";
import { TrashBinIcon } from "../../shared/icons/icons";
import { FOCUS_RING_BTN_CLASS, SETTINGS_GLASS_BTN } from "../../styles/settingsGlassButton";
import { textPx } from "../../styles/textPx";
import type { UserNote } from "../search-tab/searchTypes";
import { NotePinIcon } from "./NotePinIcon";
import { UserNotesNotRead } from "./UserNotesNotRead";
import { listUserNotes, removeNote, switchNote } from "./useUserNotes";
import { endSheetOpen, getUserNotesState } from "./userNotesStore";

export const SHEET_SAY = "Ask reads the ones that are on, every time you ask about that game.";
export const SHEET_EMPTY = "You have no notes.";
export const SHEET_REMOVED = "Removed. Ask won't read it again.";
export const SHEET_REMOVING = "Removing…";
export const SHEET_SHOW_ALL = "Show all notes";

/*
 * The list scrolls, so it cuts off whatever sticks out of it, and the highlight is drawn 4 points outside a row. The
 * list keeps this much room inside every edge and gives it back with a margin as wide, so no line of the box moves.
 * Content-box keeps the height cap measuring the notes alone, so a list that fitted does not start to scroll.
 */
const RING_ROOM_PX = 5;
const LIST_RING_ROOM: React.CSSProperties = {
  padding: RING_ROOM_PX,
  margin: -RING_ROOM_PX,
  scrollPadding: RING_ROOM_PX,
  boxSizing: "content-box",
};

const SWITCH_W = 34;
const SWITCH_H = 18;

function Switch({ on }: { on: boolean }): React.ReactElement {
  return (
    <span
      aria-hidden="true"
      style={{
        position: "relative",
        flex: "0 0 auto",
        width: SWITCH_W,
        height: SWITCH_H,
        borderRadius: SWITCH_H / 2,
        background: on ? "#1a9fff" : "#3b4552",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 2,
          left: on ? SWITCH_W - SWITCH_H + 2 : 2,
          width: SWITCH_H - 4,
          height: SWITCH_H - 4,
          borderRadius: "50%",
          background: on ? "#ffffff" : "#c9d1da",
        }}
      />
    </span>
  );
}

/**
 * The notes to draw now. Scoped to an answer (`readIds` given, and `showAll` still false): only the notes it
 * read, and `more` says there are others behind "Show all notes". Otherwise every note, the read ones first
 * (with no read ids that is the list as it came, newest first).
 */
function notesToShow(list: UserNote[], readIds: readonly string[] | undefined, showAll: boolean): { shown: UserNote[]; more: boolean } {
  const ids = new Set(readIds ?? []);
  const read = list.filter((n) => ids.has(n.id));
  const rest = list.filter((n) => !ids.has(n.id));
  return showAll ? { shown: [...read, ...rest], more: false } : { shown: read, more: rest.length > 0 };
}

export type UserNotesSheetProps = {
  onClose: () => void;
  /** The ids of the notes the answer this sheet was opened from read; none (or empty) lists every note. */
  readIds?: readonly string[];
  /** The list call; a test hands in its own. */
  load?: () => Promise<UserNote[]>;
};

/**
 * In: a close function (called once, from B or Close) and, for a test, its own list call.
 * Out: the popup's content: the heading, the say-line, one row per note and Close.
 * Can go wrong: a call the back end refuses shows its words under the list and changes nothing on screen.
 */
export function UserNotesSheet({ onClose, load = listUserNotes, readIds }: UserNotesSheetProps): React.ReactElement {
  const [notes, setNotesState] = useState<UserNote[] | null>(null);
  /*
   * The list as it is now, kept in step with every change. A call that answers later (a save, a remove) must
   * work from this, not from the list it saw at the press, or it writes back what other presses changed since.
   */
  const notesRef = useRef<UserNote[] | null>(null);
  const setNotes = useCallback((next: UserNote[] | null | ((prev: UserNote[] | null) => UserNote[])) => {
    notesRef.current = typeof next === "function" ? next(notesRef.current) : next;
    setNotesState(notesRef.current);
  }, []);
  const [message, setMessage] = useState("");
  const toggleEls = useRef(new Map<string, HTMLElement>());
  const binEls = useRef(new Map<string, HTMLElement>());
  const closeEl = useRef<HTMLElement | null>(null);
  const moreEl = useRef<HTMLElement | null>(null);
  const done = useRef(false);
  /* Scoped to the answer's notes until "Show all notes" is pressed; every note from the start when none were read. */
  const [showAll, setShowAll] = useState(!readIds || readIds.length === 0);
  const showAllRef = useRef(showAll);
  showAllRef.current = showAll;
  const readIdsRef = useRef(readIds);
  /** Where the ring goes once "Show all notes" has drawn the rest: the first note it added. */
  const landAfterShowAll = useRef<{ id: string | undefined } | null>(null);
  const landed = useRef(false);
  /** Notes whose switch save is out right now. */
  const saving = useRef(new Set<string>());
  /** Notes whose Remove is out: the ref is the guard, the state is what redraws the row dimmed. */
  const removingIds = useRef(new Set<string>());
  const [removing, setRemoving] = useState<ReadonlySet<string>>(new Set());

  /* The real error of a read that failed; `reading` while a read has not answered. */
  const [failed, setFailed] = useState("");
  const [reading, setReading] = useState(true);
  const retryEl = useRef<HTMLElement | null>(null);
  const landedOnRetry = useRef(false);
  const readingNow = useRef(false);
  const alive = useRef(true);
  const read = useCallback(() => {
    if (readingNow.current) return;
    readingNow.current = true;
    setReading(true);
    void load().then(
      (list) => {
        readingNow.current = false;
        if (!alive.current) return;
        const asked = readIdsRef.current;
        /* None of the notes the answer read is still there: a short list would be empty, so show them all. */
        if (asked && asked.length > 0 && !list.some((n) => asked.includes(n.id))) setShowAll(true);
        setFailed("");
        setReading(false);
        setNotes(list);
      },
      (reason) => {
        readingNow.current = false;
        const error = formatDeckyRpcError(reason);
        console.error("[bonsAI] The notes sheet: your notes could not be read", error);
        if (!alive.current) return;
        setFailed(error);
        setReading(false);
      },
    );
  }, [load, setNotes]);

  useEffect(() => {
    alive.current = true;
    read();
    return () => {
      alive.current = false;
    };
  }, [read]);

  /* The read failed: the ring goes on Try again, once; after a second try it is still there, or where the person put it. */
  useEffect(() => {
    if (!failed || landedOnRetry.current) return;
    landedOnRetry.current = true;
    retryEl.current?.focus();
  }, [failed]);

  const closeOnce = useCallback(() => {
    if (done.current) return;
    done.current = true;
    onClose();
  }, [onClose]);

  /*
   * The switch shows the new value at the press and goes back if the save is refused (the Search tab does the
   * same for the same notes). A second press on a note whose save is still out is ignored, not queued: the
   * switch already shows where the first press sent it, and a second request would race the first.
   */
  const flip = async (note: UserNote) => {
    if (saving.current.has(note.id) || removingIds.current.has(note.id)) return;
    saving.current.add(note.id);
    const show = (on: boolean) => setNotes((prev) => (prev ?? []).map((n) => (n.id === note.id ? { ...n, on } : n)));
    show(!note.on);
    const res = await switchNote(note.id, !note.on);
    saving.current.delete(note.id);
    if (res.ok && res.note) {
      const saved = res.note;
      setNotes((prev) => (prev ?? []).map((n) => (n.id === saved.id ? saved : n)));
      setMessage("");
    } else {
      show(note.on);
      if (!res.ok) setMessage(res.error);
    }
  };

  const remove = async (note: UserNote) => {
    if (removingIds.current.has(note.id)) return;
    removingIds.current.add(note.id);
    const showRemoving = () => setRemoving(new Set(removingIds.current));
    showRemoving();
    setMessage(SHEET_REMOVING);
    const res = await removeNote(note.id);
    removingIds.current.delete(note.id);
    showRemoving();
    if (!res.ok) {
      setMessage(res.error);
      return;
    }
    const before = notesRef.current ?? [];
    const rest = before.filter((n) => n.id !== note.id);
    setNotes(rest);
    setMessage(SHEET_REMOVED);
    /*
     * The bin that held the ring is gone: land on the row now in its place, else the one before, else Close.
     * Counted among the notes drawn, not all of them: the others (behind "Show all notes") have no row to land on.
     */
    const at = notesToShow(before, readIds, showAllRef.current).shown.findIndex((n) => n.id === note.id);
    const drawn = notesToShow(rest, readIds, showAllRef.current).shown;
    const next = drawn[Math.min(at, drawn.length - 1)];
    window.setTimeout(() => (next ? toggleEls.current.get(next.id) : closeEl.current)?.focus(), 0);
  };

  const rowButton: React.CSSProperties = { ...SETTINGS_GLASS_BTN, width: "100%" };
  /*
   * Every stop claims all four directions itself, so Steam's own guess (which put Up from Close on a bin and
   * left Left from the bin dead) is never asked. A note's switch and its bin are
   * one row (Left and Right); Up and Down go note to note in the same column, the bins keeping to the bins,
   * and Close is under the switches. All are siblings in this one popup, so a plain focus is the right move.
   */
  const { shown, more } = notesToShow(notes ?? [], readIds, showAll);
  const ids = shown.map((n) => n.id);
  /* Under the last note, in both columns: "Show all notes" when it is drawn, else Close. */
  const belowNotes = () => (more ? moreEl.current : closeEl.current);
  /* Looked up when the press happens, not when the sheet is drawn: the buttons register themselves after. */
  const to = (find: () => HTMLElement | null | undefined) => () => {
    find()?.focus();
    return true;
  };
  const column = (els: Map<string, HTMLElement>, id: string, step: -1 | 1) => {
    const at = ids.indexOf(id) + step;
    if (at < 0) return to(() => els.get(id));
    return at >= ids.length ? to(belowNotes) : to(() => els.get(ids[at]!));
  };
  const hold = () => true;
  const moves = (up: () => boolean, down: () => boolean, left: () => boolean, right: () => boolean) => ({
    onMoveUp: up,
    onMoveDown: down,
    onMoveLeft: left,
    onMoveRight: right,
  });

  /* The list has loaded: the ring goes on the first note shown (else Close), unless it already sits on a note. */
  const loaded = notes !== null;
  useEffect(() => {
    if (!loaded || landed.current) return;
    landed.current = true;
    if (document.activeElement?.closest("[data-bonsai-user-note]")) return;
    (shown[0] ? toggleEls.current.get(shown[0].id) : closeEl.current)?.focus();
  }, [loaded, shown]);

  /*
   * "Show all notes" is gone once pressed, and a ring left on a button that is no longer drawn is lost. So the press
   * notes where the ring goes, and once the rest has drawn it goes there: the first note it added, else Close.
   */
  const showEverything = () => {
    const asked = new Set(readIds ?? []);
    landAfterShowAll.current = { id: (notesRef.current ?? []).find((n) => !asked.has(n.id))?.id };
    setShowAll(true);
    setMessage("");
  };
  useEffect(() => {
    const land = landAfterShowAll.current;
    if (!land || !showAll) return;
    landAfterShowAll.current = null;
    ((land.id ? toggleEls.current.get(land.id) : undefined) ?? closeEl.current)?.focus();
  }, [showAll]);

  return (
    <ModalRoot onCancel={closeOnce}>
      <BonsaiModalScope>
        <div className="bonsai-prose" style={{ fontSize: textPx(12), lineHeight: 1.45, color: "#cdd9e6", textAlign: "left" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: textPx(16), fontWeight: 700, color: "#ffffff", marginBottom: 6 }}>
            <NotePinIcon size={14} className="" />
            Your notes
          </div>
          <div style={{ fontSize: textPx(11), color: "#8fa8c4", marginBottom: 8 }}>{SHEET_SAY}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: "46vh", overflowY: "auto", ...LIST_RING_ROOM }}>
            {notes === null && !failed ? <div style={{ color: "#8fa8c4" }}>Loading your notes…</div> : null}
            {notes === null && failed ? (
              <UserNotesNotRead
                error={failed}
                reading={reading}
                onRetry={read}
                buttonRef={(el) => {
                  retryEl.current = el;
                }}
                onDown={to(() => closeEl.current)}
              />
            ) : null}
            {notes !== null && notes.length === 0 ? <div style={{ color: "#8fa8c4" }}>{SHEET_EMPTY}</div> : null}
            {shown.map((note) => (
              <div
                key={note.id}
                data-bonsai-user-note={note.id}
                data-removing={removing.has(note.id) ? "true" : undefined}
                style={{ display: "flex", gap: 6, alignItems: "stretch", opacity: removing.has(note.id) ? 0.45 : 1 }}
              >
                <Focusable
                  className="bonsai-settings-focus-btn-host"
                  style={{ flex: "1 1 auto", minWidth: 0 }}
                  {...moves(column(toggleEls.current, note.id, -1), column(toggleEls.current, note.id, 1), hold, to(() => binEls.current.get(note.id)))}
                >
                  <Button
                    className={FOCUS_RING_BTN_CLASS}
                    ref={(el: HTMLElement | null) => {
                      if (el) toggleEls.current.set(note.id, el);
                      else toggleEls.current.delete(note.id);
                    }}
                    aria-label={`${note.text}. ${note.game_title || "Every game"}. ${note.on ? "On" : "Off"}. Press to switch.`}
                    aria-pressed={note.on}
                    onClick={() => void flip(note)}
                    style={{ ...rowButton, display: "flex", alignItems: "center", gap: 8, justifyContent: "space-between", opacity: note.on ? 1 : 0.7 }}
                  >
                    <span style={{ minWidth: 0, textAlign: "left" }}>
                      <span style={{ display: "block", overflowWrap: "anywhere" }}>{note.text}</span>
                      <span style={{ display: "block", fontSize: textPx(10), color: "#8fa8c4" }}>{note.game_title || "Every game"}</span>
                    </span>
                    <Switch on={note.on} />
                  </Button>
                </Focusable>
                <Focusable
                  className="bonsai-settings-focus-btn-host"
                  style={{ flex: "0 0 auto" }}
                  {...moves(column(binEls.current, note.id, -1), column(binEls.current, note.id, 1), to(() => toggleEls.current.get(note.id)), hold)}
                >
                  <Button
                    className={FOCUS_RING_BTN_CLASS}
                    ref={(el: HTMLElement | null) => {
                      if (el) binEls.current.set(note.id, el);
                      else binEls.current.delete(note.id);
                    }}
                    aria-label={`Remove note: ${note.text}`}
                    onClick={() => void remove(note)}
                    style={{ ...SETTINGS_GLASS_BTN, width: 34, minWidth: 34, padding: 0, height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}
                  >
                    <TrashBinIcon size={14} />
                  </Button>
                </Focusable>
              </div>
            ))}
            {more ? (
              <Focusable
                className="bonsai-settings-focus-btn-host"
                style={{ width: "100%" }}
                {...moves(to(() => toggleEls.current.get(ids[ids.length - 1]!)), to(() => closeEl.current), hold, hold)}
              >
                <Button
                  className={FOCUS_RING_BTN_CLASS}
                  ref={(el: HTMLElement | null) => {
                    moreEl.current = el;
                  }}
                  onClick={showEverything}
                  style={{ ...rowButton, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: textPx(11.5), color: "#9ce7ff" }}
                >
                  <span>{SHEET_SHOW_ALL}</span>
                  <span style={{ fontSize: textPx(9) }}>▸</span>
                </Button>
              </Focusable>
            ) : null}
          </div>
          <div aria-live="polite" style={{ minHeight: 16, margin: "6px 0", fontSize: textPx(11), color: "#8fa8c4" }}>
            {message}
          </div>
          <Focusable
            className="bonsai-settings-focus-btn-host"
            style={{ width: "100%" }}
            {...moves(to(() => retryEl.current ?? (more ? moreEl.current : toggleEls.current.get(ids[ids.length - 1]!))), hold, hold, hold)}
          >
            <Button
              className={FOCUS_RING_BTN_CLASS}
              ref={(el: HTMLElement | null) => {
                closeEl.current = el;
              }}
              onClick={closeOnce}
              style={rowButton}
            >
              Close
            </Button>
          </Focusable>
        </div>
      </BonsaiModalScope>
    </ModalRoot>
  );
}

/**
 * Opens the sheet as a Steam popup. The shell captures the session first and rebuilds the tab when the
 * popup closes, so the line that opened it (remembered in the store by the caller) takes the ring back.
 */
export function openUserNotesSheet(readIds?: readonly string[]): void {
  const hooks = getUserNotesState().modalHooks;
  hooks.before?.();
  let closed = false;
  const finish = () => {
    if (closed) return;
    closed = true;
    const close = () => {
      handle.Close();
      endSheetOpen();
    };
    if (hooks.complete) hooks.complete(close);
    else close();
  };
  const handle = showModal(<UserNotesSheet onClose={finish} readIds={readIds} />);
}
