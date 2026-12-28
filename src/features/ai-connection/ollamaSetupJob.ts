/**
 * Title: The AI tab's install or update, as a job on the job card
 *
 * Purpose: Turns the local Ollama setup run's status (the back end's `get_local_ollama_setup_status`) into the job
 * card's words (runningJobs.ts): the title ("Updating the AI", "Installing Ollama", "Repairing the AI", "Setting up the AI"), what
 * it is doing now in plain words, how far and how fast, the sites, and how much of the whole run is done. While a
 * run goes and no AI tab is on screen to read its status (its section folded shut, another tab, a Decky box
 * rebuilding the tab), it reads the status itself every 1.5 seconds (several times a second after a Cancel), so the job ends when the run
 * ends wherever the person is.
 *
 * Used for: OllamaWhereAiRunsSection.tsx: every status it reads goes through `noteOllamaSetupStatus`, and a tab
 * rebuilt mid-run starts from `lastRunningOllamaSetupStatus` (the card at once, not a flash of the buttons).
 *
 * Solves: A run is shown as plain lines, not as the raw words the installer prints ("Pull 1/2 — gemma4 · Downloading
 * 6e4c38e1172f: 43% 1.3 GB/3.2 GB 25 MB/s 1m10s"); the raw lines still go to the plugin's log.
 *
 * Does not: Start a run (localOllamaStarterSet.tsx), or draw anything.
 */
import { useEffect } from "react";

import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS } from "../../shared/deckyCall";
import { splitFailure } from "../../shared/failureWords";
import { endJob, publishJob, runningJob, type JobFace, type JobResult } from "../downloads/runningJobs";
import { KEEP_AWAKE_LINE } from "../downloads/statusJob";
import { createPacedFollower } from "../downloads/stoppingPace";
import { OLLAMA_PROGRAM_SITES, OLLAMA_REGISTRY_SITES, VOICE_BUILD_PACKAGE_SITES } from "../downloads/downloadSites";
import { sitesLine } from "../downloads/siteLine";
import { downloadShare, setupProgressPercent } from "../main-tab/firstRunSetupProgress";
import { isPlainPull, pullResultWords, pullRunTitle } from "./pullRunWords";
import type { StarterLeftOut } from "../models/starterSetLeftOut";
import {
  LOCAL_OLLAMA_SETUP_PROFILE_OLLAMA_ONLY,
  LOCAL_OLLAMA_SETUP_PROFILE_REPAIR,
  LOCAL_OLLAMA_SETUP_PROFILE_TIER1_ESSENTIALS,
} from "./OllamaWhereAiRunsSection.constants";
import type { DeckAiState } from "./deckAiState";
import type { LocalOllamaSetupStatus } from "./OllamaWhereAiRunsSection.types";

/** The job's id in runningJobs.ts. */
export const OLLAMA_SETUP_JOB = "ollama-setup";

const AWAKE = KEEP_AWAKE_LINE;

type RunKind = "update" | "install" | "repair" | "setup" | "pull";
const TITLES: Record<RunKind, [string, string, string]> = {
  update: ["Updating the AI", "Stopping the update", "Update"],
  install: ["Installing Ollama", "Stopping the install", "Install"],
  repair: ["Repairing the AI", "Stopping the repair", "Repair"],
  setup: ["Setting up the AI", "Stopping the setup", "Setup"],
  /* The title is the run's own (pullRunTitle: the name, or how many); the noun is not used, the result has its own words. */
  pull: ["Downloading a model", "Stopping the download", "Download"],
};

