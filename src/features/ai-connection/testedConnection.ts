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
 * It also holds what each screen's "PC address" box shows, so an answer that arrives after the address was changed
 * (or "Run the AI on this Deck" switched on) is dropped whole: nothing saved, nothing shown. The setup popup opens over
 * the tab and both can draw, so each screen keeps its own note.
 *
 * Does not: run a test, or decide whether two different spellings reach the same machine.
 */
import { useLayoutEffect } from "react";

import type { ConnectionStatus } from "./OllamaWhereAiRunsSection.types";

export type TestedConnection = { status: ConnectionStatus | null; address: string | null | undefined };

/* Each screen's box as last drawn, outside the component: an answer can arrive after it was closed and rebuilt. */
const boxes = { tab: { typed: "", onDeck: false }, setup: { typed: "", onDeck: false } };

/**
 * Notes this screen's box once a draw is really on screen (a draw React throws away leaves no trace). Returns
 * whether a PC address's test, answering now, is still about the address in that box.
 */
export function useAddressBox(screen: keyof typeof boxes, typed: string, onDeck: boolean): (address: string) => boolean {
  useLayoutEffect(() => {
    boxes[screen] = { typed, onDeck };
  });
  return (address) => !boxes[screen].onDeck && boxes[screen].typed.trim() === address.trim();
}

/** The kept result if it was tested with `address`, else null. A result kept without an address matches nothing. */
export function statusForAddress(tested: TestedConnection, address: string): ConnectionStatus | null {
  return tested.address != null && tested.address.trim() === address.trim() ? tested.status : null;
}
