/**
 * Title: The notes sheet's plain line, real error and Try again
 *
 * Purpose: What stands in the notes sheet in place of the list when the notes could not be read: the same words,
 * small real error and button the Search tab shows (search-tab/searchLines.ts). While it asks again the line
 * reads "Loading your notes…" and the button stays, so the ring is never left on nothing.
 *
 * Used for: UserNotesSheet.tsx.
 *
 * Solves: The sheet said "You have no notes." for a list that was never read.
 *
 * Does not: Read the notes or decide where the ring goes; the sheet does.
 */
import React from "react";
import { Button, Focusable } from "@decky/ui";

import { FOCUS_RING_BTN_CLASS, SETTINGS_GLASS_BTN } from "../../styles/settingsGlassButton";
import { textPx } from "../../styles/textPx";
import { RealError } from "../../shared/failureWords";
import { notLoadedLine, shownError } from "../search-tab/searchLines";

export type UserNotesNotReadProps = {
  /** The real error of the last read. */
  error: string;
  /** True while Try again is waiting for its answer. */
  reading: boolean;
  onRetry: () => void;
  /** The button's element, for the sheet's ring. */
  buttonRef: (el: HTMLElement | null) => void;
  /** Down from the button. */
  onDown: () => boolean;
};

export function UserNotesNotRead({ error, reading, onRetry, buttonRef, onDown }: UserNotesNotReadProps): React.ReactElement {
  const hold = () => true;
  return (
    <>
      {reading ? (
        <div style={{ color: "#8fa8c4" }}>Loading your notes…</div>
      ) : (
        <>
          <div style={{ fontWeight: 600, color: "#f0f4f8" }}>{notLoadedLine(false, true)}</div>
          <RealError text={shownError(error)} />
        </>
      )}
      <Focusable
        className="bonsai-settings-focus-btn-host"
        style={{ width: "100%" }}
        {...{ onMoveUp: hold, onMoveDown: onDown, onMoveLeft: hold, onMoveRight: hold }}
      >
        <Button className={FOCUS_RING_BTN_CLASS} ref={buttonRef} onClick={onRetry} style={{ ...SETTINGS_GLASS_BTN, width: "100%", fontSize: textPx(11.5) }}>
          Try again
        </Button>
      </Focusable>
    </>
  );
}
