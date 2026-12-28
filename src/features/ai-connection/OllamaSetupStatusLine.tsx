/**
 * Title: The lines under Update the AI and Install Ollama
 *
 * Purpose: What the "Local Ollama setup" block says under its two buttons when no run is going: the hint before any run, or the last run's result (the sentence the back end wrote, which
 * names the version now answering), the reason it failed, or that it was cancelled; and under that, always, the sites
 * the downloads come from. While a run goes it says nothing: the job card above shows the run.
 *
 * Used for: OllamaLocalSetupBlock.tsx, directly under the buttons (or the card).
 *
 * Solves: The moving line lives on the job card and the raw installer lines are not shown on the tab (they still go
 * to the plugin's log). "Cancelled" is not drawn red like a failure, and a line says where the downloads come from.
 * Everything here is read from the setup status the back end keeps, never from this component's own memory, because
 * closing a Decky box rebuilds the tab and in-memory state is lost.
 *
 * Does not: take the ring. Every element here is plain text.
 */
import type { CSSProperties, ReactElement } from "react";
import type { LocalOllamaSetupStatus } from "./OllamaWhereAiRunsSection.types";
import { sitesLine } from "../downloads/siteLine";
import { OLLAMA_PROGRAM_SITES } from "../downloads/downloadSites";
import { DOWNLOADS_OFF_FAILED_LINE } from "../downloads/downloadNotice";
import { FailureLines, RealError, splitFailure } from "../../shared/failureWords";
import { textPx } from "../../styles/textPx";
import { pullResultWords } from "./pullRunWords";

const SUCCESS_TEXT = "#86efac";
/**
 * Where Install and Update download from (downloadSites.ts: OLLAMA_SITE, GITHUB_SITE, GITHUB_FILES_SITE, OLLAMA_REGISTRY_SITE and OLLAMA_STORAGE_SITE).
 * On a Deck that already has models, Update opens no box, so this line is the one place the sites are named: plain wrapping
 * text, not the job card, so it has room for all five and never ends "and N more".
 */
const SITES_LINE = sitesLine(["ollama.com", "github.com", "githubusercontent.com", "registry.ollama.ai", "cloudflarestorage.com"], "and", 90);
/** While the button reads "Repair the AI" the press reaches only the program's sites: no model is downloaded. */
const REPAIR_SITES_LINE = sitesLine(OLLAMA_PROGRAM_SITES.split(", "), "and", 90);
const LINE: CSSProperties = { fontSize: textPx(11), lineHeight: 1.35 };

/** Backticks in the back end's error text are for a terminal, not for a person. */
function plainWords(text: string): string {
  return text.replace(/`+/g, "");
}

/** The result line for a run that has ended, or null for none (no run yet, or still going). */
function resultLine(status: LocalOllamaSetupStatus | null): ReactElement | null {
  if (!status || status.phase === "running" || status.phase === "idle") return null;
  const pull = status.error === DOWNLOADS_OFF_FAILED_LINE ? undefined : pullResultWords(status);
  if (pull) {
    const color = pull.tone === "ok" ? SUCCESS_TEXT : pull.tone === "quiet" ? "#9fb7d5" : "tomato";
    return (
      <div className="bonsai-prose bonsai-settings-bleed" style={{ ...LINE, color }} aria-live="polite">
        {pull.tone === "ok" ? <span aria-hidden="true">✓ </span> : null}
        <span>{pull.sentence ? `${pull.title}. ${pull.sentence}` : `${pull.title}.`}</span>
        {pull.tone === "bad" ? <RealError text={splitFailure(status.error ?? "").error} /> : null}
      </div>
    );
  }
  if (status.phase === "done" && !(status.error ?? "").trim()) {
    return (
      <div className="bonsai-prose bonsai-settings-bleed" style={{ ...LINE, color: SUCCESS_TEXT }} aria-live="polite">
        <span aria-hidden="true">✓ </span>
        <span>{(status.result_line ?? "").trim() || "Done."}</span>
      </div>
    );
  }
  if (!status.error) return null;
  const quiet = status.phase === "cancelled";
  return (
    <div
      className="bonsai-prose bonsai-settings-bleed"
      style={{ ...LINE, color: quiet ? "#9fb7d5" : "tomato", whiteSpace: "pre-wrap" }}
      aria-live="polite"
    >
      {quiet || status.error === DOWNLOADS_OFF_FAILED_LINE ? (
        plainWords(status.error)
      ) : (
        <FailureLines text={`Failed: ${plainWords(status.error)}`} />
      )}
    </div>
  );
}

/** In: the setup status the back end keeps, and whether a run is going. Out: the lines under the buttons. */
export function OllamaSetupStatusLine({
  status,
  busy,
  quiet = false,
}: {
  status: LocalOllamaSetupStatus | null;
  busy: boolean;
  /** The button reads "Repair the AI": the gray lines about installing are not for an AI that is there. */
  quiet?: boolean;
}) {
  if (busy) return null;
  const result = resultLine(status);
  if (quiet && !result) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2, userSelect: "none" }}>
      {result ?? (
        <div className="bonsai-prose" style={{ fontSize: textPx(10), color: "#8fa0b4", lineHeight: 1.35 }}>
          Install the official daemon, restart the service if needed, then pull models. Prefer stable Wi‑Fi.
        </div>
      )}
      <div className="bonsai-prose" style={{ fontSize: textPx(10), color: "#6b7c90", lineHeight: 1.35 }}>
        {quiet ? REPAIR_SITES_LINE : SITES_LINE}
      </div>
    </div>
  );
}
