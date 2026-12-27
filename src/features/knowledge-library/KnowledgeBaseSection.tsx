/**
 * Title: Knowledge base section
 *
 * Purpose: The "Knowledge base" panel on the AI tab. A
 * toggle turns on grounding Strategy and troubleshooting answers with a
 * downloaded set of offline strategy cards; below it, a status line and a
 * button that reads Download or Update depending on what is already
 * installed, next to Remove (once something is installed). While a download
 * runs, one job card (downloads/JobCard.tsx) stands in for
 * both buttons, with the download's progress, the sites it comes from and
 * Cancel; the bar at the bottom of the panel shows the same download whenever
 * the card is out of sight. Starting a fresh download first opens a
 * small picker for internal storage or an SD card. Under them, only while
 * the person has ranked notes lower with a thumbs-down, a "Lowered notes: N"
 * row with a Clear button that takes every mark back.
 *
 * Used for: OllamaTab, directly below the connection section.
 *
 * Solves: One place for every knowledge-base action — download, update,
 * cancel, remove, and picking where it lives on disk — with its own D-pad
 * path in and out.
 *
 * Does not: Actually use the knowledge base when answering a question —
 * that is knowledge_base_service on the Python side. This file only
 * installs, updates, and removes the corpus on disk.
 *
 * How it works:
 *
 *     ┌─ Knowledge base ──────────────────────────────┐
 *     │ [ Use the knowledge base ]    toggle            │
 *     │ status: Installed vX / Not installed             │
 *     │   (+ nomic-embed-text hint/button when needed)   │
 *     │ [ Download / Update ]   [ Remove ]               │  <- two-button row, or one job card
 *     │ Lowered notes: N                     [ Clear ]   │  <- only when N > 0
 *     └────────────────────────────────────────────────────┘
 *
 * 1. refreshStatus() polls the backend for corpus status once on mount and
 *    whenever ragCorpusVersion changes, then again every 1.5 seconds while
 *    a download is running, stopping itself once the backend reports
 *    done, failed, or cancelled. With vectors installed and nothing
 *    running, it also re-reads every 10 seconds so the nomic hint follows
 *    a model removed or added outside this screen.
 * 2. Toggling "Use the knowledge base" only flips the setting — it does
 *    not start a download by itself.
 * 3. Pressing the primary button calls openStoragePicker() when nothing is
 *    installed yet (choose internal storage or an SD card, then
 *    startDownload()), or runUpdate() once a corpus is already installed.
 * 4. The second button slot is Remove (confirmRemove(), which asks first) once
 *    something is installed, else nothing. While a download runs the whole row
 *    gives way to the job card (knowledgeLibraryJob.ts keeps it in step with
 *    the back end, wherever the person is), whose Cancel is the one stop and
 *    asks the back end to stop the download through runningJobs.ts.
 * 5. An optional nomic-embed-text hint appears once the corpus is
 *    installed and vectorized but the embedding model is not yet on the
 *    Ask host; pullNomicEmbed() only offers a one-press fix when Ask is
 *    routed to this Deck's own Ollama, since the pull command always
 *    targets this Deck.
 * 6. A fresh install (never an Update) that lands with the embed model
 *    still missing on this Deck's own Ollama is asked about once, with a
 *    confirm box (Download / Cancel) — never a silent gap, and
 *    never on its own. Skipped the same way the standing hint is when Ask
 *    is routed elsewhere.
 * 7. refreshStatus() also reads how many notes and tips hold a thumbs-down
 *    mark. The row and its Clear box live in KbLoweredNotesRow.tsx:
 *    Clear asks first, then empties the marks; the row goes, and every copy
 *    of this section on screen re-reads the count, because the box closing
 *    rebuilds the tab.
 *
 * Gotchas:
 * - The version shown prefers whatever the status poll just reported over
 *   the version this component mounted with, because nothing re-reads
 *   settings.json into the frontend after an update finishes — the
 *   ragCorpusVersion prop alone would go stale the moment Update succeeds.
 * - A failed press is said under the buttons in plain words with the real error
 *   small below, and kept in kbFailure.ts: the copy that pressed may be gone.
 * - A cancelled download still leaves the backend's error field set (it is
 *   just the text of the exception that unwound the transfer), so a
 *   cancellation gets its own neutral message instead of showing red as if
 *   something failed.
 * - Down from the toggle has to check whether the nomic hint's button is
 *   showing before falling through to the action row — otherwise the
 *   D-pad would skip straight over that button to Download/Update.
 */
