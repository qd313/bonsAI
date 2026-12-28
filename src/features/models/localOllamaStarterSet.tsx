/**
 * Title: The starter models: what they are, what the box says, and how they start
 *
 * Purpose: The starter set is four kinds of download: the answer model (gemma4:e2b-it-qat, which can
 * chat, read screenshots and help in Strategy mode), the note-search model (nomic-embed-text) and the two
 * speech models the microphone reads from (tiny.en and base.en), then the voice engine that reads them, built on the
 * Deck from an image on ghcr.io. This file holds the one place that says what the starter set is, the
 * words of the box that asks before downloading it (about 80 words, a short box), the call that starts the
 * download, and the one-press "ask first, then start" used by the Browse models screen.
 *
 * Used for: useLocalOllamaSetupFlow and InstallAiBox.tsx (the box a first "Install Ollama" shows on a Deck with no
 * models; the box words here are what it asks while Internet downloads are off) and PullModelsStarterSetChip (the "Install the starter set" button on Browse models).
 *
 * Solves: Both places must say the same size, ask the same way and start the same setup run, so they share this instead of each copying it.
 *
 * Does not: install Ollama's engine by itself (the setup run does that when the engine is missing),
 * download anything itself (the back end's setup run fetches all four kinds, see starter_set_extras.py),
 * or offer the second, bigger Gemma 4 model: that one is only reachable through Browse models.
 */
import { toaster } from "@decky/api";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS, formatDeckyRpcError } from "../../shared/deckyCall";
import { toastFailure } from "../../shared/failureToast";
import { failureText } from "../../shared/failureWords";
import { STARTER_NOTE_SEARCH_TAG, TIER1_ESSENTIALS_TAG } from "./deckEssentialsTags";
import {
  confirmDownload,
  DOWNLOADS_NOT_SAVED_LINE,
  DOWNLOADS_OFF_FAILED_LINE,
  internetDownloadsAreOn,
  sendDownloadsOnAgain,
  type DownloadBoxOptions,
  type DownloadNotice,
} from "../downloads/downloadNotice";
import { modelPullNotice, OLLAMA_PROGRAM_NOTICE, SPEECH_MODELS_NOTICE, VOICE_ENGINE_NOTICE } from "../downloads/downloadSites";
import {
  ANSWER_MODEL_DOWNLOAD_SIZE,
  NOTE_SEARCH_MODEL_DOWNLOAD_SIZE,
  OLLAMA_DOWNLOAD_SIZE,
  SPEECH_MODELS_DOWNLOAD_SIZE,
  totalDownloadSize,
  VOICE_ENGINE_DOWNLOAD_SIZE,
  type DownloadSize,
} from "../downloads/downloadSizes";
import { readStarterLeftOut, starterLeftOutLine, type StarterLeftOut } from "./starterSetLeftOut";
import type { LocalOllamaSetupStatus } from "../ai-connection/OllamaWhereAiRunsSection.types";
import { LOCAL_OLLAMA_SETUP_PROFILE_TIER1_ESSENTIALS } from "../ai-connection/OllamaWhereAiRunsSection.constants";

/** The words on the box's download button, and on the Browse models button that opens the same box. */
export const STARTER_SET_BUTTON_LABEL = "Install the starter set";

/**
 * The Ollama program's site is listed first only when this box also installs Ollama itself. A piece the person left
 * out on the first-time setup (starterSetLeftOut.ts) is not listed, because it is not downloaded.
 */
export function starterSetNotices(opts: { withOllama?: boolean; leftOut?: readonly StarterLeftOut[] } = {}): DownloadNotice[] {
  const leftOut = opts.leftOut ?? [];
  const program = opts.withOllama ? [OLLAMA_PROGRAM_NOTICE] : [];
  const noteSearch = !leftOut.includes("note_search");
  const models: DownloadNotice = {
    ...modelPullNotice(
      noteSearch ? [TIER1_ESSENTIALS_TAG, STARTER_NOTE_SEARCH_TAG] : [TIER1_ESSENTIALS_TAG],
      totalDownloadSize(noteSearch ? [ANSWER_MODEL_DOWNLOAD_SIZE, NOTE_SEARCH_MODEL_DOWNLOAD_SIZE] : [ANSWER_MODEL_DOWNLOAD_SIZE]),
    ),
    short: { what: noteSearch ? "the models" : "the answer model" },
  };
  const voice = leftOut.includes("voice") ? [] : [SPEECH_MODELS_NOTICE, VOICE_ENGINE_NOTICE];
  return [...program, models, ...voice];
}

