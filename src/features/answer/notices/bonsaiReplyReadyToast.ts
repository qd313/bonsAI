/**
 * Title: The "your reply is ready" notification
 *
 * Purpose: When a question finishes being answered while the player is not looking at the part of
 * the screen that would show it, this file is what puts up a small notification (a "toast") saying
 * the reply is ready, or what happened to it if it broke off. A question that got an offer to change a setting instead
 * of an answer is told as that offer's own words. It also notifies if checking in on the
 * question itself failed, so losing the connection while waiting does not just go silent. Tapping the
 * "ready" notification takes the player back to see the answer. Each question only ever gets one
 * notification, even if it is checked on more than once.
 *
 * Used for: useBackgroundGameAi and the background-question watcher (bonsaiAskCompletionWatch), both
 * of which call in here once a question is known to be finished, failed, or unreachable.
 *
 * Solves: without this, a finished answer arriving while the player was on a different Steam tab
 * would go unnoticed instead of being called out — and calling it out from more than one place risked
 * the same finished question getting notified about twice.
 *
 * Shows: the start of the answer (title line, then body line) instead of "Reply ready", unless the
 * answer has nothing safe to show (see toastAnswerPreview). For an answer that broke off it shows one
 * of three fixed pairs of words: part of it arrived, nothing arrived, or not known. "Kept in the chat"
 * is said only when the part that arrived really is in a saved chat. The technical reason is never shown here -- Steam gives each line one line, and the chat already says
 * why. A stopped answer shows nothing.
 *
 * Does not: bring the player back to the reply itself, or bring the plugin's panel to the front —
 * tapping the notification only queues that request; bonsaiReplySurface.openBonsaiReplyFromToast is
 * what actually does it.
 */
import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";
import { settingsForAsking } from "../../settings/askSettingsChange";
import { askedHere } from "../../settings/settingsWish";
import { offerSentence } from "../../settings/settingsWishOffer";
import { showPhaseToast } from "./bonsaiPhaseToast";
import { buildToastAnswerLines, TOAST_TAP_HINT } from "./toastAnswerPreview";
import { isReplySurfaceVisible, openBonsaiReplyFromToast } from "./bonsaiReplySurface";

/*
 * The words for an answer that broke off. Steam cuts each line at about 48 letters.
 * "Some arrived" is exactly when the status carries `rest_missing`: the back end takes it off again when
 * the failed answer left no words. Whether they also got into a chat is `kept_in_chat`: there may be
 * no chat, or the save may have failed.
 */
const SOME_ARRIVED = { title: "The answer stopped early", body: "The part that arrived is kept in the chat." };
const NOTHING_ARRIVED = { title: "The answer did not come through", body: "Open bonsAI to ask again." };
const SOME_NOT_KEPT = { title: SOME_ARRIVED.title, body: NOTHING_ARRIVED.body };
const NOT_KNOWN = { title: "bonsAI lost track of your answer", body: "It may still arrive. Open bonsAI to look." };

const toastedRequestIds = new Set<number>();

function markRequestToasted(requestId: number | null): void {
  if (requestId != null && Number.isFinite(requestId)) {
    toastedRequestIds.add(requestId);
  }
}

function wasRequestToasted(requestId: number | null): boolean {
  return requestId != null && Number.isFinite(requestId) && toastedRequestIds.has(requestId);
}

/** Notify once per completed/failed Ask when the reply surface is not already visible. */
export function handleAskTerminalForToast(status: BackgroundRequestStatus): void {
  const requestId = status.request_id;

  if (wasRequestToasted(requestId)) return;

  if (isReplySurfaceVisible()) {
    markRequestToasted(requestId);
    return;
  }

  /* No answer was written: the pop-up says what is asked, and never that an answer is ready. */
  if (status.status === "setting_offer") {
    /* By the settings the question was sent with: with the panel closed there are no others to read. */
    const stood = askedHere(requestId)?.now ?? settingsForAsking();
    const words = status.setting_offer ? offerSentence(status.setting_offer.wish, stood) : null;
    if (words) {
      const lines = buildToastAnswerLines(words);
      showPhaseToast({ title: lines?.title ?? words, body: lines?.body ?? TOAST_TAP_HINT, duration: 8000, onClick: openBonsaiReplyFromToast });
    }
    markRequestToasted(requestId);
    return;
  }

  if (status.status === "completed" && status.success) {
    // The answer's first words across Steam's two lines; plain notice when nothing safe is left.
    const lines = buildToastAnswerLines(status.response ?? "");
    showPhaseToast({
      title: lines?.title ?? "Reply ready",
      body: lines?.body ?? "Tap to open",
      duration: lines ? 8000 : 4000,
      onClick: openBonsaiReplyFromToast,
    });
    markRequestToasted(requestId);
    return;
  }

  if (status.status === "failed" || status.rest_missing || (status.status === "completed" && !status.success)) {
    /* Never judged by `response` or `error`: on a failure both hold the technical sentence. */
    const some = status.kept_in_chat ? SOME_ARRIVED : SOME_NOT_KEPT;
    showPhaseToast({ ...(status.rest_missing ? some : NOTHING_ARRIVED), duration: 5000 });
    markRequestToasted(requestId);
  }
}

/** Background status poll failed while QAM was closed — surface a single error toast. */
export function handleAskPollErrorForToast(): void {
  if (isReplySurfaceVisible()) return;
  showPhaseToast({ ...NOT_KNOWN, duration: 5000 });
}

/** Test-only reset. */
export function resetReplyReadyToastState(): void {
  toastedRequestIds.clear();
}
