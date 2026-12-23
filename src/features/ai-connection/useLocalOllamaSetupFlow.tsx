/**
 * Title: The local-on-Deck install and update flow
 *
 * Purpose: Everything that runs when a person installs Ollama on the Deck
 * itself or updates it: the press behind "Install Ollama" / "Update AI &
 * models", which runs in place on the tab after one box that asks first (an
 * update: "Update Ollama?" with the size and the sites; on a
 * Deck with no models, whether to also install the starter models; and while
 * Internet downloads are off, the failed line plus the "Turn on internet
 * downloads?" box, which for an update carries the same words), the poll that reads setup progress every 1.5 seconds (faster after a Cancel), and the effect
 * that runs a connection test automatically once a setup finishes cleanly and says "Local Ollama setup complete" once for a run this person started, never for a model pull or a tab built again over an old finish (and, quietly, when a run ends
 * cancelled or failed, since the program may already have been swapped).
 *
 * Used for: OllamaWhereAiRunsSection, only while "Run AI on this Deck" is
 * on — this is the entire "Local Ollama setup" block of that panel.
 *
 * Solves: Keeps the panel's own file shorter by moving the biggest
 * self-contained concern in it out on its own — nothing outside this flow
 * reads or writes the setup status except the panel's own JSX, which still
 * reads `localSetupStatus` directly (it stays a prop of the panel, not of
 * this hook) to draw the job card and the result line.
 *
 * Does not: Own `localSetupStatus` or the derived `localSetupBusy` flag —
 * the panel's own JSX renders the job card and the error line from that
 * state directly, so it stays in the panel and is handed in here as values
 * and a setter. The starter models' words and the call that starts a setup
 * live in localOllamaStarterSet.tsx, shared with Browse models. Cancel and
 * the card's words are ollamaSetupJob.ts's.
 * Does not run the connection test itself; it only unblocks the ref the
 * panel's own onTestConnection is stashed behind.
 *
 * Caution: OllamaWhereAiRunsSection calls this hook right after the mDNS-discovery
 * hook and right before the autostart hook. Keep that slot in the hook call order.
 */
import { useCallback, useEffect, useRef, type MutableRefObject, type RefObject } from "react";
import { toaster } from "@decky/api";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS } from "../../shared/deckyCall";
import type { LocalOllamaSetupStatus } from "./OllamaWhereAiRunsSection.types";
import {
  LOCAL_OLLAMA_SETUP_PROFILE_TIER1_ESSENTIALS,
  LOCAL_OLLAMA_SETUP_PROFILE_UPDATE_INSTALLED,
} from "./OllamaWhereAiRunsSection.constants";
import { startLocalOllamaSetup, starterSetBox, starterSetNotices } from "../models/localOllamaStarterSet";
import { readStarterLeftOut, type StarterLeftOut } from "../models/starterSetLeftOut";
import { rememberReturnWhileBoxOpens } from "../downloads/rememberReturnWhileBoxOpens";
import type { ModalReturnFocusId } from "../../shared/dpad/modalReturnFocusRegistry";
import {
  confirmDownload,
  DOWNLOADS_OFF_FAILED_LINE,
  internetDownloadsAreOff,
  internetDownloadsAreOn,
  timesDownloadsSwitchedOff,
} from "../downloads/downloadNotice";
import { UPDATE_AI_NOTICES, updateOllamaBox } from "../downloads/downloadSites";
import { useRunningJob } from "../downloads/runningJobs";
import { useReadPaceMs } from "../downloads/stoppingPace";
import { OLLAMA_SETUP_JOB } from "./ollamaSetupJob";

/**
 * The "check the Internet downloads permission" failed line outlives the tab: the box it opens
 * rebuilds the tab on close, and a hook ref would be lost with it. Only this one line is kept; every
 * other refusal still lives in the hook, as before.
 */
let heldDownloadsOffLine = false;
/**
 * True while the screen has shown downloads on ever since that line was set (a second refusal in a row): "on" is then
 * no news, and the line stays until downloads have been off and then on again, or until the next press. This tab
 * may see the "off" itself; one done on another tab shows in the count of switches.
 */
let shownOnSinceRefusal = false;
let switchedOffAtRefusal = 0;
/** What the back end said when the reason was first read back over it (null: not read since the refusal). */
let runUnderRefusal: string | null = null;

/** Test-only: forgets that line, so one test's refused press does not open the next test's tab on it. */
export function resetHeldDownloadsOffLineForTests(): void {
  heldDownloadsOffLine = false;
  shownOnSinceRefusal = false;
  runUnderRefusal = null;
}

/**
 * True from the moment a tab saw a real setup or update running until its finish has been told. A box rebuilds the tab
 * (and the tab's refs with it), so the finish notice cannot live in a ref: a run that ended while a box had closed Quick
 * Access is still owed its notice by the next tab, and a status that merely reads "done" (a model pull, or a setup long
 * finished) is owed nothing. A model pull shares the status and says so by its profile, "custom"
 * (ollama_local_setup_rpc.py): its own card already says it is done.
 */
