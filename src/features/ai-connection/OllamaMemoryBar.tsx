/**
 * Title: The memory bar under the Keep models loaded slider: how much memory the AI holds, and A frees it
 *
 * Purpose: Board 7 tab 1, card 2C (plan 108b, the maintainer's pick, "the memory bar is the button"): a thin bar
 * under the slider. Its line reads "AI in memory: 5.9 GB" with a rail filled by that share of the Deck's memory, or
 * "Nothing loaded". The bar is a D-pad stop: A lets the Deck's own AI go, the fill empties, and the line says what
 * happened ("Freeing memory…" at the press, then "Freed 5.9 GB · next answer about 8 s slower" for 4 s, then "Nothing loaded"; "Nothing was loaded" when nothing was; board 7 round 3, card 3A). While an answer is
 * being written A lets nothing go: the line reads "The AI is answering. It will be let go when it finishes." and the
 * let-go happens by itself when the answer ends. With the ring on it the strip says what it is and what A does.
 *
 * Used for: OllamaTab.tsx, inside the Keep models loaded row, only while "Run AI on this Deck" is on (with the AI
 * on a PC it is not drawn at all, so it is never a stop). Its state is useOllamaMemoryBar.ts.
 *
 * Solves: The sizes are the drawing's, measured on it (72-keepalive-r2.js and 62-keepalive-r2.css, built and read in
 * a browser on 2026-11-23): 6 points under the slider's box, then a 33-point button (4 of padding, a 15-point line,
 * a 4-point rail 4 below it, 6 of padding), 39 in all; the line at 11 points, the number bold in the slider's blue.
 *
 * Focus: the AI models button's shape (OllamaModelsButton.tsx): a Decky Button inside a Focusable that holds the
 * bar's Up and Down (Steam calls a Focusable's move handlers, never a Decky Button's), A through the button's own
 * press. The tab hands both moves in: Up to the slider's knob, Down to the floating Open all button (the tab's end).
 * The Focusable's Steam node is the Search tab's "memory-bar" holder (bonsaiSettingRowNav.ts), so "free memory" in
 * Search puts the ring on the bar by Steam's own transfer. The stop is there while the AI is on this Deck, loaded or
 * not, so the D-pad route never changes under the ring.
 *
 * The Deck's whole memory (plan 110c, board 9 card c1-A, drawn folded as card c2-A): when the reading carries the
 * Deck's total, the button holds OllamaMemorySplit.tsx instead of the line and the thin rail: "Memory: 12.0 of 14.5
 * GB in use", a thicker rail of three parts and a key of three rows, 95 points with the gap instead of 39. While a
 * press is answered, today's words ("Freeing memory…", the freed line, "Nothing was loaded", the answering line)
 * stand in for the head line, as drawn. Still one button, so still one stop with the same Up, Down and A.
 *
 * Does not: Decide where Up and Down go, or talk to the back end itself (the hook does).
 */
import React, { useState } from "react";
import { Button, Focusable } from "@decky/ui";

import { FOCUS_RING_BTN_CLASS } from "../../styles/settingsGlassButton";
import { textPx } from "../../styles/textPx";
import { DenseRow } from "../folded-tabs/DenseRow";
import { prefersReducedMotion } from "../preset-carousel/presetChipShared";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";
import { OLLAMA_ROW_HELP } from "./ollamaTabFolds";
import { MemorySplitHead, MemorySplitParts } from "./OllamaMemorySplit";
import { MEMORY_BAR_WORDS, memoryBarFill, memoryBarGb, useOllamaMemoryBar, type MemoryBarView } from "./useOllamaMemoryBar";

/** The Search tab's row id for the bar (bonsaiSettingsIndex.ts). */
const MEMORY_BAR_ROW = "memory-bar";

/** The drawing's gap under the slider's box (the row's 6-point gap). */
const GAP_ABOVE_PX = 6;
/** The bar empties over the drawing's 700 ms; at once with reduced motion. */
const EMPTY_MS = 700;

