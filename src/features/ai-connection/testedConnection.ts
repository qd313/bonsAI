/**
 * Title: A connection test's result, kept with the address it was tested with
 *
 * Purpose: A "Connected" or "Unreachable" line is only true of the address that was tested. This keeps the two
 * together and gives the result back only for that same address, so a changed address shows no old answer, a late
 * answer included. Typing the tested address back shows the result again. Spaces around an address are no change.
 *
 * Used for: OllamaWhereAiRunsSection.tsx (and its kept copy over a closed panel, ollamaTabLocalSurvival.ts), and the
 * first-time setup's PC screen (first-run/FirstRunWhereAiRunsModal.tsx).
 *
 * It also holds what the "PC address" box shows right now, so an answer that arrives after the address was changed
 * (or "Run AI on this Deck" switched on) is dropped whole: nothing saved, nothing shown.
 *
 * Does not: run a test, or decide whether two different spellings reach the same machine.
 */
import type { ConnectionStatus } from "./OllamaWhereAiRunsSection.types";

export type TestedConnection = { status: ConnectionStatus | null; address: string | null | undefined };

/* The box as last drawn, by whichever screen drew it: an answer can arrive after that screen was closed and rebuilt. */
let box = { typed: "", onDeck: false };

export function noteAddressBox(typed: string, onDeck: boolean): void {
  box = { typed, onDeck };
}

/** Whether a PC address's test, answering now, is still about the address in the box. */
export function boxStillHolds(address: string): boolean {
  return !box.onDeck && box.typed.trim() === address.trim();
}

/** The kept result if it was tested with `address`, else null. A result kept without an address matches nothing. */
export function statusForAddress(tested: TestedConnection, address: string): ConnectionStatus | null {
  return tested.address != null && tested.address.trim() === address.trim() ? tested.status : null;
}
