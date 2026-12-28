/**
 * Title: A question and its answer that could not be saved
 *
 * Purpose: When a chat cannot be written (the storage is full, the chat folder is locked), the words on screen are
 * the only copy there is. This file remembers that they are, so nothing reads the screen back from disk over them,
 * and tells the person once, in plain words with the real error below.
 *
 * Used for: useChatSlots.ts (making a chat, and reading the screen back from disk) and applyBackgroundStatus.ts
 * (which hands over every status it paints).
 *
 * Solves: The answer was on screen while it was written and then both it and the question vanished: the screen
 * reread a chat that did not exist, and the error from making it was thrown away.
 *
 * Does not: Keep the words itself (the screen does), draw anything on the Ask screen, or try the save again.
 *
 * Gotchas: The memory is the module's, not a component's, on purpose: a Decky box and a Quick Access close rebuild
 * the screen, and the answer painted back from the back end's status must not be blanked then either.
 */
import { toaster } from "@decky/api";

import { formatDeckyRpcError } from "../../../shared/deckyCall";
import { errorLine, RealError } from "../../../shared/failureWords";
import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";

const NOT_SAVED_TITLE = "This chat could not be saved";
const NOT_SAVED_BODY = "The answer stays here until you leave it.";
/* For a chat that is no longer on screen: its answer cannot "stay here". */
const ELSEWHERE_TITLE = "A chat could not be saved";
const ELSEWHERE_BODY = "Its newest answer is not in it.";

/** Why the new chat on screen could not be made, until the person has been told. "" when it could. */
let newChatError = "";
/** The questions whose answers are painted on the new chat on screen. No chat file holds them. */
const newChatAnswers = new Set<number>();
/** The same for a new chat that has since been left. A chat with no file has no id, so these are its name. */
const leftAnswers = new Set<number>();
/** The saved chat on screen whose question or answer is not all in its file. */
let unsavedIn: string | undefined;
/** The person has been told about the chat on screen. */
let told = false;
/** The questions the person has been told about, so leaving a chat does not say it twice. */
const toldAnswers = new Set<number>();

/** The back end's own words for the chat's file start with what the title already says. */
const realError = (error: string) => errorLine(error.replace(/^Failed to save the chat(?: list)?: /, ""));

function popUp(title: string, plain: string, error: string): void {
  console.error(`[bonsAI] ${title}`, error);
  toaster.toast({
    title,
    body: (
      <>
        <div>{plain}</div>
        <RealError text={realError(error)} />
      </>
    ),
    duration: 6000,
  });
}

/* Once for the chat on screen, however many of its questions fail. */
function tell(error: string, id: number): void {
  toldAnswers.add(id);
  if (told) return;
  told = true;
  popUp(NOT_SAVED_TITLE, NOT_SAVED_BODY, error);
}

/** Making the new chat failed; `failure` is what was thrown. Said when its question is painted. */
export function noteNewChatNotSaved(failure: unknown): void {
  newChatError = formatDeckyRpcError(failure);
}

/**
 * Every status the Ask screen is about to paint. `openChatId`: the chat on screen, null for a new one. True when
 * the status belongs to a new chat that has been left, so it is another chat's and nothing of it may be painted.
 */
export function followUnsavedChat(status: BackgroundRequestStatus, openChatId: string | null | undefined): boolean {
  const id = status.request_id;
  if (status.status === "idle" || typeof id !== "number") return false;
  const error = status.save_error ?? "";
  const chat = status.chat_slot_id;
  if (!chat) {
    if (leftAnswers.has(id)) return true;
    if (openChatId !== null) return false;
    newChatAnswers.add(id);
    if (newChatError) tell(newChatError, id);
    newChatError = "";
  } else if (chat === openChatId) {
    if (error) {
      unsavedIn = chat;
      tell(error, id);
    } else if (unsavedIn === chat) {
      unsavedIn = undefined;
      told = false;
    }
  } else if (error && openChatId !== undefined && status.status !== "pending" && !toldAnswers.has(id)) {
    toldAnswers.add(id);
    popUp(ELSEWHERE_TITLE, ELSEWHERE_BODY, error);
  }
  return false;
}

/** Whether the chat on screen shows words no file holds. */
export function screenHoldsUnsaved(openChatId: string | null): boolean {
  return openChatId === null ? newChatAnswers.size > 0 : unsavedIn === openChatId;
}

/** Another chat, or a new one, takes the screen: what was on it is left. */
export function leaveUnsavedChat(): void {
  newChatAnswers.forEach((id) => leftAnswers.add(id));
  newChatAnswers.clear();
  newChatError = "";
  unsavedIn = undefined;
  told = false;
}

export function resetUnsavedChatForTests(): void {
  leaveUnsavedChat();
  leftAnswers.clear();
  toldAnswers.clear();
}
