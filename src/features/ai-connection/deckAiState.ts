/**
 * Title: What is known of this Deck's own AI, and the words that go with it
 *
 * Purpose: Read the last connection check as one of five states (not checked yet, answers, never set up, silent,
 * broken) and say for each what the button reads, what its help line says and what the red connection line says. While
 * nothing is known the button reads "Checking…"; an AI that answered a few minutes ago keeps "Update the AI" while the
 * check on opening runs.
 *
 * Used for: OllamaLocalSetupBlock.tsx (the button), OllamaConnectionLine.tsx (the line), OllamaWhereAiRunsSection.tsx (what
 * the press does) and ollamaSetupJob.ts (the running card's title).
 *
 * Solves: An AI that is installed and does not answer was offered as "Install Ollama", and the press first asked about
 * 6.9 GB of starter models: no answer counted as no AI and no models. The back end marks "never set up" and how a
 * check failed; this is the one place that reads both marks.
 *
 * Does not: Check anything, or speak of an AI on a PC.
 */
import { errorLine, isCallTimeout } from "../../shared/failureWords";
import { OLLAMA_LOCAL_ON_DECK_DEFAULT_PCIP } from "../settings/bonsaiSettingsSchema";
import { REPAIR_WORDS } from "../downloads/downloadSites";
import type { ConnectionStatus } from "./OllamaWhereAiRunsSection.types";

export type DeckAiState = "unchecked" | "ready" | "missing" | "silent" | "broken";

/* In: the error of a check that never came back. Out: it as a failed check, in plain words with the real error. */
export function checkThatFailed(error: string, onDeck: boolean): ConnectionStatus {
  return {
    reachable: false,
    error: onDeck ? "The AI on this Deck did not answer." : "The PC did not answer.",
    real_error: errorLine(error),
    failure: isCallTimeout(error) ? "timed_out" : undefined,
  };
}

export function deckAiState(status: ConnectionStatus | null): DeckAiState {
  if (!status) return "unchecked";
  if (status.reachable) return "ready";
  if (status.not_installed) return "missing";
  return status.failure === "error" || status.failure === "bad_reply" ? "broken" : "silent";
}

/* An AI that is there and does not work: the press repairs it. */
export function needsRepair(state: DeckAiState): boolean {
  return state === "silent" || state === "broken";
}

/*
 * When a check last found this Deck's AI answering, kept while the plugin is loaded (closing Quick Access keeps it), so
 * the button of a working AI does not flash "Checking…" at every opening. A check that finds anything else forgets it.
 */
const ANSWERED_RECENTLY_MS = 10 * 60_000;
let answeredAt: number | null = null;
/* What the last check of this Deck's AI found, however long ago: for a sentence that names the button elsewhere. */
let lastFound: DeckAiState = "unchecked";

/* In: a check's answer and the address it was tested with. Only this Deck's own AI is remembered. */
export function noteDeckAiCheck(status: ConnectionStatus | null, address: string | null | undefined): void {
  if (!status || address?.trim() !== OLLAMA_LOCAL_ON_DECK_DEFAULT_PCIP) return;
  answeredAt = status.reachable ? Date.now() : null;
  lastFound = deckAiState(status);
}

/* What the button goes by: the check's answer, and while there is none, what a check found minutes ago. */
export function buttonAiState(status: ConnectionStatus | null): DeckAiState {
  if (status) return deckAiState(status);
  return answeredAt !== null && Date.now() - answeredAt < ANSWERED_RECENTLY_MS ? "ready" : "unchecked";
}

export function resetDeckAiCheckForTests(): void {
  answeredAt = null;
  lastFound = "unchecked";
}

/* The button's name as the last check left it. Null with no check yet: it then reads "Checking…", which names nothing. */
export function setupButtonNameNow(): string | null {
  return lastFound === "unchecked" ? null : setupButtonWords(lastFound).name;
}

/* What the button reads, its name for a screen reader, and its help line. A press while it reads "Checking…" waits, and opens a box only for what is wrong. */
export function setupButtonWords(state: DeckAiState): { name: string; aria: string; help?: string } {
  if (state === "unchecked") return { name: "Checking…", aria: "Checking the AI on this Deck" };
  if (state === "missing") {
    return {
      name: "Install Ollama",
      aria: "Install Ollama on this Deck",
      help: "First-time Install Ollama can take up to 5 minutes (download and setup). Use stable Wi‑Fi and AC power where possible.",
    };
  }
  if (needsRepair(state)) return { name: "Repair the AI", aria: "Repair the AI on this Deck", help: REPAIR_WORDS };
  return { name: "Update the AI", aria: "Update Ollama and installed models" };
}

/* The red line's second row for an AI that is there and does not work. */
export function whyItNeedsRepair(status: ConnectionStatus): string {
  if (status.failure === "error") return "It answers with an error. Repair it above.";
  if (status.failure === "bad_reply") return "It sends a reply that bonsAI cannot read. Repair it above.";
  if (status.failure === "timed_out") return "It takes too long to answer. Repair it above.";
  return "It does not answer. Repair it above.";
}
