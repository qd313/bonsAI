/**
 * Title: The low-memory warning's four numbers, checked
 *
 * Purpose: Take the marker the back end sends with the low-memory warning (free, needed, left and kept-back memory,
 * whole numbers in MB) and hand back the four numbers only when they are a real reading, so the room bar can be drawn
 * from them and not from the warning's own sentence (plan 111, lane RN).
 *
 * Used for: lowMemoryRoomBar.tsx (every marker is checked again where it is drawn), useBonsaiAskOrchestration.ts
 * (the finished status's marker) and chatSlotTurns.ts (a saved answer's marker).
 *
 * Solves: A marker comes from the status, from a chat file and from the saved session, and any of them can hold
 * anything. Only four whole numbers that add up come through; anything else gives nothing, and the bar falls back
 * to the sentence's own numbers (the back end's `low_memory_saved.py` makes the same check for the chat file).
 *
 * Does not: Draw anything, build the sentence, or decide whether the AI runs past the room (the bar does).
 */
import type { LowMemoryMarker } from "../../../types/bonsaiUi";

/** No Deck has more than this (1 TB); a bigger number is not a reading. */
export const MAX_MB = 1_048_576;

const whole = (v: unknown): number | null => (typeof v === "number" && Number.isSafeInteger(v) ? v : null);

/* In: anything. Out: the four numbers when all are whole, in range, with "left" equal to "free" minus "needed"
   ("left" is below 0 when the AI needs more than is free); undefined otherwise. Nothing else in the object comes back. */
export function normalizeLowMemory(raw: unknown): LowMemoryMarker | undefined {
  if (typeof raw !== "object" || raw === null) return undefined;
  const o = raw as Record<string, unknown>;
  const free = whole(o.available_mb);
  const need = whole(o.needed_mb);
  const left = whole(o.left_mb);
  const kept = whole(o.limit_mb);
  if (free === null || need === null || left === null || kept === null) return undefined;
  if (free < 0 || free > MAX_MB || need <= 0 || need > MAX_MB || kept <= 0 || kept > MAX_MB) return undefined;
  if (left !== free - need) return undefined;
  return { available_mb: free, needed_mb: need, left_mb: left, limit_mb: kept };
}