import { isHttpsOllamaAddress } from "../ai-connection/ollamaAddress";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button, Focusable, PanelSection, PanelSectionRow, showModal } from "@decky/ui";
import { toaster } from "@decky/api";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS, formatDeckyRpcError } from "../../shared/deckyCall";
import { tryMoveUpWithPanelScroll } from "../../shared/dpad/settingsPanelScroll";
import { getUiDocument } from "../../shared/dpad/uiDocument";
import { isCallTimeout } from "../../shared/failureWords";
import { useHandRingOnGone } from "../../shared/dpad/useHandRingOnGone";
import { rememberReturnWhileBoxOpens } from "../downloads/rememberReturnWhileBoxOpens";
import { JobCard } from "../downloads/JobCard";
import { runningJob, useRunningJob } from "../downloads/runningJobs";
import { helpAttributes } from "../folded-tabs/useHelpStrip";
import { KbLibraryResultLines } from "./KbLibraryResultLines";
import {
  beginKbLibraryJob,
  KB_LIBRARY_JOB,
  kbLibraryDoneSentence,
  kbLibraryJobAccepted,
  kbLibraryJobRefused,
  noteKbLibraryStatus,
  resetKbLibraryJobForTests,
  resumeKbLibraryJob,
  useKbLibraryJobReader,
} from "./knowledgeLibraryJob";
import {
  addKbDownloadListener,
  kbDownloadLikelyInFlight,
  resetKbDownloadMarkerForTests,
  setKbDownloadMarker,
} from "./kbDownloadMarker";
import {
  addKbLibraryListener,
  expectKbInstall,
  noteKbStatusRead,
  resetKbLibrarySignalForTests,
} from "./kbLibrarySignal";
import { kbRemovalInFlight, removeKbLibrary } from "./kbRemoval";
import {
  clearKbFailure,
  KB_MODEL_NOT_DOWNLOADED,
  KB_NOT_CHECKED,
  KB_NOT_DOWNLOADED,
  KB_NOT_UPDATED,
  noteKbFailure,
  resetKbFailureForTests,
  useKbFailure,
} from "./kbFailure";
import { confirmDownload } from "../downloads/downloadNotice";
import { KNOWLEDGE_LIBRARY_NOTICES, MEANING_SEARCH_MODEL_NOTICE } from "../downloads/downloadSites";
import { SETTINGS_GLASS_BTN, SETTINGS_GLASS_BTN_DANGER } from "../../styles/settingsGlassButton";
import { TwoButtonConfirmModal } from "../../shared/TwoButtonConfirmModal";
import { KnowledgeBaseButtonLabel } from "./KnowledgeBaseButtonLabel";
import { RagCorpusStoragePickerModal, type RagStorageOption } from "./RagCorpusStoragePickerModal";
import { whatIsInside } from "./whatIsInside";
import { DownloadArrowIcon, RefreshArrowIcon, TrashBinIcon } from "../../shared/icons/icons";
import {
  clearModalReturnFocus,
  registerModalReturnFocusOwner,
  rememberModalReturnFocus,
} from "../../shared/dpad/modalReturnFocusRegistry";
import { takeStopInTabBody } from "../../shared/dpad/takeStopInTabBody";
import { focusInTabBody } from "../../shared/dpad/useTabBodyFocusScroll";
import { textPx } from "../../styles/textPx";
import { DenseSwitchRow } from "../folded-tabs/DenseRow";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";
import { OLLAMA_ROW_HELP } from "../ai-connection/ollamaTabFolds";
import { countLoweredNotes } from "./demoteNoteApi";
import { KbLoweredNotesRow, onLoweredNotesCleared, openClearLoweredNotesBox } from "./KbLoweredNotesRow";

type RagCorpusStatus = {
  phase?: string;
  stage?: string;
  progress_pct?: number;
  bytes_downloaded?: number;
  bytes_total?: number;
  error?: string;
  done?: boolean;
  installed?: boolean;
  corpus_path?: string;
  corpus_version?: string;
  /** Games and sections in the installed file; absent when the file could not be read. */
  game_count?: number;
  section_count?: number;
  use_local_knowledge_base?: boolean;
  embeddings_populated?: boolean;
  embed_model_available?: boolean;
  log_tail?: string[];
  storage_options?: {
    internal?: RagStorageOption;
    sd_card?: RagStorageOption | null;
  };
};

type RagUpdateResult = {
  ok?: boolean;
  updated?: boolean;
  outcome?: string;
  version?: string;
  remote_version?: string;
  error?: string;
  reason?: string;
};

/**
 * What the last Update press found, shown in the row's own status text. "downloading" is
 * only drawn while the download runs; the Installed line carries the new version after.
 */
type UpdateNote = { kind: "checking" | "current" | "downloading"; text: string };

type Props = {
  useLocalKnowledgeBase: boolean;
  setUseLocalKnowledgeBase: (v: boolean) => void;
  ragCorpusVersion: string;
  ollamaIp: string;
  /**
   * Whether Ask routes to the Deck's own Ollama. `pull_ollama_models` always pulls to this
   * Deck and takes no host, so the Pull button can only fix the missing model when the
   * embed host *is* the Deck. Routing to a LAN box makes the button a no-op on the wrong
   * machine, so we explain instead of offering it.
   */
  ollamaLocalOnDeck: boolean;
  onBeforeDeckyModal: () => void;
  onCompleteDeckyModalClose: (close: () => void) => void;
  toggleHostRef?: React.RefObject<HTMLDivElement | null>;
  downloadBtnRef?: React.RefObject<HTMLButtonElement | null>;
  removeBtnRef?: React.RefObject<HTMLButtonElement | null>;
  /**
   * Cancel shares the action row's second slot with Remove and only exists while a
   * download runs. The parent needs its own handle because both other buttons are
   * disabled then, so a ref to either one focuses nothing.
   */
  cancelBtnRef?: React.RefObject<HTMLButtonElement | null>;
  /** The "Lowered notes" row's Clear button, for Up from the Waiting and memory line (only while the row shows). */
  loweredClearBtnRef?: React.RefObject<HTMLButtonElement | null>;
  /** Up from the switch: in the folded AI tab, the section's own line. */
  onMoveUpToConnection?: () => boolean;
};

const KB_UNAVAILABLE_SESSION_KEY = "bonsai_kb_unavailable_warned";
const KB_FAILURE_TOAST_KEY = "bonsai_kb_failure_toast";
const KB_NOMIC_HINT_SESSION_KEY = "bonsai_kb_nomic_hint_warned";
/**
 * How long the screen waits for Update's check. The back end tries 2 mirrors
 * (MANIFEST_MIRROR_COUNT) for up to 60 s each (MANIFEST_FETCH_TIMEOUT_S, in
 * rag_corpus_download_service.py) = 120 s worst case; this adds 30 s of margin.
 * tests/test_rag_update_deadline.py fails if the two drift apart.
 */
const RAG_UPDATE_RPC_TIMEOUT_MS = 150_000;
/** Shared row height so Update (long label) and Remove match on Deck (stretch alone fails on Decky Button). */
const KB_ACTION_ROW_MIN_HEIGHT = 44;

/*
 * A download outlives the component that started it. Closing the storage picker is a Decky modal
 * close, which remounts the tab's content: `downloadBusy`, and the poll it drives, die with the old
 * instance while the download runs on, and the new instance's one mount-time status read comes before
 * the download finishes, so the section would read "Not installed" long after the library was
 * installed. The marker that lets a remounted section pick the poll back up lives at module scope in
 * kbDownloadMarker.ts, which also tells copies that mounted before the download started; it clears when
 * a poll sees the download end.
 */

/**
 * Set the instant a fresh install (never an Update — that starts already installed) is
 * accepted; consumed the first time that download's completion is seen, whichever
 * component instance is mounted then. Module scope for the same reason
 * the download marker is: picking a storage location closes a Decky modal, which
 * remounts this section, so a component-local ref would forget the download was ever
 * a fresh install and the ask would never fire.
 */