/** How a run ended, for the bar when its card was out of sight: "Update finished" and the run's own sentence. */
function resultOf(st: LocalOllamaSetupStatus | null): JobResult | undefined {
  if (!st) return undefined;
  if (isPlainPull(st)) return pullResultWords(st);
  const noun = TITLES[kind][2];
  const error = (st.error ?? "").replace(/`+/g, "").trim();
  if (st.phase === "done" && !error) return { tone: "ok", title: `${noun} finished`, sentence: (st.result_line ?? "").trim() || "Done." };
  if (st.phase === "cancelled") return { tone: "quiet", title: `${noun} cancelled`, sentence: error || "Cancelled." };
  if (st.phase === "failed" || st.phase === "done") return { tone: "bad", title: `${noun} failed`, sentence: splitFailure(error).plain || "It did not finish." };
  return undefined;
}

/** The steps with no percentage of their own: what each says. */
const STEP_LINES: Record<string, [string, string]> = {
  check: ["Checking what is installed", AWAKE],
  install: ["Installing the newest Ollama", AWAKE],
  restart: ["Restarting Ollama", "So the AI that answers is the one just put in place."],
  service: ["Starting Ollama", AWAKE],
  complete: ["Finishing up", AWAKE],
};

/** "Downloading 6e4c38e1172f: 43% 1.3 GB/3.2 GB 25 MB/s 1m10s": the percent, the two sizes, the speed, the time left. */
const PROGRESS = /(\d{1,3})%\s+([\d.]+\s*[KMGT]?B)\s*\/\s*([\d.]+\s*[KMGT]?B)(?:\s+([\d.]+\s*[KMGT]?B\/s))?(?:\s+(\d[\dhms]*))?/i;

/** The pieces the starter run left out, read from its own record of each piece (starter_left_out.py). */
function leftOutOf(st: LocalOllamaSetupStatus): StarterLeftOut[] {
  const p = st.starter_pieces ?? {};
  const out: StarterLeftOut[] = [];
  if (p.note_search === "left_out") out.push("note_search");
  if (p.speech === "left_out" || p.voice === "left_out") out.push("voice");
  return out;
}

/**
 * Every site an Ollama install or update reaches: ollama.com, github.com, githubusercontent.com (where github hands the program
 * file), registry.ollama.ai and cloudflarestorage.com (where the registry hands the model files). The same five are named in
 * downloadSites.ts (read from there) and OllamaSetupStatusLine.tsx. A repair and an Ollama-only install pull no model and
 * name the first three only.
 * The status does not say a run pulls only models, so every other kind names all five; sitesLine ends "and N more" rather
 * than leave a name out silently.
 */
const OLLAMA_RUN_SITES = [...OLLAMA_PROGRAM_SITES.split(", "), ...OLLAMA_REGISTRY_SITES.split(", ")];

function sitesOf(st: LocalOllamaSetupStatus, kind: RunKind): string {
  if (kind === "repair" || st.profile === LOCAL_OLLAMA_SETUP_PROFILE_OLLAMA_ONLY) return sitesLine(OLLAMA_PROGRAM_SITES.split(", "));
  const ollama = OLLAMA_RUN_SITES;
  if (kind !== "setup" || leftOutOf(st).includes("voice")) return sitesLine(ollama);
  /* The voice build adds its image's site and its two Ubuntu servers (one "ubuntu.com" here; downloadSites.ts names
     both in the box). Too long for the card's one line, so sitesLine ends "and N more". */
  return sitesLine([...ollama, "huggingface.co", "ghcr.io", ...VOICE_BUILD_PACKAGE_SITES]);
}

/**
 * The two lines for a step with no percentage. The install step says how far the program file is in the back end's own
 * words ("Downloading Ollama: 312 MB of 1442 MB", then "Checking the download", "Unpacking Ollama"; ollama_binary_install.py)
 * where the awake line stood for the whole 30 seconds and more.
 */
function stepLines(st: LocalOllamaSetupStatus): [string, string] {
  const [one, two] = STEP_LINES[st.stage] ?? ["Working", AWAKE];
  return st.stage === "install" && st.progress_text ? [one, st.progress_text] : [one, two];
}

/** The two lines for a download step: which one, then how far and how fast in plain words. */
function pullLines(st: LocalOllamaSetupStatus): [string, string] {
  const m = PROGRESS.exec(st.progress_text ?? "");
  /* A line with no share is a sentence of its own: "Checking the download", or how much has arrived. */
  const far = m ? [`${m[2]} of ${m[3]}`, m[4], m[5] ? `about ${m[5]} left` : ""].filter(Boolean).join(" · ") : st.progress_text || AWAKE;
  if (st.current_tag) return [`Downloading model ${st.pull_step ?? 1} of ${st.total_pull_steps ?? 1} · ${st.current_tag}`, far];
  const pieces = st.starter_pieces ?? {};
  if (pieces.speech === "waiting") return ["Downloading the speech models", st.progress_text || AWAKE];
  return ["Building the voice engine", st.progress_text || "This part has no percentage. It can take a few minutes."];
}

/** How much of the whole run is done, 0 to 1; null while the step has no percentage. */
function fractionOf(st: LocalOllamaSetupStatus, kind: RunKind): number | null {
  const pct = downloadShare(st);
  if (st.stage !== "pull" || pct === null) return null;
  if (kind === "setup") return setupProgressPercent(st, leftOutOf(st)) / 100;
  const total = Math.max(1, st.total_pull_steps ?? 1);
  return Math.min(1, (Math.max(0, (st.pull_step ?? 1) - 1) + pct / 100) / total);
}

/** What the card says for a running setup of kind `kind`. */
export function ollamaSetupFace(st: LocalOllamaSetupStatus, kind: RunKind): JobFace {
  const [ownTitle, ownStoppingTitle] = TITLES[kind];
  const title = kind === "pull" ? pullRunTitle(st) : ownTitle;
  /* The restart of the AI server cannot be stopped half way (the Deck would be left with no AI running): a Cancel
     pressed then is honoured once it is done, usually 5 to 10 seconds, and the card says why it waits. */
  const stoppingTitle = st.stage === "restart" ? "Stopping after the restart" : ownStoppingTitle;
  const [line1, line2] = st.stage === "pull" ? pullLines(st) : stepLines(st);
  const sites = sitesOf(st, kind);
  /* One model: its name is in the title, so the card's first line is the numbers and the second the sites. */
  if (kind === "pull" && st.stage === "pull" && st.current_tag && (st.total_pull_steps ?? 1) <= 1) {
    return { title, stoppingTitle, line1: line2, line2: sites, sites: "", fraction: fractionOf(st, kind) };
  }
  return { title, stoppingTitle, line1, line2, sites, fraction: fractionOf(st, kind) };
}

/**
 * Ask the back end to stop the run. The request is handed back, not swallowed: runningJobs.ts puts Cancel back and
 * says "Could not stop. Try again." when it is refused or does not answer within 8 seconds.
 */
function cancelOllamaSetup(): Promise<unknown> {
  return callDeckyWithTimeout<[], { cancel_requested?: boolean }>("cancel_local_ollama_setup", [], 8000);
}

let lastStatus: LocalOllamaSetupStatus | null = null;
let kind: RunKind = "update";
let owners = 0;

/**
 * Every status the AI tab (or the follower below) reads comes through here. A running one publishes the card;
 * anything else ends it. `before` (what the last check said of the AI before the press) decides "Updating",
 * "Installing", once, as the run starts; a repair says so itself.
 */
export function noteOllamaSetupStatus(st: LocalOllamaSetupStatus | null, before: DeckAiState = "unchecked"): void {
  lastStatus = st;
  if (st?.phase === "running") {
    if (!runningJob(OLLAMA_SETUP_JOB)) {
      kind = st.profile === LOCAL_OLLAMA_SETUP_PROFILE_TIER1_ESSENTIALS ? "setup" : isPlainPull(st) ? "pull" : st.profile === LOCAL_OLLAMA_SETUP_PROFILE_REPAIR ? "repair" : st.profile === LOCAL_OLLAMA_SETUP_PROFILE_OLLAMA_ONLY || before === "missing" ? "install" : "update";
    }
    publishJob(OLLAMA_SETUP_JOB, ollamaSetupFace(st, kind), cancelOllamaSetup);
  } else {
    endJob(OLLAMA_SETUP_JOB, resultOf(st));
  }
  followWhileAway();
}

/**
 * The title of the pop-up for a setup or update that ended well: the card's own words ("Update finished"), so one run
 * has one name. Install and Update run the same profile, so which it was is what the run's card was drawn as.
 */
export function setupFinishedTitle(profile: string | undefined): string {
  const run = profile === LOCAL_OLLAMA_SETUP_PROFILE_TIER1_ESSENTIALS ? "setup" : profile === LOCAL_OLLAMA_SETUP_PROFILE_REPAIR ? "repair" : profile === LOCAL_OLLAMA_SETUP_PROFILE_OLLAMA_ONLY || kind === "install" ? "install" : "update";
  return `${TITLES[run][2]} finished`;
}

/** The last status seen, while it is a running one: where a tab rebuilt mid-run starts. */
export function lastRunningOllamaSetupStatus(): LocalOllamaSetupStatus | null {
  return lastStatus?.phase === "running" ? lastStatus : null;
}

function readStatusOnce(): void {
  void callDeckyWithTimeout<[], LocalOllamaSetupStatus>("get_local_ollama_setup_status", [], DECKY_RPC_TIMEOUT_MS)
    .then((st) => (st ? noteOllamaSetupStatus(st) : undefined))
    .catch(() => {});
}

/** Reads the status every 1.5 seconds while a run goes and no AI tab reads it, several times a second after a Cancel. */
const follower = createPacedFollower({ job: () => runningJob(OLLAMA_SETUP_JOB), screenReads: () => owners > 0, read: readStatusOnce });
const followWhileAway = follower.follow;

/**
 * The AI tab says it is on screen and reading the run's status itself, for as long as it is mounted and `reading`
 * (the tab reads only while "Run the AI on this Deck" is on; with it off a run that goes on is read here, for the bar).
 */
export function useOllamaSetupStatusReader(reading = true): void {
  useEffect(() => {
    if (!reading) return;
    owners += 1;
    followWhileAway();
    return () => {
      owners -= 1;
      followWhileAway();
    };
  }, [reading]);
}

/** Test-only reset. */
export function resetOllamaSetupJobForTests(): void {
  lastStatus = null;
  kind = "update";
  owners = 0;
  endJob(OLLAMA_SETUP_JOB);
  follower.stop();
  followWhileAway();
}
