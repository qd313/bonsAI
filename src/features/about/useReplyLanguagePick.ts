/**
 * Title: Keeping a reply-language pick through Steam's redraw
 *
 * Purpose: Makes what a pick in the reply-language list calls. The list is Steam's own, and closing it makes
 * Decky throw the whole screen away and build a new one, which reads the settings file. A plain set of the value
 * is lost that way (on the Deck the button went back to Follow system and the file still said follow system), so
 * a pick does three things at once:
 *   1. sets the value;
 *   2. patches the note of the screen that is waiting for the rebuilt one
 *      (`patchPendingSessionSettingsSnapshot`; the note is taken when Steam opens the list, by the caller's
 *      `onReplyLanguageMenuOpened`, the shell's `captureSessionBeforeModal`);
 *   3. sends that one field straight to `save_settings`, because the settings hook's own 400 ms save is
 *      cancelled by the rebuild and a rebuilt screen counts what it restored as already saved.
 *
 * Used for: useAboutTabPayload.tsx (the About tab) and AboutSection.tsx (About inside Settings).
 *
 * Solves: Both places draw the same list, so both need the same handling, written once.
 *
 * Does not: Draw the list, or take the note of the screen when it opens.
 */
import { useCallback } from "react";

import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS } from "../../shared/deckyCall";
import type { ReplyLanguageId } from "../../shared/i18n/replyLanguage";
import { patchPendingSessionSettingsSnapshot } from "../plugin-shell/bonsaiSessionSurvival";

/**
 * Sends just the picked language to the settings file, right now. Same direct-save shape as
 * `saveThinkingEffortNow` and `turnOnDownloads`. A failed send is only logged: the settings hook's own
 * save still diffs against the disk.
 */
async function saveReplyLanguageNow(next: ReplyLanguageId): Promise<void> {
  try {
    await callDeckyWithTimeout<[{ reply_language: ReplyLanguageId }], unknown>(
      "save_settings",
      [{ reply_language: next }],
      DECKY_RPC_TIMEOUT_MS
    );
  } catch (err) {
    console.error("save_settings failed (reply language)", err);
  }
}

/**
 * In: the reply-language setter.
 * Out: the function a pick calls.
 * Can go wrong: a pick that arrives after the screen was rebuilt still reaches the file and the waiting
 * note, but cannot change the new screen's own state; the new screen picks it up from the note.
 */
export function useReplyLanguagePick(
  onReplyLanguageChange: (next: ReplyLanguageId) => void
): (next: ReplyLanguageId) => void {
  return useCallback(
    (next: ReplyLanguageId) => {
      onReplyLanguageChange(next);
      patchPendingSessionSettingsSnapshot({ replyLanguage: next });
      void saveReplyLanguageNow(next);
    },
    [onReplyLanguageChange]
  );
}
