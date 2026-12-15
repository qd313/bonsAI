/**
 * Title: The room bar inside the low-memory warning
 *
 * Purpose: Board 9, tab 9, card e2-A as picked (2026-12-12, "Today's warning plus the room bar"): under the warning's
 * words, one outlined bar that is the room beside the game, the AI's bar inside it running out through its right end,
 * the stretch outside the outline in red, and one line: "Too big by 1.2 GB: needs 5.7, room for 4.5." The look is the
 * drawing's (docs/demos/mockup-board-9/src/79-tap-and-room.js, b9t9RoomBar, and 69-tap-and-room.css); the colours are
 * the Ollama tab's bar (#77c4da) and Expert's red (#f87171, askMode.ts).
 *
 * Used for: buildAnswerBubbleElement.tsx, inside the answer bubble, after the words and before the foot that holds
 * "Ask anyway".
 *
 * Solves: Seeing at a glance how far the AI runs past the room the game leaves, with the warning's own numbers.
 *
 * How it works:
 *
 *     |<------------------ the line's whole width = what the AI needs ------------------>|
 *     ( outline: the room = free - kept back )
 *     [ AI's colour, inside the outline     ][ red: the stretch past the outline's end   ]
 *     Too big by 1.2 GB: needs 5.7, room for 4.5.
 *
 * 1. The numbers are read from the warning's own words. The back end builds those words from four whole numbers
 *    (ollama_memory_guard.py, low_memory_words: free, needed, left, kept back), and the words are what the live turn
 *    shows and what a saved chat keeps, so the live bar and the reopened bar are drawn from the same text. (The back
 *    end's `low_memory` marker reaches neither the screen's status nor the saved turn today.)
 * 2. Checked on the way in: "left" must equal free minus needed (or the words must say "more than is free" when it is
 *    not above 0), what is needed must be above 0, and the AI must really run past the room. Anything else draws no
 *    bar and no line, never a guess. A chat saved with other words draws no bar either.
 * 3. room = free - kept back, never under 0; over = needed - room. The line writes the overflow as the rounded need
 *    minus the rounded room, so its three numbers always add up (5.8 - 4.6 = 1.2, never 1.3). The outline is room / needed of the line and the
 *    red is over / needed, each held to 0..100 percent, measured from the line's right end. Room 0, or a room that
 *    rounds to 0.0 GB, draws an 8-point stub of outline and all of the AI's bar red, and the line says "room for 0".
 *    An overflow that rounds to 0.0 is written "0.1" and its red is never under 3 points, so the line never says the
 *    AI is too big by nothing. A number over 1,048,576 MB (1 TB) is not a reading: no bar.
 * 4. Sizes in GB to one decimal, MB / 1024, rounded the way the Ollama tab's bar rounds (memoryBarGb).
 *
 * Does not: Hold focus (plain boxes, no D-pad stop, so the route through the warning is unchanged), decide when the
 * warning shows, or draw the button.
 */
import React from "react";

import { textPx } from "../../../styles/textPx";
import { memoryBarGb } from "../../ai-connection/useOllamaMemoryBar";
import { isLowMemoryAnswer } from "./lowMemoryNotice";
import { MAX_MB, normalizeLowMemory } from "./lowMemoryMarker";
import type { LowMemoryMarker } from "../../../types/bonsaiUi";

/** The words low_memory_words builds, with its four numbers. */
const WARNING_NUMBERS =
  /The Deck has about ([\d,]+) MB free and the AI needs about ([\d,]+) MB, so (?:loading it would use more than is free|loading it would leave only about ([\d,]+) MB) \(bonsAI keeps at least ([\d,]+) MB back\)/;

/** The drawing's sizes, in points (69-tap-and-room.css: .b9t9-pic, .b9t9-room, .b9t9-track, .b9t9-fill). */
const SIZE = { gapAbove: 8, barAbove: 2, barBelow: 6, barTall: 12, inset: 3, stub: 8, border: 1.5, line: 13, minRed: 3 } as const;
/** Where the warning's words start inside the bubble: each answer section's 2-point marker border and 6-point
 *  padding (answerBubble.ts, .bonsai-answer-stop). The drawing lines the bar and its line up with the words. */
const WORDS_INDENT = 8;
const AI = "#77c4da";
const RED = "#f87171";

export type RoomBar = {
  /** Share of the line the outline takes (room / needed), 0..100. */
  roomPct: number;
  /** Share of the line the red takes (over / needed), 0..100. */
  overPct: number;
  /** The three numbers as written: "1.2", "5.7", "4.5" (room 0 is "0"). */
  over: string;
  need: string;
  room: string;
};

