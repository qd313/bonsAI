/**
 * Title: What "settings by asking" keeps between one question and the next
 *
 * Purpose: Which question may be looked behind, the one check that is running, what the AI named for the last answer,
 * and which offers were turned down.
 *
 * Used for: whoseWords.ts notes each question sent, applyBackgroundStatus.ts says when its answer is finished,
 * heldLogQuestion.ts drops everything when the next question is asked, and useSettingsOffer.ts reads it for the screen.
 *
 * Solves: The check must never start for words that were not the person's own, never twice for one answer, and never
 * hold up the next question. It is kept outside the screen, so a closed panel loses nothing.
 *
 * Does not: Judge what the AI named (settingsWishOffer.ts), change a setting, or write into a chat. A restart of the
 * plugin forgets the offers turned down.
 *
 * How it works: `noteWishQuestion()` keeps the words of a typed question, or nothing for any other. When that very
 * question's answer is finished, `checkSettingsWishAfter()` asks the back end once. `dropSettingsWish()` (a new
 * question) and `settingsWishChatIs()` (another chat) tell the back end to stop, and whatever it says later is thrown
 * away.
 */
import { useSyncExternalStore } from "react";

import { callDeckyWithTimeout } from "../../shared/deckyCall";
import type { SettingsWish } from "./settingsWishOffer";

/** The check is one short request; a back end that says nothing for this long will not be waited for. */
const ANSWER_WITHIN_MS = 30000;

type Found = { chatId: string | null; wish: SettingsWish };

let asked: { question: string; pcIp: string } | null = null;
let running: { chatId: string | null } | null = null;
let found: Found | null = null;
let checkedRequest: number | null = null;
const turnedDown = new Set<string>();
const listeners = new Set<() => void>();

function tell(): void {
  listeners.forEach((fn) => fn());
}

function stopRunning(): void {
  if (!running) return;
  running = null;
  void callDeckyWithTimeout<[], unknown>("stop_settings_wish", []).catch((e) => console.error("[bonsAI] settings wish stop failed", e));
}

export function forgetSettingsWish(): void {
  if (!found) return;
  found = null;
  tell();
}

/** The next question is on its way: the check stops, and the offer under the last answer goes. */
export function dropSettingsWish(): void {
  stopRunning();
  asked = null;
  forgetSettingsWish();
}

/** A question goes out. `question`: its words when they are the person's own, else null. */
export function noteWishQuestion(question: string | null, pcIp: string): void {
  asked = question ? { question: question.trim(), pcIp } : null;
}

/** An answer on screen is finished. */
export function checkSettingsWishAfter(requestId: number | null | undefined, question: string, chatId: string | null): void {
  if (typeof requestId !== "number" || requestId === checkedRequest || asked?.question !== question.trim()) return;
  const { pcIp } = asked;
  asked = null;
  checkedRequest = requestId;
  const mine = (running = { chatId });
  void callDeckyWithTimeout<[number, string], { wish?: SettingsWish | null }>("check_settings_wish", [requestId, pcIp], ANSWER_WITHIN_MS)
    .then((reply) => {
      if (running !== mine) return;
      running = null;
      if (!reply?.wish) return;
      found = { chatId, wish: reply.wish };
      tell();
    })
    .catch((e) => {
      if (running === mine) running = null;
      console.error("[bonsAI] settings wish check failed", e);
    });
}

/** The chat now on screen: a check for another one stops. */
export function settingsWishChatIs(chatId: string | null): void {
  if (running && running.chatId !== chatId) stopRunning();
}

export function useFoundSettingsWish(): Found | null {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => found,
  );
}

export function wasTurnedDown(key: string): boolean {
  return turnedDown.has(key);
}

export function turnDown(key: string): void {
  turnedDown.add(key);
  forgetSettingsWish();
}

export function resetSettingsWishForTests(): void {
  asked = null;
  running = null;
  found = null;
  checkedRequest = null;
  turnedDown.clear();
}
