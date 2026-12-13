/**
 * Title: bonsAI's notice after a Steam screenshot, and its tap
 *
 * Purpose: When the back end's folder watch sees a new Steam screenshot it sends one message
 * ("bonsai_new_screenshot") per burst. This file hears it for as long as the plugin is loaded and,
 * with bonsAI's panel closed, shows bonsAI's notice: "bonsAI" over "Ask about this screenshot"
 * (plan 110d, call d1-B). A tap opens Quick Access, and when bonsAI opens it has the newest fresh
 * picture already attached, with its Remove button (call d3-B; board 9, tab 9, card e1-A: the tap
 * reaches Decky's list, the person picks bonsAI, and bonsAI holds the picture until then). With the
 * panel showing, no notice: the offer by the question box is refreshed instead (call d4-A).
 *
 * Used for: `src/index.tsx` starts it when the plugin loads and stops it on unload. The back end's
 * side is py_modules/backend/media/screenshot_watch.py; the switch is "Offer to ask about new
 * screenshots" in Settings, off until turned on (call d2).
 *
 * Solves: Steam's screenshot gave bonsAI no way in; a person had to open bonsAI and find the picture.
 *
 * Does not: Read a path. The message carries only `{ seq, mtime }`; the picture attached after a tap
 * comes from the back end's own listing (`list_recent_screenshots`, through freshScreenshot.ts).
 * Does not show a notice while Steam's Kids lock reads on or not known yet, and does not touch
 * bonsAI's other notices ("Reply ready" keeps its own handle): it replaces only its own earlier one.
 *
 * Gotchas: Decky has no way to open one plugin's panel; `openBonsaiReplyFromToast` opens Quick
 * Access on Decky's tab and marks "open on Main", as the reply notice does. Decky draws a logo beside
 * a notice only when one is passed, so bonsAI's logo is passed, as drawn on board 9.
 */
import { createElement } from "react";
import { addEventListener, removeEventListener, toaster, type ToastNotification } from "@decky/api";

import { BonsaiSvgIcon } from "../../shared/icons/icons";
import { isBonsaiPanelVisible, openBonsaiReplyFromToast } from "../answer/notices/bonsaiReplySurface";
import { kidsLockReadAtLoad } from "../permissions/kidsLockAtLoad";
import { markAttachNextOffer, requestFreshScreenshotRecheck } from "./freshScreenshot";

/** The back end's message name (the contract with lane NA). */
export const NEW_SCREENSHOT_EVENT = "bonsai_new_screenshot";
/** Call d1-B, as drawn on board 9: the small line, then the words. */
export const SCREENSHOT_NOTICE_TITLE = "bonsAI";
export const SCREENSHOT_NOTICE_BODY = "Ask about this screenshot";
const SCREENSHOT_NOTICE_MS = 5000;

type NewScreenshot = { seq?: unknown; mtime?: unknown };

let ownNotice: ToastNotification | null = null;

function dismissOwnNotice(): void {
  try {
    ownNotice?.dismiss();
  } catch {
    /* best-effort */
  }
  ownNotice = null;
}

function isNewScreenshot(payload: unknown): payload is NewScreenshot {
  if (!payload || typeof payload !== "object") return false;
  const p = payload as NewScreenshot;
  return typeof p.seq === "number" && typeof p.mtime === "number";
}

/** The tap: look again, hold the newest fresh picture for bonsAI's next open, and open Quick Access. */
function onNoticeTap(): void {
  ownNotice = null;
  requestFreshScreenshotRecheck();
  markAttachNextOffer();
  openBonsaiReplyFromToast();
}

function showNotice(): void {
  dismissOwnNotice();
  ownNotice = toaster.toast({
    title: SCREENSHOT_NOTICE_TITLE,
    body: SCREENSHOT_NOTICE_BODY,
    duration: SCREENSHOT_NOTICE_MS,
    logo: createElement(BonsaiSvgIcon, { size: 26 }), // the same mark and size the plugin entry hands Decky
    onClick: onNoticeTap,
  });
}

/** Start listening. Returns the function that stops it (safe to call twice). */
export function startScreenshotNoticeWatch(): () => void {
  let stopped = false;

  const onMessage = (payload: unknown): void => {
    if (stopped || !isNewScreenshot(payload)) return;
    if (kidsLockReadAtLoad() !== false) return; // locked, or Steam has not answered yet
    if (isBonsaiPanelVisible()) {
      requestFreshScreenshotRecheck(); // d4-A: the offer shows where the ring rules allow
      return;
    }
    showNotice();
  };

  let registered: ((payload: unknown) => void) | undefined;
  try {
    registered = addEventListener<[unknown]>(NEW_SCREENSHOT_EVENT, onMessage);
  } catch (e) {
    console.debug("[bonsAI] could not listen for new screenshots", e);
    return () => {};
  }

  return () => {
    if (stopped) return;
    stopped = true;
    dismissOwnNotice();
    try {
      if (registered) removeEventListener(NEW_SCREENSHOT_EVENT, registered);
    } catch (e) {
      console.debug("[bonsAI] could not stop listening for new screenshots", e);
    }
  };
}