let kbInstallNomicOfferPending = false;

/*
 * The meaning-search model's pull outlives this section for the same reason a download does: the
 * offer's Download closes a Decky modal, which remounts the section. The new copy would read "missing"
 * once on mount and never look again, so the hint would stay on the open tab for over a minute after
 * the model landed. Module scope lets a remounted copy keep
 * polling; cleared when a poll sees the model, or after the window so a failed pull cannot poll
 * forever.
 */
let kbNomicPullStartedAtMs: number | null = null;
const KB_NOMIC_PULL_RESUME_WINDOW_MS = 15 * 60 * 1000;

/*
 * How often an open, idle section re-reads status. The meaning-search model can be removed (or
 * added) outside this screen -- a shell `ollama rm`, another tool -- and a status read only on
 * open would leave the hint missing until the tab was reopened. The back
 * end remembers "is the model there" for up to 30 s, so the hint shows within about 40 s.
 */
export const KB_STATUS_IDLE_RECHECK_MS = 10 * 1000;

function kbNomicPullLikelyInFlight(): boolean {
  return kbNomicPullStartedAtMs != null && Date.now() - kbNomicPullStartedAtMs < KB_NOMIC_PULL_RESUME_WINDOW_MS;
}

/** Test seam: forget any in-flight marker between tests. */
export function resetKbDownloadInFlightForTests(): void {
  resetKbLibraryJobForTests();
  resetKbDownloadMarkerForTests();
  resetKbLibrarySignalForTests();
  resetKbFailureForTests();
  kbInstallNomicOfferPending = false;
  kbNomicPullStartedAtMs = null;
}

const deckNav = (handlers: Record<string, () => boolean | void>) =>
  handlers as unknown as Record<string, unknown>;

/**
 * The whole panel. See "How it works" above for the flow.
 *
 * In: whether the knowledge base is on and a setter for it, the corpus
 * version the caller last knew about, the Ollama host address and whether
 * it is this Deck's own local Ollama, callbacks for nested-modal focus
 * handoff, and a handful of optional refs/Up-Down callbacks so neighbouring
 * sections can hand the D-pad in and out cleanly.
 * Out: the panel section described above.
 *
 * What can go wrong: every backend call here (download, update, cancel,
 * remove, the nomic pull) is wrapped so a failure shows a toast and clears
 * its own busy flag rather than leaving a button stuck disabled forever.
 */
