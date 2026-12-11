/**
 * Title: The memory bar's inside when the back end hands it the Deck's whole memory: a head line, three parts, a key
 *
 * Purpose: Board 9 tab 5 as picked (plan 110c): card c1-A's head line ("Memory: 12.0 of 14.5 GB in use"), its
 * thicker rail and its key of one row per part, drawn in card c2-A's folded look whatever "Read game &
 * screenshot context" says, because the Deck test of 2026-12-11 found no honest way to count a game's memory
 * (call c7, answer a). So the parts are three: "bonsAI's AI", "Everything else" (Steam, the Deck and any game) and
 * "Free". No game part, no game name. Words, colours and sizes are the drawing's
 * (docs/demos/mockup-board-9/src/75-membar.js, its b9t5Paint, and 65-membar.css).
 *
 * Used for: OllamaMemoryBar.tsx, inside the bar's button, whenever the reading carries the Deck's total; a reading
 * without it (an older back end, the stand-in PC) keeps today's thin bar there.
 *
 * Solves: Seeing what is using the Deck's memory, not only what the AI holds. The sizes, measured off the drawing's
 * stylesheet: the button's 4 points of padding, a 15-point head line, the rail (5 above, 8 tall, 6 below), one
 * 15-point row per part, 6 of padding: 89 points for three rows (`memorySplitButtonPx()`), 95 with the 6-point gap
 * above, against today's 39. Each part carries `data-bonsai-memory-part` and its exact bytes, so the rig reads
 * numbers, not pixels.
 *
 * Does not: Read the back end, decide the press's words (the head line gives way to today's words while a press is
 * answered: OllamaMemoryBar.tsx), or hold focus (the whole bar stays one button, one D-pad stop).
 */
import React from "react";

import { textPx } from "../../styles/textPx";
import { prefersReducedMotion } from "../preset-carousel/presetChipShared";
import { bytesToGb } from "../models/pullModelCatalog";
import type { MemorySplit } from "./useOllamaMemoryBar";

/** The drawing's words for the head line and the key. */
const MEMORY_SPLIT_WORDS = {
  head: "Memory: ",
  of: " of ",
  inUse: " GB in use",
  ai: "bonsAI's AI",
  other: "Everything else",
  free: "Free",
} as const;

/** The drawing's sizes, in points (65-membar.css: .b9t5-mem, .b9t5-rail, the key's rows). */
const PAD_TOP = 4;
const PAD_BOTTOM = 6;
const LINE = 15;
const RAIL_ABOVE = 5;
const RAIL_PX = 8;
const RAIL_BELOW = 6;

/** The button's height for a key of `rows` rows (89 for the three of the folded look). */
export function memorySplitButtonPx(rows = 3): number {
  return PAD_TOP + LINE + RAIL_ABOVE + RAIL_PX + RAIL_BELOW + rows * LINE + PAD_BOTTOM;
}

/** The bar empties over the drawing's 700 ms; at once with reduced motion. */
const MOVE_MS = 700;
const AI = "#77c4da";
const OTHER = "#5c6573";
const NUMBER = "#9ce7ff";
const SIZE = "#e8eef5";
const FREE_RAIL = "repeating-linear-gradient(135deg, rgba(134,239,172,0.45) 0 4px, rgba(134,239,172,0.15) 4px 8px)";
const FREE_SWATCH = "repeating-linear-gradient(135deg, rgba(134,239,172,0.7) 0 2px, rgba(134,239,172,0.25) 2px 4px)";
/** The thin dark line between two parts of the rail (the panel's own colour). */
const SEAM = "inset 1px 0 0 #0e141b";

type PartKey = "ai" | "other" | "free";
type Part = { key: PartKey; name: string; bytes: number; rail: string; swatch: string };