/** The sizes of the starter set's pieces, without Ollama and without anything that was left out. */
export function starterSetParts(leftOut: readonly StarterLeftOut[] = []): DownloadSize[] {
  return [
    ANSWER_MODEL_DOWNLOAD_SIZE,
    ...(leftOut.includes("note_search") ? [] : [NOTE_SEARCH_MODEL_DOWNLOAD_SIZE]),
    ...(leftOut.includes("voice") ? [] : [SPEECH_MODELS_DOWNLOAD_SIZE, VOICE_ENGINE_DOWNLOAD_SIZE]),
  ];
}

/**
 * The box's size sentence: the total of every piece it downloads, Ollama included when the box installs it too
 * (a total of the models alone would be about 1.5 GB short), and nothing that was left out.
 * One short line, "About 5.3 GB in all:", with no list of the pieces; the site lines
 * under it say what comes from where.
 */
export function starterSetSizeLine(withOllama: boolean, leftOut: readonly StarterLeftOut[] = []): string {
  const parts = [...(withOllama ? [OLLAMA_DOWNLOAD_SIZE] : []), ...starterSetParts(leftOut)];
  return `${totalDownloadSize(parts).replace(/^about/, "About")} in all:`;
}

const BRIGHT = { color: "#c5d4e3" };

/**
 * The words of the short box (about 80 words, nothing to scroll), in two parts around
 * the site lines the download notice prints (`DownloadBoxOptions.compact`). `lead` is the size; `after` is the line saying the
 * voice engine downloads with the microphone permission off, what the person left out on the first-time setup, and the one
 * line on time. `withOllama` is true for the box after Install Ollama: it counts Ollama too, and it is only drawn while
 * Internet downloads are off (with them on, InstallAiBox.tsx is drawn), so its Cancel installs nothing and says so.
 * Left out on purpose: the models' exact names, "a model you already have is not downloaded again", "one
 * failed download does not stop the others", the model folder, "plug in if you can".
 */
export function starterSetBoxWords(withOllama: boolean, leftOut: readonly StarterLeftOut[] = []) {
  const voice = !leftOut.includes("voice");
  const leftOutLine = starterLeftOutLine(leftOut);
  const cancel = withOllama ? " Cancel or B installs nothing." : "";
  return {
    lead: <div style={{ marginBottom: 4 }}>{starterSetSizeLine(withOllama, leftOut)}</div>,
    after: (
      <>
        {voice ? <div style={{ ...BRIGHT, marginBottom: 8 }}>The voice engine downloads even with microphone permission off.</div> : null}
        {leftOutLine ? <div style={{ ...BRIGHT, marginBottom: 8 }}>{leftOutLine}</div> : null}
        <div>Keep the Deck awake and online. It takes a while.{cancel}</div>
      </>
    ),
  };
}

/**
 * The whole box, as `confirmDownload` takes it: the title and button the two places that open it use (the box after
 * Install Ollama, and Browse models' "Install the starter set"), always shown, in the short shape.
 */
export function starterSetBox(withOllama: boolean, leftOut: readonly StarterLeftOut[] = []): DownloadBoxOptions {
  return {
    always: true,
    title: withOllama ? "Install the AI on this Deck?" : "Install the starter set?",
    actionLabel: withOllama ? "Install" : STARTER_SET_BUTTON_LABEL,
    compact: starterSetBoxWords(withOllama, leftOut),
  };
}

/**
 * Starts the setup run for a profile (Ollama's engine if missing, then the profile's models).
 * `onStatus` hears the run's first status line when the screen keeps one. A screen that shows the run
 * in place passes `onRefused` too: a refusal reason then goes to it (and onto the tab as a failed
 * line) instead of a toast, and the "started" toast is left out because the tab already shows the run.
 * A "downloads off" refusal while the screen shows them on sends the screen's value once and tries once more;
 * only a second refusal reads as off. `leaveOut` (the starter set only) names what the person left
 * out on the first-time setup; the back end keeps it for a restart after a reload (starter_left_out.py).
 * `onAnswered` (optional) is told once the start has been answered, accepted or not, or has failed, so a
 * button can show "Starting" for exactly that long.
 */
