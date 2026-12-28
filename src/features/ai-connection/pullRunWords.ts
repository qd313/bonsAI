/**
 * Title: The words for a plain pull of the models a person ticked
 *
 * Purpose: A run the back end says is a plain pull (its status carries the profile "custom": the models ticked in the AI
 * models box, a typed name, the meaning-search model) gets its own words: "Downloading qwen3:1.7b", then "qwen3:1.7b is
 * ready" / "You can use it now.", or "Download cancelled" / "qwen3:1.7b was not kept.", or "Could not download qwen3:1.7b"
 * with the back end's plain reason. Two or more say how many ("Downloading 2 models", "2 models are ready").
 *
 * Used for: ollamaSetupJob.ts (the card's title and the bar's result) and OllamaSetupStatusLine.tsx (the line under the
 * buttons on the AI tab). All read the same status, so the three places always agree.
 *
 * Solves: A pull must not borrow the words of "Update the AI" ("Updating the AI", "Update finished") when
 * nothing was updated, and the model's name belongs at the end of the run.
 *
 * The cancelled line says "was not kept" only when the back end reported (`still_installed`) that the name is not installed.
 *
 * Does not: draw anything. "Update the AI", the first-time setup and "Installing Ollama" keep their words (they are
 * other profiles). A very long name is cut at the end with "…" by the card's and the bar's own style (jobLook.ts).
 */
import { splitFailure } from "../../shared/failureWords";
import type { JobResult } from "../downloads/runningJobs";
import type { LocalOllamaSetupStatus } from "./OllamaWhereAiRunsSection.types";

/** The status's profile for a plain pull (ollama_local_setup_rpc.py `_start_custom_ollama_pull`). */
const PLAIN_PULL_PROFILE = "custom";

/** True when this run is a plain pull of models a person picked. */
export function isPlainPull(st: LocalOllamaSetupStatus | null | undefined): boolean {
  return st?.profile === PLAIN_PULL_PROFILE;
}

/** The knowledge base's meaning-search model, which it pulls through the same path (KnowledgeBaseSection.tsx): nobody uses it by hand. */
const MEANING_SEARCH_MODEL = "nomic-embed-text";

/** The names this pull was asked for, in order. */
function tagsOf(st: LocalOllamaSetupStatus): string[] {
  const asked = (st.pull_tags ?? []).filter(Boolean);
  return asked.length ? asked : st.current_tag ? [st.current_tag] : [];
}

/** The card's and the bar's title while it runs: the one name, or how many. */
export function pullRunTitle(st: LocalOllamaSetupStatus): string {
  const tags = tagsOf(st);
  return tags.length > 1 ? `Downloading ${tags.length} models` : `Downloading ${tags[0] ?? "a model"}`;
}

/** Backticks in the back end's error text are for a terminal, not for a person. */
function plainWords(text: string): string {
  return text.replace(/`+/g, "").trim();
}

/**
 * How a plain pull ended, in words, or undefined while it has not (or when the status is not a plain pull). The
 * failure's reason is the back end's own plain sentence (`error_plain`); an older back end sends none, and its own
 * error text stands.
 */
export function pullResultWords(st: LocalOllamaSetupStatus | null | undefined): JobResult | undefined {
  if (!st || !isPlainPull(st)) return undefined;
  const tags = tagsOf(st);
  const many = tags.length > 1;
  const name = many ? `${tags.length} models` : tags[0];
  const error = plainWords(st.error ?? "");
  if (st.phase === "done" && !error) {
    const byHand = many || tags[0]?.replace(/:latest$/, "") !== MEANING_SEARCH_MODEL;
    return { tone: "ok", title: many ? `${name} are ready` : `${name ?? "The model"} is ready`, sentence: !byHand ? "" : many ? "You can use them now." : "You can use it now." };
  }
  if (st.phase === "cancelled") {
    /* "Not kept" only when the back end read the installed models and the name is not among them: a model that was there
       before, or finished as Cancel landed, is kept, and with no answer from Ollama nothing is claimed. */
    const gone = !many && tags.length === 1 && Array.isArray(st.still_installed) && !st.still_installed.includes(tags[0]!);
    return { tone: "quiet", title: "Download cancelled", sentence: many ? "Anything already finished is kept." : gone ? `${name} was not kept.` : "" };
  }
  if (st.phase === "failed" || st.phase === "done") {
    const which = many ? st.current_tag || name : name;
    return { tone: "bad", title: `Could not download ${which ?? "the model"}`, sentence: plainWords(st.error_plain ?? "") || splitFailure(error).plain || "The download did not finish. Try again." };
  }
  return undefined;
}