const MIB = 1024 * 1024;
const gb = (mb: number): string => memoryBarGb(mb * MIB).replace(/ GB$/, "");
/** A size in tenths of a GB, as the line writes it (5.7 GB is 57). */
const tenths = (mb: number): number => Math.round(parseFloat(gb(mb)) * 10);
const whole = (s: string | undefined): number | null => (s === undefined ? null : Number(s.replace(/,/g, "")));
const share = (part: number, of: number): number => Math.max(0, Math.min(100, (part / of) * 100));

/* In: an answer's text, and the four numbers the back end sent with it when it did. Out: the bar's shares and the line's
   numbers, or null when it is not the warning or its numbers do not hold together. A real marker is all the bar needs
   (any wording, any language); a missing or wrong one is dropped and the sentence's own numbers are read, as for a chat
   saved before the marker was kept. */
export function readRoomBar(text: string | null | undefined, marker?: unknown): RoomBar | null {
  const sent = normalizeLowMemory(marker);
  if (sent) return barFrom(sent.available_mb, sent.needed_mb, sent.left_mb > 0 ? sent.left_mb : null, sent.limit_mb);
  if (!isLowMemoryAnswer(text)) return null;
  const m = WARNING_NUMBERS.exec(text as string);
  if (!m) return null;
  return barFrom(whole(m[1]), whole(m[2]), whole(m[3]), whole(m[4]));
}

/* In: free, needed, left (null when the warning says the AI needs more than is free) and kept-back MB. Out: the bar. */
function barFrom(free: number | null, need: number | null, left: number | null, kept: number | null): RoomBar | null {
  if (free === null || need === null || kept === null) return null;
  if (![free, need, kept].every((n) => Number.isSafeInteger(n) && n <= MAX_MB)) return null;
  if (left === null ? free - need > 0 : left !== free - need) return null;
  const room = Math.max(0, free - kept);
  const over = need - room;
  if (need <= 0 || over <= 0) return null;
  /* The line's overflow is the rounded need minus the rounded room, so its three numbers always add up; it never
     reads 0.0 (the AI does run over), so at least 0.1. A room that rounds to 0.0 is drawn and written as room 0. */
  const roomTenths = tenths(room);
  const overTenths = Math.max(1, tenths(need) - roomTenths);
  const roomZero = roomTenths === 0;
  return {
    roomPct: roomZero ? 0 : share(room, need),
    overPct: roomZero ? 100 : share(over, need),
    over: (overTenths / 10).toFixed(1),
    need: gb(need),
    room: roomZero ? "0" : gb(room),
  };
}

const BAR: React.CSSProperties = { position: "relative", height: SIZE.barTall, margin: `${SIZE.barAbove}px 0 ${SIZE.barBelow}px` };
const PART: React.CSSProperties = { position: "absolute", top: SIZE.inset, bottom: SIZE.inset };

/* In: the bubble's answer text. Out: the bar and its line, or nothing when the text carries no usable numbers. */
export function LowMemoryRoomBar(props: { text: string; marker?: LowMemoryMarker | null }) {
  const bar = readRoomBar(props.text, props.marker);
  if (!bar) return null;
  const stub = bar.roomPct === 0;
  return (
    <div
      className="bonsai-room-bar"
      style={{ margin: `${SIZE.gapAbove}px 0 0`, paddingLeft: WORDS_INDENT, fontSize: textPx(10), lineHeight: `${SIZE.line}px`, color: "#cdd9e6" }}
    >
      <div
        className="bonsai-room-bar__bar"
        role="img"
        aria-label={`The room beside this game, ${bar.room} GB. The AI needs ${bar.need} GB and runs ${bar.over} GB past its end.`}
        style={BAR}
      >
        <span
          className="bonsai-room-bar__room"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: stub ? SIZE.stub : `${bar.roomPct}%`,
            boxSizing: "border-box",
            borderRadius: 999,
            background: "rgba(0,0,0,.3)",
            border: `${SIZE.border}px solid rgba(232,238,245,.85)`,
          }}
        />
        {stub ? null : (
          <span
            className="bonsai-room-bar__ai"
            style={{ ...PART, left: SIZE.inset, right: `${bar.overPct}%`, borderRadius: "999px 0 0 999px", background: AI }}
          />
        )}
        <span
          className="bonsai-room-bar__over"
          style={{
            ...PART,
            right: 0,
            width: stub ? `calc(100% - ${SIZE.inset}px)` : `${bar.overPct}%`,
            minWidth: SIZE.minRed,
            borderRadius: stub ? 999 : "0 999px 999px 0",
            background: RED,
          }}
        />
      </div>
      <span className="bonsai-room-bar__line" style={{ display: "block" }}>
        <b style={{ color: RED, fontWeight: 700 }}>{`Too big by ${bar.over} GB:`}</b>
        {` needs ${bar.need}, room for ${bar.room}.`}
      </span>
    </div>
  );
}
