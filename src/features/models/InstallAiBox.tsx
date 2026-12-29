/**
 * Title: "Install the AI on this Deck?": Ollama, with or without the starter models
 *
 * Purpose: The box after Install Ollama (or Update the AI) on a Deck with no model, as drawn on mock-up board 28, tab 1,
 * way C. "What Install downloads" with the sum on the right, then two rows: Ollama, ticked and fixed, with its sites, and
 * Starter models, with a tick that can be changed, with theirs. Then "Install" and "Cancel", the ring on Cancel. The sum
 * follows the tick, and so does the line about the voice engine. What the person left out on the first-time setup stays
 * out of the row, its size and its words, and the box says so.
 *
 * Used for: useLocalOllamaSetupFlow.tsx, through the download notice's `ownBox` (downloadNotice.tsx), only while Internet
 * downloads are on. While they are off the notice asks "Turn on internet downloads?" first, unchanged.
 *
 * Solves: The box before it asked only about the starter models, and its Cancel still downloaded Ollama, about 1.5 GB.
 * Here Cancel and B stop everything, and Install with the second row unticked is how a person gets Ollama alone.
 *
 * Does not: Start, save or remember anything; it hands the tick to the caller.
 *
 * Focus: the shared two-button box (TwoButtonConfirmModal) with one stop above its buttons. Up from Install or Cancel
 * goes to the Starter models row, Down from the row to Install; the row's other directions hold. The Ollama row is not a
 * stop. See docs/focus-graph.md.
 */
import { useRef, useState, type CSSProperties } from "react";

import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { TwoButtonConfirmModal } from "../../shared/TwoButtonConfirmModal";
import { textPx } from "../../styles/textPx";
import { NAME_STYLE, ROW_STYLE, SMALL_STYLE, TAG_STYLE, TickBox } from "../ai-connection/first-run/firstRunChecklist";
import { PopupButton } from "../ai-connection/first-run/FirstRunPopupParts";
import { shortNoticeLine } from "../downloads/downloadNotice";
import { OLLAMA_PROGRAM_SITES } from "../downloads/downloadSites";
import { OLLAMA_DOWNLOAD_SIZE, totalDownloadSize } from "../downloads/downloadSizes";
import type { SearchStopProps } from "../search-tab/useSearchNav";
import { starterSetNotices, starterSetParts } from "./localOllamaStarterSet";
import { starterLeftOutLine, type StarterLeftOut } from "./starterSetLeftOut";

/**
 * The air in the rows and between the lines, as drawn. With the "Left out" line in the box it is drawn closer: at
 * Large text that one line more would push the title off the Deck's screen (InstallAiBox.fit.test.tsx).
 */
const ROOMY = { rowPad: "5px 0 6px", gap: 8 };
const CLOSE = { rowPad: "3px 0", gap: 3 };
const ROW_SMALL: CSSProperties = { ...SMALL_STYLE, lineHeight: 1.3 };
const SITE_LINE: CSSProperties = { ...ROW_SMALL, color: "#7f93aa" };
const HEAD_STYLE: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  gap: 8,
  marginBottom: 4,
  fontSize: textPx(10),
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "#8b929a",
};
const TOTAL_STYLE: CSSProperties = { letterSpacing: 0, textTransform: "none", fontSize: textPx(11.5), color: "#ffffff" };

/** What the starter models are for, less what was left out. */
function usedFor(leftOut: readonly StarterLeftOut[]): string {
  const uses = ["answers", ...(leftOut.includes("note_search") ? [] : ["notes"]), ...(leftOut.includes("voice") ? [] : ["voice input"])];
  return `for ${uses.length > 1 ? `${uses.slice(0, -1).join(", ")} and ${uses[uses.length - 1]}` : uses[0]}`;
}

const hold = () => true;

/**
 * In: what was left out at first setup, and what Cancel (and B) and Install do. Out: the box, with the starter models
 * ticked to begin with; the tick lives only as long as the box does.
 */
export function InstallAiBox({
  leftOut,
  onCancel,
  onInstall,
}: {
  leftOut: readonly StarterLeftOut[];
  /** Cancel and B. */
  onCancel: () => void;
  /** Install, with whether the starter models are ticked. */
  onInstall: (withStarterModels: boolean) => void;
}) {
  const [starter, setStarter] = useState(true);
  const rowNav = useRef<NavRefHolder["current"]>(null);
  const actionNav = useRef<NavRefHolder["current"]>(null);
  const parts = starterSetParts(leftOut);
  const total = totalDownloadSize(starter ? [OLLAMA_DOWNLOAD_SIZE, ...parts] : [OLLAMA_DOWNLOAD_SIZE]);
  const leftOutLine = starterLeftOutLine(leftOut);
  const faded = starter ? null : { opacity: 0.45 };
  const air = leftOutLine ? CLOSE : ROOMY;
  // Rows as the first-time checklist draws them, but as tall as their words. The second has no site tag on the
  // right: its sites are lines of their own under its name.
  const tickRow: CSSProperties = { ...ROW_STYLE, height: "auto", minHeight: 0, padding: air.rowPad };
  const wideRow: CSSProperties = { ...tickRow, gridTemplateColumns: "30px minmax(0, 1fr)", marginBottom: air.gap };
  const bright: CSSProperties = { color: "#c5d4e3", marginBottom: air.gap };
  const rowStop: SearchStopProps = {
    ref: () => {},
    navRef: rowNav,
    onMoveUp: hold,
    onMoveDown: () => takeHolderFocus(actionNav) || true,
    onMoveLeft: hold,
    onMoveRight: hold,
  };
  const body = (
    <div className="bonsai-prose" style={{ fontSize: textPx(12), color: "#9fb7d5", lineHeight: 1.45, textAlign: "left" }}>
      <div style={HEAD_STYLE}>
        <span>What Install downloads</span>
        <span data-bonsai-install-total="" style={TOTAL_STYLE}>
          {total} in all
        </span>
      </div>
      <div style={tickRow} data-bonsai-install-row="ollama">
        <TickBox on locked />
        <div style={NAME_STYLE}>
          Ollama
          <small style={ROW_SMALL}>{OLLAMA_DOWNLOAD_SIZE.label} · needed</small>
        </div>
        <span style={TAG_STYLE}>{OLLAMA_PROGRAM_SITES}</span>
      </div>
      <PopupButton
        stop={rowStop}
        look="row"
        rowStyle={wideRow}
        /* Unticking makes the box shorter, so the row moves under the highlight. */
        ownFrame
        ariaLabel="Starter models"
        ariaChecked={starter}
        onPress={() => setStarter((on) => !on)}
        label={
          <>
            <TickBox on={starter} locked={false} />
            <div style={{ ...NAME_STYLE, ...faded }}>
              Starter models
              <small style={ROW_SMALL}>
                {totalDownloadSize(parts)} · {usedFor(leftOut)}
              </small>
              {starterSetNotices({ leftOut }).map((n) => (
                <small key={n.site} style={SITE_LINE}>
                  {shortNoticeLine(n)}
                </small>
              ))}
            </div>
          </>
        }
      />
      {starter && !leftOut.includes("voice") ? <div style={bright}>The voice engine downloads even with microphone permission off.</div> : null}
      {leftOutLine ? <div style={bright}>{leftOutLine}</div> : null}
      <div>Keep the Deck awake and online. It takes a while.</div>
    </div>
  );
  return (
    <TwoButtonConfirmModal
      title="Install the AI on this Deck?"
      body={body}
      actionLabel="Install"
      onCancel={onCancel}
      onAction={() => onInstall(starter)}
      stopAbove={{ nav: rowNav, actionNav }}
    />
  );
}
