/**
 * Title: Checking in on an answer that is still being worked on
 *
 * Purpose: Once a question has been handed to the back end, the answer does
 * not arrive all at once — it comes together over the next while. This file
 * checks in on it, about once a second (faster, several times a second,
 * while the answer's text is actively streaming in), until it is finished
 * or has failed. Each check hands what it learned to a function the caller
 * supplies, which turns it into what the screen actually shows. A check that
 * itself fails is handed over too, with the chat that asked; the caller says
 * whether to go on checking.
 *
 * Used for: useBonsaiAskOrchestration, right after it hands a question to
 * the back end.
 *
 * Solves: If the person asks a new question, or leaves the tab, while an
 * older check-in is still waiting to fire, that old one has to be thrown
 * away rather than allowed to write a stale answer over a newer one. This
 * file is what keeps track of which check-in is still the current one.
 *
 * Does not: Decide what the screen shows for a given answer — that is the
 * function the caller passes in.
 */
import { useCallback, useEffect, useRef } from "react";
import { callDeckyWithTimeout } from "../../../shared/deckyCall";
import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";

/** Poll interval while backend ``status`` stays ``pending`` (matches Steam Deck cadence vs RPC load). */
export const BACKGROUND_STATUS_POLL_MS = 1200;
/** Faster poll while token streaming exposes partial_response on pending asks. */
export const BACKGROUND_STREAM_POLL_MS = 150;

/**
 * Background ask lifecycle: invalidates stale polls when the user submits again or unmounts,
 * and fans out ``get_background_game_ai_status`` until a terminal state.
 *
 * `streamPollMs`, when given, is the pace while text streams, asked at every check: the Ask hook
 * slows it while a game runs (lighterWhileGameRuns.ts), because every check that brings text is a
 * redraw of the whole plugin, and with a game running the panel drew about 11 frames a second
 * while an answer arrived (workshop:test-evidence/plan70-FPS-baseline.json).
 */
export function useBackgroundGameAi(
  applyBackgroundStatusToUi: (status: BackgroundRequestStatus, fallbackQuestion?: string) => void,
  /** True back: go on checking. The chat that asked is not on screen, and the failure waits until it is. */
  onPollError: (error: unknown, askedIn: string | null) => boolean | void,
  streamPollMs?: () => number,
) {
  const streamPollMsRef = useRef(streamPollMs);
  streamPollMsRef.current = streamPollMs;
  const askRequestSeqRef = useRef(0);
  const isMountedRef = useRef(true);
  const backgroundPollTimerRef = useRef<number | null>(null);

  const clearBackgroundPollTimer = useCallback(() => {
    if (backgroundPollTimerRef.current != null) {
      window.clearTimeout(backgroundPollTimerRef.current);
      backgroundPollTimerRef.current = null;
    }
  }, []);

  const isRequestActive = useCallback((seq: number) => {
    return isMountedRef.current && seq === askRequestSeqRef.current;
  }, []);

  const startNextRequest = useCallback(() => {
    askRequestSeqRef.current += 1;
    return askRequestSeqRef.current;
  }, []);

  const invalidateRequests = useCallback(() => {
    askRequestSeqRef.current += 1;
    clearBackgroundPollTimer();
  }, [clearBackgroundPollTimer]);

  const startBackgroundStatusPolling = useCallback(
    (seq: number, fallbackQuestion: string = "", chatSlotId: string | null = null) => {
      clearBackgroundPollTimer();
      /* The chat the question was asked in, and what failed at a check that nothing has answered since. */
      let askedIn = chatSlotId;
      let failure: unknown = null;
      const checkAgainIn = (delayMs: number) => {
        backgroundPollTimerRef.current = window.setTimeout(() => void pollOnce(), delayMs);
      };

      const pollOnce = async () => {
        if (!isRequestActive(seq)) return;
        try {
          const status = await callDeckyWithTimeout<[], BackgroundRequestStatus>(
            "get_background_game_ai_status",
            []
          );
          if (!isRequestActive(seq)) return;
          /* Checks failed, and now there is no question to ask after (the back end started over): that failure stands. */
          if (failure !== null && status.status === "idle") throw failure;
          failure = null;
          askedIn = status.chat_slot_id || askedIn;
          applyBackgroundStatusToUi(status, fallbackQuestion);

          if (status.status === "pending") {
            /*
             * Only while tokens are actually arriving. Keying this on the *setting* instead meant a
             * 150ms poll for the whole pending window — including prep phases (KB search, Proton
             * logs, screenshot prep) that publish no partial text, so the extra ~8 RPCs/sec bought
             * nothing while a game was running.
             */
            const delayMs =
              status.streaming === true
                ? (streamPollMsRef.current?.() ?? BACKGROUND_STREAM_POLL_MS)
                : BACKGROUND_STATUS_POLL_MS;
            checkAgainIn(delayMs);
          }
        } catch (e: unknown) {
          if (!isRequestActive(seq)) return;
          failure = e;
          if (onPollError(e, askedIn)) checkAgainIn(BACKGROUND_STATUS_POLL_MS);
        }
      };

      void pollOnce();
    },
    [applyBackgroundStatusToUi, clearBackgroundPollTimer, isRequestActive, onPollError],
  );

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      askRequestSeqRef.current += 1;
      clearBackgroundPollTimer();
    };
  }, [clearBackgroundPollTimer]);

  return {
    startNextRequest,
    invalidateRequests,
    startBackgroundStatusPolling,
    isRequestActive,
  };
}