const ROW_STYLE: React.CSSProperties = { display: "flex", flexDirection: "row", width: "100%" };
/* The drawing's .b7r-mem: flat, no border, the line then the rail. */
const BAR_STYLE: React.CSSProperties = {
  display: "block",
  width: "100%",
  minWidth: 0,
  minHeight: 0,
  margin: 0,
  padding: "4px 2px 6px",
  border: 0,
  borderRadius: 4,
  boxSizing: "border-box",
  color: "#cdd9e6",
  textAlign: "left",
  fontSize: textPx(11),
  fontWeight: 400,
  lineHeight: "15px",
};
const RAIL_STYLE: React.CSSProperties = {
  display: "block",
  position: "relative",
  height: 4,
  marginTop: 4,
  borderRadius: 999,
  background: "rgba(255,255,255,0.14)",
  overflow: "hidden",
};
const FILL_STYLE: React.CSSProperties = { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 999, background: "#77c4da" };
const NUMBER = "#9ce7ff";
const SAID_NONE = "#9fb7d5";
const FREED = "#86efac";

/** The bar's line for what it shows. */
function Words({ view }: { view: MemoryBarView }): React.ReactElement {
  const bold = (text: string, color: string) => <b style={{ color, fontWeight: 700 }}>{text}</b>;
  switch (view.kind) {
    case "loaded":
      return <>{MEMORY_BAR_WORDS.loaded}{bold(memoryBarGb(view.bytes), NUMBER)}</>;
    case "freeing":
      return bold(MEMORY_BAR_WORDS.freeing, NUMBER);
    case "freed":
      return <>{bold(`${MEMORY_BAR_WORDS.freed}${memoryBarGb(view.bytes)}`, FREED)}{MEMORY_BAR_WORDS.freedCost}</>;
    case "nothingWas":
      return bold(MEMORY_BAR_WORDS.nothingWas, SAID_NONE);
    case "answering":
      return <>{MEMORY_BAR_WORDS.answering}</>;
    default:
      return bold(MEMORY_BAR_WORDS.none, NUMBER);
  }
}

export type OllamaMemoryBarProps = {
  /** The bar's own row, for the tab's finder (useOllamaTabFocus.ts) and the hook. */
  hostRef: React.RefObject<HTMLDivElement | null>;
  onMoveUp: () => boolean;
  onMoveDown: () => boolean;
};

/** The bar. See the header for its words, its sizes and where the ring goes. */
export function OllamaMemoryBar({ hostRef, onMoveUp, onMoveDown }: OllamaMemoryBarProps): React.ReactElement {
  const { view, split, emptying, press } = useOllamaMemoryBar(hostRef);
  /* The drawing lightens the bar a touch under the ring; the plugin's ring itself is its settings buttons' (scopeBase.ts). */
  const [ringed, setRinged] = useState(false);
  const navRef = bonsaiSettingRowNav(MEMORY_BAR_ROW);
  const fill = emptying ? 0 : memoryBarFill(view);
  return (
    <DenseRow kind="button" label={MEMORY_BAR_WORDS.label} help={OLLAMA_ROW_HELP.memoryBar} hostRef={hostRef}>
      <div style={{ paddingTop: GAP_ABOVE_PX }} onFocus={() => setRinged(true)} onBlur={() => setRinged(false)}>
        <Focusable flow-children="horizontal" style={ROW_STYLE} {...({ navRef, onMoveUp, onMoveDown } as Record<string, unknown>)}>
          <Button
            className={FOCUS_RING_BTN_CLASS}
            onClick={press}
            data-bonsai-memory-bar={view.kind}
            style={{ ...BAR_STYLE, background: ringed ? "rgba(255,255,255,0.05)" : "transparent" }}
          >
            <span style={{ display: "block" }}>
              {split && (view.kind === "loaded" || view.kind === "none") ? <MemorySplitHead split={split} /> : <Words view={view} />}
            </span>
            {split ? (
              <MemorySplitParts split={split} emptying={emptying} />
            ) : (
              <span style={RAIL_STYLE} aria-hidden="true">
                <span
                  data-bonsai-memory-bar-fill=""
                  style={{ ...FILL_STYLE, width: `${fill * 100}%`, transition: prefersReducedMotion() ? "none" : `width ${EMPTY_MS}ms ease` }}
                />
              </span>
            )}
          </Button>
        </Focusable>
      </div>
    </DenseRow>
  );
}