export function startLocalOllamaSetup(
  profile: string,
  onStatus?: (s: LocalOllamaSetupStatus) => void,
  onRefused?: (reason: string) => void,
  leaveOut: readonly StarterLeftOut[] = [],
  onAnswered?: () => void,
  what: "setup" | "update" | "repair" = "setup"
): void {
  const refuse = (reason: string, toastTitle: string) => {
    if (!onRefused) {
      toaster.toast({ title: toastTitle, body: reason, duration: 6000 });
      return;
    }
    onRefused(reason);
    onStatus?.({ phase: "failed", stage: "", profile, error: reason, done: true });
  };
  if (onRefused) onStatus?.({ phase: "running", stage: "check", profile, done: false });
  // The back end reads its own file for the Internet downloads permission. When it refuses with "downloads
  // off" while this screen shows them on, the two disagree (a save that never arrived): the screen's value is
  // sent once and the start is tried once more. Only a second refusal reads as "downloads off".
  const start = (alreadyResent: boolean): Promise<void> =>
    callDeckyWithTimeout<[{ profile: string; leave_out?: StarterLeftOut[] }], { accepted?: boolean; reason?: string; error?: string }>(
      "start_local_ollama_setup",
      [profile === LOCAL_OLLAMA_SETUP_PROFILE_TIER1_ESSENTIALS ? { profile, leave_out: [...leaveOut] } : { profile }],
      15000
    ).then(async (out) => {
      if (!out?.accepted) {
        if (out?.error === "downloads_off" && !alreadyResent && internetDownloadsAreOn()) {
          if (await sendDownloadsOnAgain()) return start(true);
          refuse(DOWNLOADS_NOT_SAVED_LINE, "Setup not started");
          return;
        }
        // In place, the tab's failed line names the likely cause in the same words as the Update press.
        const downloadsOff = out?.error === "downloads_off" && onRefused != null;
        refuse(downloadsOff ? DOWNLOADS_OFF_FAILED_LINE : (out?.reason ?? "Unknown error."), "Setup not started");
        return;
      }
      if (!onRefused) {
        toaster.toast({
          title: "Local Ollama setup started",
          body: "Pulls continue in the background (Ollama). You may close bonsAI. Avoid sleep, reboot, Wi‑Fi off, or power loss until pulls finish.",
          duration: 6000,
        });
      }
      void callDeckyWithTimeout<[], LocalOllamaSetupStatus>("get_local_ollama_setup_status", [], DECKY_RPC_TIMEOUT_MS)
        .then((st) => onStatus?.(st))
        .catch(() => {});
    });
  void start(false)
    .catch((e: unknown) => {
      const error = formatDeckyRpcError(e);
      console.error("[bonsAI] start_local_ollama_setup", error);
      // On a screen the pair is drawn whole. With no screen it is a pop-up: the plain words, then the error.
      if (onRefused) refuse(failureText(`bonsAI could not start the ${what}.`, error), "Setup did not start");
      else toastFailure("Setup did not start", error, 6000);
    })
    .finally(() => onAnswered?.());
}

/**
 * Browse models' "Install the starter set": the download notice first (the sites, the sizes, the ring
 * on Cancel), then the same setup run the old Tier 1 button started. Resolves true when it started. What the
 * person left out on the first-time setup stays out, and the box says so; with no note, every piece is listed.
 * `hooks` (optional): `onAccepted` runs the moment the box is accepted; `onAnswered` when the start has been answered.
 */
export async function askThenInstallStarterSet(hooks?: { onAccepted?: () => void; onAnswered?: () => void }): Promise<boolean> {
  const leftOut = readStarterLeftOut();
  const go = await confirmDownload(starterSetNotices({ leftOut }), starterSetBox(false, leftOut));
  if (!go) return false;
  hooks?.onAccepted?.();
  startLocalOllamaSetup(LOCAL_OLLAMA_SETUP_PROFILE_TIER1_ESSENTIALS, undefined, undefined, leftOut, hooks?.onAnswered);
  return true;
}
