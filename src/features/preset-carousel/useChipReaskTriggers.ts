/**
 * Title: When the suggestion buttons must be asked for again
 *
 * Purpose: The buttons drawn from a game's notes are fetched once and kept. This file watches for a change
 * that makes the kept ones wrong and asks for new ones.
 *
 * Used for: useSuggestedPromptChips, which owns the buttons and does the asking.
 *
 * Solves: With the game notes off, then another game, then the notes back on, the old game's buttons could
 * show until the next answer. And a boss named in one chat stayed on a button after another chat was opened.
 *
 * Does not: Fetch, draw or order buttons. It does not react to the settings arriving when the panel opens:
 * the first fetch is the hook's own.
 */
import { useEffect, useRef, useSyncExternalStore } from "react";

import { loadActiveChatSlotId, subscribeActiveChatSlotId } from "../plugin-shell/pluginStorage";

let newestTurn = 0;

/** Count a new request for buttons. The answer says whether it is still the newest one. */
export function takeChipTurn(): () => boolean {
  const turn = ++newestTurn;
  return () => turn === newestTurn;
}

export type ChipReaskTriggers = {
  /** The "Knowledge base" switch. */
  notesOn: boolean;
  settingsLoaded?: boolean;
  /** Saves a changed setting right away: the back end reads it from disk when it picks the buttons. */
  saveSettingsNow?: () => Promise<void>;
  /** Fetch the game's buttons again and draw the row. */
  reask: () => void;
};

/**
 * Ask for the buttons again when the notes are switched back on, and when another chat is opened.
 *
 * Going from no chat to a chat asks for nothing: that is a question making its own chat, and the row must
 * not be drawn again under it. The answer's own reseed follows.
 */
export function useChipReaskTriggers(a: ChipReaskTriggers): void {
  const latest = useRef(a);
  latest.current = a;
  const notesWereOnRef = useRef<boolean | undefined>(undefined);
  useEffect(() => {
    if (a.settingsLoaded === false) {
      return;
    }
    const wereOn = notesWereOnRef.current;
    notesWereOnRef.current = a.notesOn;
    if (wereOn === false && a.notesOn) {
      void Promise.resolve(latest.current.saveSettingsNow?.()).then(() => latest.current.reask());
    }
  }, [a.notesOn, a.settingsLoaded]);

  const openChat = useSyncExternalStore(subscribeActiveChatSlotId, loadActiveChatSlotId);
  const chatBeforeRef = useRef(openChat);
  useEffect(() => {
    const before = chatBeforeRef.current;
    chatBeforeRef.current = openChat;
    if (before !== openChat && before !== null) {
      latest.current.reask();
    }
  }, [openChat]);
}
