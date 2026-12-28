/**
 * Title: The ring back on the Answer language row once Steam's list closes
 *
 * Purpose: The answer languages are shown in Steam's own list, which covers the whole screen. While it is open
 * bonsAI's page is hidden, and closing it builds bonsAI's screen anew. Steam then leaves the ring on the Settings
 * tab at the very top. This remembers that the list was opened, and gives the ring back to the row.
 *
 * Used for: ReplyLanguagePicker.tsx.
 *
 * Solves: The way back is started by the row itself, because no box of ours closes here: when the new row is
 * drawn, or when the page is shown again, whichever comes last. So it works for a pick and for B alike. The
 * return itself is the shared one (modalReturnFocusRegistry.ts), so a press of the person's ends it.
 *
 * Does not: Keep the picked language (useReplyLanguagePick.ts does), open the About section, or move the ring
 * while the list is still open: a hidden page is left alone.
 */
import { useCallback, useEffect, useRef } from "react";

import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { isCancelDeckButtonEvent, isOkDeckButtonEvent, isPressDeckEvent } from "../../shared/dpad/focusNavigation";
import {
  registerModalReturnFocusOwner,
  rememberModalReturnFocus,
  restoreModalReturnFocusWithRetry,
} from "../../shared/dpad/modalReturnFocusRegistry";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";

const RETURN_ID = "settings-answer-language";

/* Outside the component: the row that opened the list is thrown away before the ring comes back. */
let listOpened = false;
let rowEl: HTMLElement | null = null;

/** Steam's own transfer onto the row. */
const takeLanguageRow = (): boolean => takeHolderFocus(bonsaiSettingRowNav("answer-language"));
takeLanguageRow.drawnNow = (): HTMLElement | null => rowEl;

/** The list has closed when the row is on a page that shows. Does nothing unless the list was opened. */
function returnIfListClosed(): void {
  if (!listOpened || !rowEl || rowEl.ownerDocument.visibilityState !== "visible") return;
  listOpened = false;
  registerModalReturnFocusOwner(RETURN_ID, rowEl, takeLanguageRow);
  rememberModalReturnFocus(RETURN_ID);
  restoreModalReturnFocusWithRetry();
}

/** A press heard on the shown page means the list is gone and the person has moved on. A and B may be the ones that closed it. */
function forgetOnPress(evt: Event): void {
  if (rowEl?.ownerDocument.visibilityState !== "visible") return;
  if (isPressDeckEvent(evt) && !isOkDeckButtonEvent(evt) && !isCancelDeckButtonEvent(evt)) listOpened = false;
}

/**
 * In: nothing.
 * Out: `rowRef` for the row's element, and `noteListOpened`, to call when Steam opens the list.
 * Can go wrong: a list closed with neither a new row nor a hidden page leaves the ring where Steam put it, and
 * the note is dropped at the next press.
 */
export function useLanguageRowReturn(): { rowRef: (el: HTMLElement | null) => void; noteListOpened: () => void } {
  const ownEl = useRef<HTMLElement | null>(null);
  const rowRef = useCallback((el: HTMLElement | null) => {
    /* An old row going away must not forget the new one. */
    if (el) rowEl = el;
    else if (rowEl === ownEl.current) rowEl = null;
    ownEl.current = el;
  }, []);
  useEffect(() => {
    const doc = ownEl.current?.ownerDocument;
    if (!doc) return;
    returnIfListClosed();
    doc.addEventListener("visibilitychange", returnIfListClosed);
    doc.addEventListener("vgp_onbuttondown", forgetOnPress, true);
    return () => {
      doc.removeEventListener("visibilitychange", returnIfListClosed);
      doc.removeEventListener("vgp_onbuttondown", forgetOnPress, true);
    };
  }, []);
  const noteListOpened = useCallback(() => {
    listOpened = true;
  }, []);
  return { rowRef, noteListOpened };
}

/** Test-only reset. */
export function resetLanguageRowReturn(): void {
  listOpened = false;
  rowEl = null;
}
