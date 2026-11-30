/**
 * Title: The just-taken screenshot, as the question box sees it
 *
 * Purpose: The thin screen layer over `freshScreenshot.ts`. When the panel opens on the Main tab, this
 * checks (once, at most every five seconds) whether a screenshot was taken in the last two minutes
 * and hands back that picture as `offer`, plus `attachOffer` for the press that attaches it. Nothing
 * is attached without a press, with one exception that is off today: if the maintainer's call f3 is
 * ever switched to "attach", bonsAI's own capture is attached on the next open.
 *
 * Used for: MainTabPresetRow.tsx, the row above the question box, mounts it and draws the offer as
 * FreshScreenshotChip.tsx (plan 108f, lane C).
 *
 * Solves: Gives the screen one object to read ("is there a picture to offer, and may I show it?")
 * so the offer's rules live in one place: hidden while a question is being answered or a picture is
 * already attached (hidden, not thrown away), used up when a question goes out without it, and gone
 * once the permission is off.
 *
 * Does not: Draw the offer, take focus, read the Kids lock (the caller passes `allowed`, the already
 * gated permission), or attach anything on its own except the "attach" case above.
 *
 * Gotchas: `attachOffer` builds the attachment in the same shape and with the same notice as the
 * picker's `onSelectRecentScreenshot` in `useScreenshotBrowser.ts` (that file is another lane's to
 * keep small); change both together.
 */
import { useCallback, useEffect, useReducer, useRef } from "react";
import { toaster } from "@decky/api";

import type { AskAttachment, ScreenshotItem } from "../../types/bonsaiUi";
import {
  FRESH_SCREENSHOT_WINDOW_MS,
  getFreshScreenshotOffer,
  markFreshScreenshotHandled,
  refreshFreshScreenshot,
  subscribeFreshScreenshot,
  takePendingOwnCapture,
} from "./freshScreenshot";

export type UseFreshScreenshotOfferOptions = {
  /** The gated Media library permission: false with the permission off or the Kids lock on. */
  allowed: boolean;
  isAsking: boolean;
  hasAttachment: boolean;
  setSelectedAttachment: (attachment: AskAttachment | null) => void;
};

function attachmentFromItem(item: ScreenshotItem): AskAttachment {
  return {
    path: item.path,
    name: item.name,
    source: "recent",
    preview_data_uri: item.preview_data_uri,
    size_bytes: item.size_bytes,
    app_id: item.app_id,
  };
}

/**
 * In: the options above. Out: `offer` (the picture to show, or null) and `attachOffer` (the press).
 * Can go wrong: nothing reaches the screen; a failed look is "no offer".
 *
 * 1. Re-renders when the store changes, and once more when the offered picture passes the window.
 * 2. On mount and when `allowed` changes, refreshes (a no-op call-wise when `allowed` is false).
 * 3. When `isAsking` turns true, the waiting offer is marked handled.
 * 4. `offer` is null while asking or while something is attached.
 */
export function useFreshScreenshotOffer({
  allowed,
  isAsking,
  hasAttachment,
  setSelectedAttachment,
}: UseFreshScreenshotOfferOptions): { offer: ScreenshotItem | null; attachOffer: () => void } {
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const latest = useRef({ allowed, isAsking, hasAttachment });
  latest.current = { allowed, isAsking, hasAttachment };

  useEffect(() => subscribeFreshScreenshot(rerender), []);

  useEffect(() => {
    void refreshFreshScreenshot({ allowed });
    if (!allowed || latest.current.hasAttachment) return;
    const own = takePendingOwnCapture();
    if (!own) return;
    // Call f3's "attach" branch; the capture notice already said it is attached, so no second one.
    setSelectedAttachment(attachmentFromItem(own));
    markFreshScreenshotHandled(own.path);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs on mount and when permission changes
  }, [allowed]);

  useEffect(() => {
    if (!isAsking) return;
    const waiting = getFreshScreenshotOffer();
    if (waiting) markFreshScreenshotHandled(waiting.path);
  }, [isAsking]);

  const shown = allowed && !isAsking && !hasAttachment ? getFreshScreenshotOffer() : null;

  const shownPath = shown?.path ?? null;
  const shownMtime = shown?.mtime ?? 0;
  useEffect(() => {
    if (shownPath === null) return;
    const msLeft = shownMtime * 1000 + FRESH_SCREENSHOT_WINDOW_MS - Date.now();
    const timer = setTimeout(rerender, Math.max(0, msLeft) + 50);
    return () => clearTimeout(timer);
  }, [shownPath, shownMtime]);

  const attachOffer = useCallback(() => {
    const now = latest.current;
    if (!now.allowed || now.isAsking || now.hasAttachment) return;
    const item = getFreshScreenshotOffer();
    if (!item) return;
    setSelectedAttachment(attachmentFromItem(item));
    markFreshScreenshotHandled(item.path);
    toaster.toast({
      title: "Screenshot attached",
      body: "Recent screenshot ready for your next Ask.",
      duration: 2800,
    });
  }, [setSelectedAttachment]);

  return { offer: shown, attachOffer };
}
