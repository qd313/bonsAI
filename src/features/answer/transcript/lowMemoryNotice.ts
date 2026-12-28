/**
 * Title: The "not enough free memory" answer, as the screen recognises it
 *
 * Purpose: Name the words of the warning the back end gives, instead of an answer, when loading
 * the AI on this Deck would leave too little free memory, and say whether a piece of answer text is that
 * warning. Also sends the "Ask anyway" press: one call that arms the back end's one-shot, then the same
 * question goes again through the ordinary Ask. "Ask again" under a failed answer takes the same way, without arming.
 *
 * Used for: MainTabChatTranscript.tsx, which shows an "Ask anyway" button inside that warning's own bubble
 * (ChatTranscriptHintRows.tsx draws it, at the bubble's foot).
 *
 * Solves: The warning travels as plain text, like the "AI is not set up" answer, so the screen finds it
 * by its words; tests/test_ollama_memory_guard.py reads this file to prove they match
 * backend/ollama/ollama_memory_guard.py (LOW_MEMORY_MESSAGE). A chat saved by an older version holds the longer
 * warning, which began differently, so that opening is still known here.
 *
 * Does not: Draw the button, decide what the warning says, or add an argument to the Ask:
 * the one-shot lives in the back end's memory for 60 seconds and the next Ask uses it up.
 */
import { useSyncExternalStore } from "react";
import { callDeckyWithTimeout } from "../../../shared/deckyCall";
import { takeQuestionBoxAfterPress } from "../../ask/bar/questionBoxFastPress";
import type { AskAttachmentSnapshot } from "../../../types/backgroundAsk";
import type { AskOllamaOpts } from "../../ask/flow/askOrchestration";

const LOW_MEMORY_MESSAGE = "Not enough free memory to start the AI, and asking anyway may freeze the Deck.";
/** How the warning began in older versions (its numbers and tips followed). Saved chats still hold it. */
const OLD_WARNING_START = "Not enough free memory to start the AI.";

/* In: an answer's text. Out: true when it is the low-memory warning, today's or one an older chat saved. */
export function isLowMemoryAnswer(text: string | null | undefined): boolean {
  if (typeof text !== "string") return false;
  const words = text.trimStart();
  return words.startsWith(LOW_MEMORY_MESSAGE) || words.startsWith(OLD_WARNING_START);
}

type Reask = (question?: string, opts?: AskOllamaOpts) => void | Promise<void>;

/* False only while "Ask again" (a failed answer's button) hands its press on: that one must not switch the memory check off. */
let armThisPress = true;
export function askAgain(press: () => void): void {
  armThisPress = false;
  try {
    press();
  } finally {
    armThisPress = true;
  }
}

/* True from the press until the question has gone out again: a second press in that gap would arm and ask twice. */
let askAnywayInFlight = false;
const pressListeners = new Set<() => void>();
function setAskAnywayInFlight(v: boolean): void {
  if (askAnywayInFlight === v) return;
  askAnywayInFlight = v;
  pressListeners.forEach((fn) => fn());
}

/*
 * Whether "Ask anyway" was pressed and the question has not gone out yet, redrawing the caller when
 * that changes. The button reads it to say "Asking…" beside its turning ring.
 */
export function useAskAnywayPressed(): boolean {
  return useSyncExternalStore(
    (fn) => {
      pressListeners.add(fn);
      return () => pressListeners.delete(fn);
    },
    () => askAnywayInFlight,
  );
}

/*
 * In: the Ask function the screen already has, the question the warning answered, and the pictures it was asked
 * with (left out when the caller does not know them: the Ask then looks them up). What is in the question box now,
 * words or a picture, stays there for the next question.
 * Out: arms the one-shot, then asks the same question again. A press while an earlier one is still on its
 * way does nothing. If arming fails (the call timed out) the question still goes again: it either gets
 * through, or the warning comes back, which is the honest answer. The guard is always released, so the
 * warning coming back can be pressed again. A press handed on by askAgain is the same without the arming.
 */
export async function askAnyway(reask: Reask, question: string, display: string = question, pictures?: AskAttachmentSnapshot[]): Promise<void> {
  if (askAnywayInFlight) return;
  const arm = armThisPress; // read before the first wait: askAgain puts it back as soon as its press returns
  setAskAnywayInFlight(true);
  try {
    if (arm) {
      try {
        await callDeckyWithTimeout<[], unknown>("arm_ollama_ask_anyway", []);
      } catch {
        /* the second ask below says what happened */
      }
    }
    const sent = reask(question, { threadQuestionDisplay: display, keepQuestionBox: true, attachments: pictures });
    /* The button goes away with the send, which first takes the page's focus off whatever has it. */
    takeQuestionBoxAfterPress();
    await sent;
  } catch {
    /* the question could not start: the button gets its old words back so it can be pressed again */
  } finally {
    setAskAnywayInFlight(false);
  }
}