function partsOf(split: MemorySplit): Part[] {
  return [
    { key: "ai", name: MEMORY_SPLIT_WORDS.ai, bytes: split.aiBytes, rail: AI, swatch: AI },
    { key: "other", name: MEMORY_SPLIT_WORDS.other, bytes: split.otherBytes, rail: OTHER, swatch: OTHER },
    { key: "free", name: MEMORY_SPLIT_WORDS.free, bytes: split.freeBytes, rail: FREE_RAIL, swatch: FREE_SWATCH },
  ];
}

/** A size as the key writes it: "5.9 GB", and "0 GB" for nothing (the drawing's). */
function memorySplitGb(bytes: number): string {
  const gb = Math.round(bytesToGb(bytes) * 10) / 10;
  return gb > 0 ? `${gb.toFixed(1)} GB` : "0 GB";
}

/** The head line: what is in use (the total less what is free) out of the Deck's total. */
export function MemorySplitHead({ split }: { split: MemorySplit }): React.ReactElement {
  const used = bytesToGb(Math.max(0, split.totalBytes - split.freeBytes)).toFixed(1);
  return (
    <>
      {MEMORY_SPLIT_WORDS.head}
      <b style={{ color: NUMBER, fontWeight: 700 }}>{used}</b>
      {MEMORY_SPLIT_WORDS.of}
      {bytesToGb(split.totalBytes).toFixed(1)}
      {MEMORY_SPLIT_WORDS.inUse}
    </>
  );
}

const RAIL_STYLE: React.CSSProperties = {
  display: "flex",
  height: RAIL_PX,
  margin: `${RAIL_ABOVE}px 0 ${RAIL_BELOW}px`,
  borderRadius: 999,
  overflow: "hidden",
  background: "rgba(255,255,255,0.14)",
};
const KEY_STYLE: React.CSSProperties = { display: "grid", rowGap: 0 };
const ROW_STYLE: React.CSSProperties = { display: "flex", alignItems: "flex-start", gap: 5, minWidth: 0, lineHeight: `${LINE}px`, fontSize: textPx(11) };
const SWATCH_STYLE: React.CSSProperties = { flex: "none", display: "inline-block", width: 9, height: 9, borderRadius: 2, marginTop: 3 };

/** The rail and the key. `emptying`: a press has just started freeing the AI, so its part is drawn as an outline. */
export function MemorySplitParts({ split, emptying }: { split: MemorySplit; emptying: boolean }): React.ReactElement {
  const parts = partsOf(split);
  const total = split.totalBytes;
  const move = prefersReducedMotion() ? "none" : `width ${MOVE_MS}ms ease, background-color ${MOVE_MS}ms ease`;
  return (
    <>
      <span style={RAIL_STYLE} aria-hidden="true">
        {parts.map((p, i) => {
          const outlined = p.key === "ai" && emptying;
          const share = Math.max(0, Math.min(1, p.bytes / total));
          return (
            <span
              key={p.key}
              data-bonsai-memory-part={p.key}
              data-bytes={String(p.bytes)}
              {...(p.key === "ai" ? { "data-bonsai-memory-bar-fill": "" } : {})}
              style={{
                display: "block",
                height: "100%",
                flex: "none",
                width: `${(share * 100).toFixed(3)}%`,
                background: outlined ? "transparent" : p.rail,
                boxShadow: outlined ? `inset 0 0 0 1px ${AI}` : i > 0 ? SEAM : undefined,
                transition: move,
              }}
            />
          );
        })}
      </span>
      <span style={KEY_STYLE}>
        {parts.map((p) => (
          <span key={p.key} style={ROW_STYLE} data-bonsai-memory-key={p.key}>
            <i style={{ ...SWATCH_STYLE, background: p.swatch }} />
            <span style={{ flex: "1 1 auto", minWidth: 0 }}>{p.name}</span>
            <b style={{ flex: "none", color: SIZE, fontWeight: 700 }}>{memorySplitGb(p.bytes)}</b>
          </span>
        ))}
      </span>
    </>
  );
}