let finishNoticeOwed = false;
const MODEL_PULL_PROFILE = "custom";

/**
 * The starter-models question, the in-place run, the setup poll, and the auto-test-after-done effect. Every hook below must keep its position — React matches hooks by
 * the order they run in.
 */
export function useLocalOllamaSetupFlow({
  ollamaLocalOnDeck,
  localSetupStatus,
  setLocalSetupStatus,
  localSetupBusy,
  setupAutoTestRanRef,
  onTestConnectionRef,
  onSetupDoneRef,
}: {
  ollamaLocalOnDeck: boolean;
  localSetupStatus: LocalOllamaSetupStatus | null;
  setLocalSetupStatus: (v: LocalOllamaSetupStatus | null) => void;
  localSetupBusy: boolean;
  setupAutoTestRanRef: MutableRefObject<boolean>;
  /** Not used here: the setup box is the download notice, which takes the shell's own box hooks. */
  onBeforeDeckyModal: () => void;
  /** Not used here, as above. */
  onCompleteDeckyModalClose: (close: () => void) => void;
  onTestConnectionRef: RefObject<(opts?: { quiet?: boolean }) => Promise<void>>;
  /** Called once when a setup finishes cleanly, so the tab re-reads the autostart line. */
  onSetupDoneRef?: RefObject<() => void>;
}) {
  /*
   * Update AI & models and the first-time Install run right here on the tab, after their box. The
   * line under the button shows the run (OllamaSetupStatusLine.tsx), read from the back end's status.
   * A refused start (downloads off, kids lock, a run already going) leaves the back end's status idle,
   * so the reason is kept here and shown as a failed line until a run starts; the poll would
   * otherwise wipe it 1.5 seconds later. After an earlier run the back end says that run's end instead of idle.
   */
  /* The poll below reads several times a second from a Cancel until the run ends (stoppingPace.ts). */
  const readMs = useReadPaceMs(useRunningJob(OLLAMA_SETUP_JOB)?.stoppingAt);
  const refusalRef = useRef(heldDownloadsOffLine ? DOWNLOADS_OFF_FAILED_LINE : "");
  const setRefusal = (reason: string) => {
    refusalRef.current = reason;
    heldDownloadsOffLine = reason === DOWNLOADS_OFF_FAILED_LINE;
    shownOnSinceRefusal = internetDownloadsAreOn();
    switchedOffAtRefusal = timesDownloadsSwitchedOff();
    runUnderRefusal = null;
  };
  /*
   * True from the press until the back end has answered the start. The tab shows the run at once (a running status
   * before the back end has taken it), and a poll answering in between still reads the run before (idle, or the last
   * run's end) and would take the job card away under the ring for a moment; until then such an answer waits. At most
   * as long as the start's own deadline (15 seconds), so a start whose answer is lost cannot hold the poll for ever.
   */
  const startingUntilRef = useRef(0);

  const runLocalSetupInPlace = useCallback(
    (
      profile: typeof LOCAL_OLLAMA_SETUP_PROFILE_UPDATE_INSTALLED,
      returnId: ModalReturnFocusId,
      opts?: { offerStarterModels?: boolean; installedModels?: readonly string[] }
    ) => {
      if (localSetupBusy) return;
      void (async () => {
        // A Deck with no models: one box asks whether to also install the starter models. Cancel (or B)
        // installs the engine only, as before.
        let chosen: string = profile;
        let leaveOut: StarterLeftOut[] = [];
        if (!opts?.offerStarterModels) {
          // Update asks first, every time ("Update Ollama?", the size, the sites). With downloads off the one box
          // is "Turn on internet downloads?" with the same words, and its yes turns them on and starts the update:
          // say so on the tab AND ask, as the Install buttons do. The note that returns the ring here is armed only
          // because this box really opens (it is not left behind under the parental lock).
          const off = internetDownloadsAreOff();
          if (off) {
            setRefusal(DOWNLOADS_OFF_FAILED_LINE);
            setLocalSetupStatus({ phase: "failed", stage: "", profile, error: DOWNLOADS_OFF_FAILED_LINE, done: true });
          }
          const go = await rememberReturnWhileBoxOpens(returnId, () =>
            confirmDownload(UPDATE_AI_NOTICES, updateOllamaBox(opts?.installedModels ?? [], off))
          );
          if (!go) return;
        }
        if (opts?.offerStarterModels) {
          // With downloads off this box reads "Turn on internet downloads?" and Cancel installs nothing:
          // nothing starts and the status line stays as it was.
          // What the person left out on the first-time setup stays out here too, and the box says so.
          const askedToTurnOn = internetDownloadsAreOff();
          const leftOut = readStarterLeftOut();
          const wantsStarter = await rememberReturnWhileBoxOpens(returnId, () =>
            confirmDownload(starterSetNotices({ withOllama: true, leftOut }), starterSetBox(true, askedToTurnOn, leftOut))
          );
          if (!wantsStarter && askedToTurnOn) return;
          if (wantsStarter) {
            chosen = LOCAL_OLLAMA_SETUP_PROFILE_TIER1_ESSENTIALS;
            leaveOut = leftOut;
          }
        }
        setRefusal("");
        setupAutoTestRanRef.current = false;
        startingUntilRef.current = Date.now() + 15000;
        let ownFirst = true;
        const heard = (st: LocalOllamaSetupStatus) => {
          // The first status is the tab's own "running" before the back end answered; the next is the answer.
          if (!ownFirst) {
            startingUntilRef.current = 0;
            // The back end took the run (running, or already done): a box opened before this press closed Quick Access,
            // so this tab may be gone before its effect sees the run; its finish is owed a notice all the same. A refused
            // start answers failed (localOllamaStarterSet.tsx) and owes nothing.
            if ((st.phase === "running" || st.phase === "done") && st.profile !== MODEL_PULL_PROFILE) finishNoticeOwed = true;
          }
          ownFirst = false;
          setLocalSetupStatus(st);
        };
        startLocalOllamaSetup(chosen, heard, setRefusal, leaveOut);
      })();
    },
    [localSetupBusy]
  );

  useEffect(() => {
    if (!ollamaLocalOnDeck) {
      setLocalSetupStatus(null);
      setupAutoTestRanRef.current = false;
      return;
    }
    let id: number | undefined;
    const poll = () => {
      void callDeckyWithTimeout<[], LocalOllamaSetupStatus>(
        "get_local_ollama_setup_status",
        [],
        DECKY_RPC_TIMEOUT_MS
      )
        .then((st) => {
          if (st.phase === "running") startingUntilRef.current = 0;
          else if (Date.now() < startingUntilRef.current) return;
          // A second refusal can answer after a box's close has rebuilt the tab: the held line is this tab's to show too.
          if (heldDownloadsOffLine) refusalRef.current = DOWNLOADS_OFF_FAILED_LINE;
          if (st.phase === "running") setRefusal("");
          else if (refusalRef.current) {
            // A refused start leaves the back end saying what it said before: idle, or the end of an earlier run.
            // A different end than the first one read since the refusal is a newer run's.
            const said = JSON.stringify([st.phase, st.profile, st.error, st.result_line, st.pull_tags]);
            runUnderRefusal ??= said;
            if (said !== runUnderRefusal) setRefusal("");
            else if (heldDownloadsOffLine) {
              // Downloads were allowed again, here or elsewhere (the Permissions tab): the old reason no longer applies.
              if (!internetDownloadsAreOn()) shownOnSinceRefusal = false;
              else if (!shownOnSinceRefusal || timesDownloadsSwitchedOff() !== switchedOffAtRefusal) setRefusal("");
            }
          }
          setLocalSetupStatus(
            refusalRef.current
              ? { phase: "failed", stage: "", profile: "", error: refusalRef.current, done: true }
              : st
          );
        })
        .catch(() => {});
    };
    poll();
    id = window.setInterval(poll, readMs);
    return () => window.clearInterval(id);
  }, [ollamaLocalOnDeck, readMs]);

  /*
   * A run this tab saw going. When it ends any way but a clean finish (cancelled, or failed part way) the
   * program file may already be swapped and the server restarted (a Cancel can come after
   * the swap, as when 0.40.9 became 0.40.16 on the Deck), so the version line is read again, quietly, once.
   */
  const sawRunRef = useRef(false);

  useEffect(() => {
    if (!ollamaLocalOnDeck || !localSetupStatus) return;
    if (localSetupStatus.phase === "running") {
      setupAutoTestRanRef.current = false;
      sawRunRef.current = true;
      finishNoticeOwed = localSetupStatus.profile !== MODEL_PULL_PROFILE;
      return;
    }
    // The note is for a setup or update only: any other end, or a finished model pull, clears it.
    const isPull = localSetupStatus.profile === MODEL_PULL_PROFILE;
    if (localSetupStatus.phase !== "done" || isPull) finishNoticeOwed = false;
    if (sawRunRef.current && localSetupStatus.phase !== "done" && localSetupStatus.phase !== "idle") {
      sawRunRef.current = false;
      void onTestConnectionRef.current({ quiet: true });
      return;
    }
    if (localSetupStatus.phase === "done" && localSetupStatus.done !== false && !setupAutoTestRanRef.current && !(localSetupStatus.error ?? "").trim()) {
      setupAutoTestRanRef.current = true;
      const watched = sawRunRef.current;
      const owed = finishNoticeOwed;
      sawRunRef.current = false;
      finishNoticeOwed = false;
      // A custom pull joins the saved try order in the back end, where the download ends
      // (ollama_local_setup_rpc). The notice is for a setup or update this person started, once per run.
      if (owed) {
        toaster.toast({
          title: "Local Ollama setup complete",
          body: "Running connection test.",
          duration: 4000,
        });
      }
      onSetupDoneRef?.current?.();
      // A tab built over an old finish that it did not watch tests quietly: the loud test blanks the connection
      // line to "Checking" on every open.
      if (owed || watched) void onTestConnectionRef.current();
      else void onTestConnectionRef.current({ quiet: true });
    }
  }, [ollamaLocalOnDeck, localSetupStatus]);

  return { runLocalSetupInPlace };
}