export const KnowledgeBaseSection: React.FC<Props> = ({
  useLocalKnowledgeBase,
  setUseLocalKnowledgeBase,
  ragCorpusVersion,
  ollamaIp,
  ollamaLocalOnDeck,
  onBeforeDeckyModal,
  onCompleteDeckyModalClose,
  toggleHostRef,
  downloadBtnRef: downloadBtnRefProp,
  removeBtnRef: removeBtnRefProp,
  cancelBtnRef: cancelBtnRefProp,
  loweredClearBtnRef,
  onMoveUpToConnection,
}) => {
  const [status, setStatus] = useState<RagCorpusStatus | null>(null);
  const [downloadBusy, setDownloadBusy] = useState(kbDownloadLikelyInFlight);
  /* The running download as the job card shows it (knowledgeLibraryJob.ts); it outlives this copy of the section. */
  const job = useRunningJob(KB_LIBRARY_JOB);
  const readMs = useKbLibraryJobReader(downloadBusy);
  /* A copy built while a download it did not start goes on (a box closing rebuilt the tab) shows the card at once. */
  useLayoutEffect(() => {
    if (kbDownloadLikelyInFlight() && !runningJob(KB_LIBRARY_JOB)) resumeKbLibraryJob(Boolean(ragCorpusVersion));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as the copy is built
  }, []);
  const [updateNote, setUpdateNote] = useState<UpdateNote | null>(null);
  const pressFailure = useKbFailure();
  const [nomicPullBusy, setNomicPullBusy] = useState(kbNomicPullLikelyInFlight);
  /** How many notes and tips hold a thumbs-down mark; the "Lowered notes" row shows only above 0. */
  const [loweredCount, setLoweredCount] = useState(0);
  /** Set once a pull is accepted (by this copy or one before a remount); polls status until the model shows up. */
  const [nomicPullStarted, setNomicPullStarted] = useState(kbNomicPullLikelyInFlight);
  const primaryBtnRefLocal = useRef<HTMLButtonElement | null>(null);
  const removeBtnRef = useRef<HTMLButtonElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const nomicBtnRef = useRef<HTMLButtonElement | null>(null);
  /** Steam's nav node for the Download/Update row: the one approved way to move the ring into it. */
  const actionRowNavRef = useRef<{ TakeFocus?: (gamepad?: boolean) => unknown } | null>(null);
  const toggleHostRefLocal = useRef<HTMLDivElement | null>(null);
  const toggleHost = toggleHostRef ?? toggleHostRefLocal;

  const focusPrimaryBtn = useCallback(() => {
    if (downloadBtnRefProp?.current) focusInTabBody(downloadBtnRefProp.current);
    if (primaryBtnRefLocal.current) focusInTabBody(primaryBtnRefLocal.current);
    return true;
  }, [downloadBtnRefProp]);

  /** Steam's node for the job card's Cancel: the card's own moves are a transfer onto it. */
  const cancelNavRef = useRef<{ TakeFocus?: (gamepad?: boolean) => unknown } | null>(null);
  /** The ring onto the card's Cancel: Steam's transfer first, then the button's own focus if that did not land it. */
  const takeCancel = useCallback((): boolean => {
    const el = cancelBtnRef.current;
    if (!el) return false;
    if (!takeStopInTabBody(cancelNavRef, el)) focusInTabBody(el);
    return true;
  }, []);

  const focusNomicBtn = useCallback((): boolean => {
    if (nomicBtnRef.current) focusInTabBody(nomicBtnRef.current);
    return Boolean(nomicBtnRef.current);
  }, []);

  /**
   * The meaning-search Pull button vanishes once the model lands, with the ring on it when the player
   * has not moved, and nothing held the ring afterwards (roadmap-details.md, Flow L10 findings). The
   * ring goes to the button below it: Steam's own transfer into the action row first, then that
   * button's own focus if the transfer did not land it.
   */
  const takePrimaryBtn = useCallback(() => {
    // Steam may stamp its ring on the wrapper around the button rather than the button itself.
    const primary = primaryBtnRefLocal.current;
    const marked = primary?.closest<HTMLElement>(".bonsai-settings-focus-btn-host") ?? primary;
    if (!primary || !marked || !takeStopInTabBody(actionRowNavRef, primary, marked)) focusPrimaryBtn();
  }, [focusPrimaryBtn]);
  const nomicHostRef = useHandRingOnGone(takePrimaryBtn);
  /* The press swaps the buttons for the card: a ring on Download / Update goes to the card's Cancel (on the same press). */
  const primaryRowRef = useHandRingOnGone(() => void takeCancel());
  /* The download ends and the card goes: a ring on Cancel goes back to Download / Update. */
  const cancelRowRef = useHandRingOnGone(takePrimaryBtn);
  /* The library goes and Remove with it: a ring on Remove goes to the button left in its row. A closed panel is left alone. */
  const removeHostRef = useHandRingOnGone(() => {
    if (getUiDocument().visibilityState !== "hidden") takePrimaryBtn();
  });

  /**
   * Down from the toggle: while a download runs the job card stands in for the buttons, so its Cancel is the only
   * stop the row has.
   */
  const focusActionRow = useCallback((): boolean => {
    if (job && takeCancel()) return true;
    return focusPrimaryBtn();
  }, [job, takeCancel, focusPrimaryBtn]);

  /** Down from the toggle: the nomic pull button sits between it and the action row
   * whenever the hint is showing, so it must be offered focus first. */
  const focusBelowToggle = useCallback(
    (showNomic: boolean): boolean => {
      if (showNomic && focusNomicBtn()) return true;
      return focusActionRow();
    },
    [focusActionRow, focusNomicBtn],
  );

  const handleMoveUpFromToggle = useCallback((): boolean => {
    return onMoveUpToConnection?.() || tryMoveUpWithPanelScroll(toggleHost.current);
  }, [onMoveUpToConnection, toggleHost]);

  const readLoweredCount = useCallback(() => {
    void countLoweredNotes().then((n) => setLoweredCount(n ?? 0));
  }, []);
  useEffect(() => onLoweredNotesCleared(readLoweredCount), [readLoweredCount]);

  const refreshStatus = useCallback(async () => {
    readLoweredCount();
    try {
      const st = await callDeckyWithTimeout<
        [{ pc_ip: string }],
        RagCorpusStatus
      >(
        "get_rag_corpus_status",
        [{ pc_ip: ollamaIp.trim() }],
        DECKY_RPC_TIMEOUT_MS,
      );
      setStatus(st);
      noteKbStatusRead(st);
      noteKbLibraryStatus(st);
      // A download already running on the back end (started before a remount) still gets polled.
      if (st?.phase === "running" && !st.done) setDownloadBusy(true);
      if (
        useLocalKnowledgeBase &&
        st &&
        !st.installed &&
        !sessionStorage.getItem(KB_UNAVAILABLE_SESSION_KEY)
      ) {
        sessionStorage.setItem(KB_UNAVAILABLE_SESSION_KEY, "1");
        toaster.toast({
          title: "Knowledge base unavailable",
          body: "Answers get nothing from the knowledge base until you download it or turn off Use the knowledge base.",
          duration: 6000,
        });
      }
      if (
        useLocalKnowledgeBase &&
        st?.installed &&
        st.embeddings_populated &&
        st.embed_model_available === false &&
        !sessionStorage.getItem(KB_NOMIC_HINT_SESSION_KEY)
      ) {
        sessionStorage.setItem(KB_NOMIC_HINT_SESSION_KEY, "1");
        toaster.toast({
          title: "Keyword + meaning search",
          body: "Pull nomic-embed-text below for better strategy retrieval.",
          duration: 8000,
        });
      }
      return st;
    } catch {
      setStatus(null);
      return null;
    }
  }, [useLocalKnowledgeBase, ollamaIp, readLoweredCount]);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus, ragCorpusVersion]);

  /*
   * The library was removed or put back (here, or by the copy of this section that pressed the button before
   * a box closed and rebuilt the tab): the switch follows what the back end saved, off after Remove and on
   * after an install. The setter and the status read are kept in a ref so the listener is added once per mount.
   */
  const whenLibraryChangesRef = useRef<(on: boolean) => void>(() => {});
  whenLibraryChangesRef.current = (on) => {
    setUseLocalKnowledgeBase(on);
    if (!on) {
      setUpdateNote(null);
      // The buttons follow the status, so mark it removed now, in the same update as the
      // "Removing the library…" line going; the status read below only confirms it.
      setStatus((prev) => (prev ? { ...prev, installed: false } : prev));
      void refreshStatus();
    }
  };
  useEffect(() => addKbLibraryListener((change) => whenLibraryChangesRef.current(change.installed)), []);

  useEffect(() => {
    const onDownloadChange = (running: boolean) => {
      setDownloadBusy(running);
      if (running) void refreshStatus();
    };
    return addKbDownloadListener(onDownloadChange);
  }, [refreshStatus]);

  useEffect(() => {
    if (!downloadBusy) return;
    const id = window.setInterval(() => {
      void callDeckyWithTimeout<[{ pc_ip: string }], RagCorpusStatus>(
        "get_rag_corpus_status",
        [{ pc_ip: ollamaIp.trim() }],
        DECKY_RPC_TIMEOUT_MS,
      )
        .then((st) => {
          setStatus(st);
          noteKbStatusRead(st);
          noteKbLibraryStatus(st);
          if (st?.phase === "failed" && (st.error ?? "").trim()) {
            const errKey = `${st.error}|${st.stage ?? ""}`;
            if (sessionStorage.getItem(KB_FAILURE_TOAST_KEY) !== errKey) {
              sessionStorage.setItem(KB_FAILURE_TOAST_KEY, errKey);
              toaster.toast({
                title: "Knowledge base download failed",
                body: st.installed ? KB_NOT_UPDATED : KB_NOT_DOWNLOADED,
                duration: 12000,
              });
            }
          }
          if (st?.done || st?.phase === "failed" || st?.phase === "done" || st?.phase === "cancelled") {
            setKbDownloadMarker(null);
            setDownloadBusy(false);
            void refreshStatus();
          }
        })
        // A read that fails is not the download ending: the card stays and the next read tries again.
        .catch(() => {});
    }, readMs);
    return () => window.clearInterval(id);
  }, [downloadBusy, refreshStatus, ollamaIp, readMs]);

  /** The download ending clears an Update's "downloading" note (a later fresh download must not reuse it). */
  useEffect(() => {
    if (downloadBusy) return;
    setUpdateNote((n) => (n?.kind === "downloading" ? null : n));
  }, [downloadBusy]);

  /**
   * A pull happens in the setup service, which reports nothing back here. Poll the status
   * that already knows the answer -- `embed_model_available` flips true once the model is
   * on the Ask host -- so the button stops saying "Pulling…" on its own rather than
   * stranding the user at a disabled control with no end state.
   */
  useEffect(() => {
    if (!nomicPullStarted) return;
    const id = window.setInterval(() => {
      void refreshStatus().then((st) => {
        if (st?.embed_model_available === true || !kbNomicPullLikelyInFlight()) {
          kbNomicPullStartedAtMs = null;
          setNomicPullStarted(false);
          setNomicPullBusy(false);
        }
      });
    }, 4000);
    return () => window.clearInterval(id);
  }, [nomicPullStarted, refreshStatus]);

  /*
   * While the tab sits open with nothing running, re-read status now and then, so a hint that
   * starts to apply (the meaning-search model removed outside this screen) shows without
   * leaving the tab. Only when the hint could matter at all: knowledge base on, installed, with
   * baked vectors. A download or a pull already polls faster on its own.
   */
  const idleRecheckApplies =
    useLocalKnowledgeBase && status?.installed === true && status.embeddings_populated === true;
  useEffect(() => {
    if (!idleRecheckApplies || downloadBusy || nomicPullStarted) return;
    const id = window.setInterval(() => void refreshStatus(), KB_STATUS_IDLE_RECHECK_MS);
    return () => window.clearInterval(id);
  }, [idleRecheckApplies, downloadBusy, nomicPullStarted, refreshStatus]);

  const startDownload = async (installPath: string, storage: string) => {
    if (!(await confirmDownload(KNOWLEDGE_LIBRARY_NOTICES))) return;
    clearKbFailure();
    setKbDownloadMarker(Date.now());
    expectKbInstall();
    setDownloadBusy(true);
    beginKbLibraryJob(false);
    try {
      const out = await callDeckyWithTimeout<
        [{ install_path: string; storage: string }],
        { accepted?: boolean; reason?: string }
      >("start_rag_corpus_download", [{ install_path: installPath, storage }], 15000);
      if (!out?.accepted) {
        kbLibraryJobRefused();
        setKbDownloadMarker(null);
        setDownloadBusy(false);
        noteKbFailure(KB_NOT_DOWNLOADED, out?.reason ?? "");
        toaster.toast({
          title: "Download not started",
          body: out?.reason ?? "Could not start the knowledge base download.",
          duration: 8000,
        });
        return;
      }
      kbLibraryJobAccepted();
      toaster.toast({
        title: "Downloading the knowledge base",
        body: "A small download, it should finish quickly.",
        duration: 6000,
      });
      // Only a fresh install (this branch) offers the meaning-search model once it
      // lands; an Update starts already installed and never sets this.
      kbInstallNomicOfferPending = true;
    } catch (e: unknown) {
      kbLibraryJobRefused();
      setKbDownloadMarker(null);
      setDownloadBusy(false);
      noteKbFailure(KB_NOT_DOWNLOADED, formatDeckyRpcError(e));
      toaster.toast({ title: "Download failed", body: KB_NOT_DOWNLOADED, duration: 8000 });
    }
  };

  /**
   * Explicit, user-pressed pull — never automatic. pull_ollama_models only pulls onto
   * this Deck's own local Ollama (gated server-side on "Ollama on this Deck"); a LAN/PC
   * Ollama host can't be pulled onto remotely, so that case surfaces as a plain rejection
   * reason rather than a client-side pre-check duplicating the server's gate.
   */
  const pullNomicEmbed = () => {
    if (nomicPullBusy) return;
    // Cancel / B return to this button; Download to the library's own button (this one turns into
    // a disabled "Starting..." and cannot take the ring).
    void rememberReturnWhileBoxOpens(
      "kb-nomic-pull",
      () => confirmDownload([MEANING_SEARCH_MODEL_NOTICE]),
      "kb-download",
    ).then((go) => {
      if (go) startNomicPull();
    });
  };

  const startNomicPull = () => {
    clearKbFailure();
    setNomicPullBusy(true);
    void callDeckyWithTimeout<[string[]], { accepted?: boolean; reason?: string }>(
      "pull_ollama_models",
      [["nomic-embed-text"]],
      DECKY_RPC_TIMEOUT_MS,
    )
      .then((out) => {
        if (out?.accepted) {
          // Leave the button disabled and reading "Pulling…". The pull runs in the model
          // setup service, not here, so resolving this RPC only means it was accepted --
          // clearing busy now made the button snap back to "Pull nomic-embed-text" a
          // moment after pressing it, which reads as "nothing happened". The poll below
          // clears it for real: once the model lands, embed_model_available flips true
          // and the whole hint unmounts.
          kbNomicPullStartedAtMs = Date.now();
          setNomicPullStarted(true);
          toaster.toast({
            title: "Pulling nomic-embed-text",
            body: "Watch progress under AI and models.",
            duration: 6000,
          });
          return;
        }
        setNomicPullBusy(false);
        noteKbFailure(KB_MODEL_NOT_DOWNLOADED, out?.reason ?? "");
        toaster.toast({
          title: "Pull not started",
          body: out?.reason ?? "Setup busy, or Ollama isn't running on this Deck.",
          duration: 8000,
        });
      })
      .catch((e) => {
        setNomicPullBusy(false);
        noteKbFailure(KB_MODEL_NOT_DOWNLOADED, formatDeckyRpcError(e));
        toaster.toast({ title: "Pull failed", body: KB_MODEL_NOT_DOWNLOADED, duration: 8000 });
      });
  };

  /**
   * A fresh install that finishes with the meaning-search model still missing on this
   * Deck's own Ollama gets asked once, right here — never a silent gap. Reuses the same
   * pull call and status poll as the standing hint's own button, so a failed pull shows
   * the same message either way. Skipped when Ask is routed to another computer's own
   * Ollama: `pull_ollama_models` only ever pulls onto this Deck, so offering it there
   * would install the model on the wrong machine — the standing hint's own wording for
   * that case already explains it, and stays exactly as it was.
   */
  useEffect(() => {
    if (downloadBusy) return;
    if (!kbInstallNomicOfferPending) return;
    kbInstallNomicOfferPending = false;
    if (!status?.installed) return;
    if (!ollamaLocalOnDeck) return;
    if (status.embeddings_populated !== true) return;
    if (status.embed_model_available !== false) return;
    // The offer is the download notice itself: the site, the size, the permission
    // question while downloads are off, and the ring on Cancel rather than on Download.
    void confirmDownload([MEANING_SEARCH_MODEL_NOTICE], {
      always: true,
      title: `Also download the meaning-search model (${MEANING_SEARCH_MODEL_NOTICE.size})?`,
      body: "Better note matching for your questions.",
      actionLabel: "Download",
    }).then((go) => {
      if (go) startNomicPull();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- startNomicPull is a fresh
    // closure every render; including it would fire this effect on every render instead
    // of only when downloadBusy/status change, which is what actually decides the ask.
  }, [downloadBusy, status, ollamaLocalOnDeck, onBeforeDeckyModal, onCompleteDeckyModalClose]);

  const openStoragePicker = () => {
    // B or "Not now" rebuilds the tab and the ring would land on the tab bar;
    // the shell hands it back to this button instead.
    rememberModalReturnFocus("kb-download");
    onBeforeDeckyModal();
    const internal = status?.storage_options?.internal ?? { install_path: "~/.bonsai/rag" };
    const sdCard = status?.storage_options?.sd_card;
    const handle = showModal(
      <RagCorpusStoragePickerModal
        internal={internal}
        sdCard={sdCard}
        onPick={(installPath, storage) => {
          // A download starts (its own notice may open next): nothing to hand the ring back to.
          clearModalReturnFocus();
          onCompleteDeckyModalClose(() => handle.Close());
          void startDownload(installPath, storage);
        }}
        onClose={() => onCompleteDeckyModalClose(() => handle.Close())}
      />,
    );
  };

  /**
   * Update says what it did in the row's status text: "Checking…" while the manifest is
   * fetched, then up to date (with the version), a newer version downloading (the progress
   * line below takes over), or a plain error, so a press never shows nothing at all.
   * A press while a check is already running is ignored rather than
   * disabling the button, so focus never lands on a dead control.
   */
  const runUpdate = () => {
    if (updateNote?.kind === "checking") return;
    // Checking for a newer library already reaches the library's sites.
    // The notice's box rebuilds the tab on close; the ring returns to this button, not the tab bar.
    void rememberReturnWhileBoxOpens("kb-download", () => confirmDownload(KNOWLEDGE_LIBRARY_NOTICES)).then((go) => {
      if (go) startUpdate();
    });
  };

  const startUpdate = () => {
    clearKbFailure();
    setUpdateNote({ kind: "checking", text: "Checking for a newer version…" });
    void callDeckyWithTimeout<[], RagUpdateResult>("update_rag_corpus", [], RAG_UPDATE_RPC_TIMEOUT_MS)
      .then((out) => {
        if (!out?.ok) {
          const plain = out?.outcome === "check_failed" ? KB_NOT_CHECKED : KB_NOT_UPDATED;
          setUpdateNote(null);
          noteKbFailure(plain, out?.error ?? out?.reason ?? "");
          toaster.toast({ title: "Update failed", body: plain, duration: 8000 });
          return;
        }
        if (out.outcome === "installed_newer" && out.version && out.remote_version) {
          setUpdateNote({
            kind: "current",
            text: `You have ${out.version}. The published knowledge base is ${out.remote_version}. Nothing to do.`,
          });
          return;
        }
        if (out.updated === false) {
          setUpdateNote({
            kind: "current",
            text: out.version ? `Already up to date (version ${out.version}).` : "Already up to date.",
          });
          return;
        }
        setUpdateNote({
          kind: "downloading",
          text: out.version ? `Newer version ${out.version} found — downloading…` : "Newer version found — downloading…",
        });
        setKbDownloadMarker(Date.now());
        expectKbInstall();
        setDownloadBusy(true);
        // The back end started the download before it answered: the card is there, and nothing is held back.
        beginKbLibraryJob(true);
        kbLibraryJobAccepted();
      })
      .catch((e) => {
        const err = formatDeckyRpcError(e);
        if (isCallTimeout(err)) {
          // Only the screen gave up; the back end may still be checking or downloading, so
          // "failed" would be untrue. Re-read status so a download it started shows up.
          setUpdateNote({
            kind: "current",
            text: "Still checking — the network is slow. Press Update again in a minute to see the result.",
          });
          void refreshStatus();
          return;
        }
        setUpdateNote(null);
        noteKbFailure(KB_NOT_UPDATED, err);
        toaster.toast({ title: "Update failed", body: KB_NOT_UPDATED, duration: 8000 });
      });
  };

  const confirmRemove = () => {
    if (kbRemovalInFlight()) return;
    rememberModalReturnFocus("kb-remove");
    onBeforeDeckyModal();
    const handle = showModal(
      <TwoButtonConfirmModal
        title="Remove the knowledge base?"
        body={
          <div className="bonsai-prose" style={{ fontSize: textPx(12), lineHeight: 1.45, color: "#cdd9e6", textAlign: "left" }}>
            Deletes the knowledge base from disk. Answers won&apos;t use it until you download it
            again.
          </div>
        }
        /*
         * Two buttons, Remove on the left and Cancel on the right where the ring starts, so one A cannot delete
         * the whole library (with the ring on Remove it did, on the Deck). B is Cancel.
         */
        actionLabel="Remove"
        onCancel={() => onCompleteDeckyModalClose(() => handle.Close())}
        onAction={() => {
          // The Remove button is about to go; the ring goes to the button that stays in its row.
          rememberModalReturnFocus("kb-download");
          onCompleteDeckyModalClose(() => handle.Close());
          removeKbLibrary();
        }}
      />,
    );
  };

  /** Take back every thumbs-down mark, after the same two-button box Remove uses (KbLoweredNotesRow.tsx). */
  const confirmClearLowered = () =>
    openClearLoweredNotesBox({
      count: loweredCount,
      installed: status?.installed === true,
      onBeforeDeckyModal,
      onCompleteDeckyModalClose,
      onCleared: () => setLoweredCount(0),
    });

  const installed = status?.installed === true;
  /**
   * Prefer the version the backend just reported over the one this component was mounted
   * with. `ragCorpusVersion` is plugin-settings state: an Update writes the new version to
   * settings.json on the backend, but nothing re-reads settings into the frontend, so that
   * prop keeps its mount-time value and the label reads as though the Update did nothing.
   * `status.corpus_version` comes from the poll that already runs while a download is busy.
   */
  const displayedVersion = (status?.corpus_version ?? "").trim() || ragCorpusVersion;
  const showNomicHint =
    useLocalKnowledgeBase &&
    installed &&
    status?.embeddings_populated === true &&
    status?.embed_model_available === false;
  /**
   * Only offer the button when pressing it could actually help. `pull_ollama_models`
   * pulls to this Deck and takes no host, so when Ask routes to a LAN box the button
   * would install the model on the wrong machine and the hint would never clear.
   */
  const showNomicPullBtn = showNomicHint && ollamaLocalOnDeck;

  const onPrimaryClick = installed ? runUpdate : openStoragePicker;
  /**
   * A cancelled download still sets `error` on the backend state — it is the text of
   * the exception that unwound the transfer. Showing that in red reads as a failure the
   * user did not cause, so a cancel gets its own neutral line instead.
   */
  const wasCancelled = status?.phase === "cancelled";
  const errorText = wasCancelled ? "" : (status?.error ?? "").trim();
  // Needs `installed` too: after a removal the phase still reads "done" from the last download.
  const justInstalled = status?.phase === "done" && !errorText && installed;
  /* The last press's failure, else the one the back end's status carries from a download that broke off. A search
     model that is there after all, by another route, has not failed to download. */
  const modelArrived = pressFailure?.plain === KB_MODEL_NOT_DOWNLOADED && status?.embed_model_available === true;
  const failure =
    (modelArrived ? null : pressFailure) ??
    (errorText ? { plain: installed ? KB_NOT_UPDATED : KB_NOT_DOWNLOADED, error: errorText } : null);

  return (
    <PanelSection>
      {/* The switch is one line; its longer text shows in the tab's help strip. */}
      <PanelSectionRow>
        <div className="bonsai-settings-bleed" style={{ width: "100%" }}>
          <DenseSwitchRow
            label="Use the knowledge base"
            help={OLLAMA_ROW_HELP.useKnowledgeBase}
            hostRef={toggleHost}
            navRef={bonsaiSettingRowNav("use-kb")}
            checked={useLocalKnowledgeBase}
            onChange={(checked) => setUseLocalKnowledgeBase(checked)}
            nav={deckNav({
              onMoveUp: () => handleMoveUpFromToggle(),
              onMoveDown: () => focusBelowToggle(showNomicPullBtn),
            })}
          />
        </div>
      </PanelSectionRow>
      <PanelSectionRow>
        <div className="bonsai-prose bonsai-settings-bleed" style={{ fontSize: textPx(11), color: "#9fb7d5", lineHeight: 1.4 }}>
          {installed ? (
            <>
              <span style={{ color: "#7dcea0", fontWeight: 600 }}>Installed</span>
              {displayedVersion ? ` — version ${displayedVersion}` : null}
              <span style={{ display: "block", marginTop: 4, color: "#8fa0b4" }}>{whatIsInside(status?.game_count)}</span>
              {status?.corpus_path ? (
                <span style={{ display: "block", marginTop: 4, color: "#8fa0b4" }}>{status.corpus_path}</span>
              ) : null}
            </>
          ) : (
            <>
              <span style={{ color: "#ffd299" }}>Not installed — download to enable grounded strategy help.</span>
            </>
          )}
          {showNomicHint ? (
            <div style={{ marginTop: 6 }}>
              <span style={{ display: "block", color: "#ffd299" }}>
                {showNomicPullBtn ? (
                  <>
                    Install <strong>nomic-embed-text</strong> in Ollama for Keyword + meaning search.
                  </>
                ) : isHttpsOllamaAddress(ollamaIp) ? (
                  <>
                    Use an http:// Ollama address on the AI tab, then install{" "}
                    <strong>nomic-embed-text</strong> there for Keyword + meaning search.
                  </>
                ) : (
                  <>
                    Install <strong>nomic-embed-text</strong> on {ollamaIp || "the Ollama host"} for
                    Keyword + meaning search — Ask runs there, so it needs the model. Pulling here
                    would only install it on this Deck.
                  </>
                )}
              </span>
              {showNomicPullBtn ? (
              <div ref={nomicHostRef} className="bonsai-settings-focus-btn-host" style={{ marginTop: 6, maxWidth: 220 }}>
                <Focusable
                  onOKButton={pullNomicEmbed}
                  style={{ width: "100%", display: "flex", alignItems: "stretch" }}
                >
                  <Button
                    ref={(el) => {
                      nomicBtnRef.current = el as HTMLButtonElement | null;
                      registerModalReturnFocusOwner("kb-nomic-pull", el as HTMLElement | null);
                    }}
                    className="bonsai-settings-focus-btn"
                    onClick={pullNomicEmbed}
                    disabled={nomicPullBusy}
                    style={{
                      ...SETTINGS_GLASS_BTN,
                      width: "100%",
                      minHeight: KB_ACTION_ROW_MIN_HEIGHT,
                      height: KB_ACTION_ROW_MIN_HEIGHT,
                      boxSizing: "border-box",
                      fontSize: textPx(11),
                    }}
                  >
                    {nomicPullStarted
                      ? "Pulling… (see AI and models)"
                      : nomicPullBusy
                        ? "Starting…"
                        : `Pull nomic-embed-text · ${MEANING_SEARCH_MODEL_NOTICE.size}`}
                  </Button>
                </Focusable>
              </div>
              ) : null}
            </div>
          ) : null}
          {updateNote && updateNote.kind !== "downloading" ? (
            <span style={{ display: "block", marginTop: 6, color: "#9fb7d5" }}>
              {updateNote.text}
            </span>
          ) : null}
        </div>
      </PanelSectionRow>
      <PanelSectionRow>
        {job ? (
          <JobCard
            job={job}
            cancelLabel="Cancel the knowledge base download"
            cancelNavRef={cancelNavRef}
            // Up and Down are Steam's own, as they were from the buttons the card stands in for.
            onMoveUp={() => false}
            onMoveDown={() => false}
            cancelRowRef={cancelRowRef}
            cancelButtonRef={(el) => {
              cancelBtnRef.current = el;
              if (cancelBtnRefProp) cancelBtnRefProp.current = el;
              // A box opened by the press (the storage picker, the notice) rebuilds the tab on close: the ring comes back here.
              registerModalReturnFocusOwner("kb-download", el);
            }}
            help={helpAttributes(job.face.title, "Cancel stops the download. Nothing half-downloaded is kept.")}
          />
        ) : (
        <Focusable
          ref={primaryRowRef}
          flow-children="horizontal"
          className="bonsai-settings-bleed"
          /* 4 above and below: the highlight stands that far outside its button and was cut at both. */
          style={{ display: "flex", flexDirection: "row", alignItems: "stretch", gap: 8, width: "100%", paddingTop: 4, paddingBottom: 4 }}
          {...({ navRef: actionRowNavRef } as Record<string, unknown>)}
        >
          {/* Pattern C: pair is one horizontal row — Up/Down both exit vertically; Left/Right stay in-row. */}
          <div
            className="bonsai-settings-focus-btn-host"
            style={{ flex: "1.6 1 0", minWidth: 0, display: "flex", alignItems: "stretch" }}
          >
            <Focusable onOKButton={onPrimaryClick} style={{ width: "100%", display: "flex", alignItems: "stretch" }}>
              <Button
                ref={(el) => {
                  const btn = el as HTMLButtonElement | null;
                  if (downloadBtnRefProp) downloadBtnRefProp.current = btn;
                  primaryBtnRefLocal.current = btn;
                  registerModalReturnFocusOwner("kb-download", btn);
                }}
                className="bonsai-settings-focus-btn"
                onClick={onPrimaryClick}
                disabled={downloadBusy}
                style={{
                  ...SETTINGS_GLASS_BTN,
                  width: "100%",
                  minHeight: KB_ACTION_ROW_MIN_HEIGHT,
                  height: KB_ACTION_ROW_MIN_HEIGHT,
                  boxSizing: "border-box",
                  /* The words wrap to a second line at Large instead of being cut : two lines of the
                     largest step fit the fixed 44 by design (KnowledgeBaseButtonLabel.tsx), so the row keeps its height. */
                  padding: "4px 10px",
                  whiteSpace: "normal",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-start",
                }}
              >
                <KnowledgeBaseButtonLabel icon={installed ? <RefreshArrowIcon size={16} /> : <DownloadArrowIcon size={16} />}>
                  {downloadBusy ? "Downloading…" : installed ? "Update" : "Download"}
                </KnowledgeBaseButtonLabel>
              </Button>
            </Focusable>
          </div>
          {/* Second slot: Remove once something is installed, else nothing. (While a download runs the card above stands in for this whole row.) */}
          {installed ? (
            <div
              ref={removeHostRef}
              className="bonsai-settings-focus-btn-host"
              style={{ flex: "0.9 1 0", minWidth: 72, display: "flex", alignItems: "stretch" }}
            >
              <Focusable onOKButton={confirmRemove} style={{ width: "100%", display: "flex", alignItems: "stretch" }}>
                <Button
                  ref={(el) => {
                    const btn = el as HTMLButtonElement | null;
                    removeBtnRef.current = btn;
                    registerModalReturnFocusOwner("kb-remove", btn);
                    if (removeBtnRefProp) {
                      removeBtnRefProp.current = btn;
                    }
                  }}
                  className="bonsai-settings-focus-btn"
                  onClick={confirmRemove}
                  disabled={downloadBusy}
                  style={{
                    ...SETTINGS_GLASS_BTN_DANGER,
                    flex: "1 1 auto",
                    width: "100%",
                    minHeight: KB_ACTION_ROW_MIN_HEIGHT,
                    height: KB_ACTION_ROW_MIN_HEIGHT,
                    boxSizing: "border-box",
                    /* Side padding 6, not 12: the word, its icon and gap must fit the 93-wide box at Large. */
                    padding: "4px 6px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <KnowledgeBaseButtonLabel icon={<TrashBinIcon size={16} />} oneWord>
                    Remove
                  </KnowledgeBaseButtonLabel>
                </Button>
              </Focusable>
            </div>
          ) : null}
        </Focusable>
        )}
      </PanelSectionRow>
      {/* Under the buttons, while no download runs: the last result and the sites the download comes from. */}
      {job ? null : (
        <PanelSectionRow>
          <KbLibraryResultLines
            cancelled={wasCancelled}
            doneSentence={justInstalled ? kbLibraryDoneSentence() : null}
            failure={failure}
          />
        </PanelSectionRow>
      )}
      {/* Its own row under the Update / Remove one (that row is fixed 44 high with two slots), drawn whenever a note
          is lowered, the library installed or not: the marks live in their own file. */}
      {loweredCount > 0 ? (
        <KbLoweredNotesRow count={loweredCount} onClear={confirmClearLowered} btnRef={loweredClearBtnRef} />
      ) : null}
    </PanelSection>
  );
};
