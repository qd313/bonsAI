/**
 * Title: Asking the back end for what the Search tab searches
 *
 * Purpose: The calls the Search tab makes: the questions asked in every saved chat, the notes
 * the person kept and the switch on each, and the knowledge library's game notes for a word. They go
 * through the same deadline wrapper as every other call. A read that fails, by a thrown call or by an answer
 * without its list, throws with the real error, never an empty list: the tab must be able to tell "nothing
 * there" from "not read". A failed save comes back with the back end's own plain words so the tab can show them.
 *
 * Used for: useSearchIndex.ts, useGameNotes.ts, the notes sheet (through useUserNotes.ts) and this file's own test.
 *
 * Solves: Keeps the call names and the answer shapes of the back end's search calls in one file.
 *
 * Does not: Search or sort anything; searchModel.ts does that.
 */
import { callDeckyWithTimeout, formatDeckyRpcError } from "../../shared/deckyCall";
import type { GameNotesResult, SearchChat, UserNote } from "./searchTypes";

/** What a read sends back when it did not go well. */
type FailedRpc = { ok?: boolean; error?: string; real_error?: string };
type ChatQuestionsRpc = FailedRpc & { chats?: SearchChat[] };
type NotesRpc = FailedRpc & { notes?: UserNote[] };
type SaveNoteRpc = { ok?: boolean; note?: UserNote; error?: string; real_error?: string };
type GameNotesRpc = FailedRpc & { installed?: boolean; notes?: GameNotesResult["notes"]; reason?: string };

/* The error for an answer that came back without what was asked for. */
function failedRead(method: string, res: FailedRpc | null | undefined): Error {
  return new Error(res?.real_error || res?.error || `No usable answer from ${method}`);
}

/** What the person is told when a save fails and the back end gave no words of its own. */
const SAVE_FAILED = "That note could not be saved.";

/** Every saved chat with the questions the person typed in it; throws when they could not be read. */
export async function listChatSlotQuestions(): Promise<SearchChat[]> {
  const res = await callDeckyWithTimeout<[], ChatQuestionsRpc>("list_chat_slot_questions", []);
  if (res?.ok === true && Array.isArray(res.chats)) return res.chats;
  throw failedRead("list_chat_slot_questions", res);
}

/** Every note the person kept, newest first; throws when they could not be read. */
export async function listUserNotes(): Promise<UserNote[]> {
  const res = await callDeckyWithTimeout<[], NotesRpc>("list_user_notes", []);
  if (res?.ok === true && Array.isArray(res.notes)) return res.notes;
  throw failedRead("list_user_notes", res);
}

/** `error` is the plain words; `realError` is what went wrong, when there is something to show. */
export type SaveNoteResult = { ok: true; note: UserNote } | { ok: false; error: string; realError?: string };

/** Turn a note on or off (`{id, on}` edits only what is present). */
export async function saveUserNote(patch: { id: string; on: boolean }): Promise<SaveNoteResult> {
  try {
    const res = await callDeckyWithTimeout<[{ id: string; on: boolean }], SaveNoteRpc>("save_user_note", [patch]);
    if (res?.ok === true && res.note) return { ok: true, note: res.note };
    return {
      ok: false,
      error: typeof res?.error === "string" && res.error ? res.error : SAVE_FAILED,
      ...(res?.real_error ? { realError: res.real_error } : {}),
    };
  } catch (e) {
    return { ok: false, error: SAVE_FAILED, realError: formatDeckyRpcError(e) };
  }
}

/** The knowledge library's game notes that hold `word`; an uninstalled library is a plain empty answer, a failed search throws. */
export async function searchRagCorpusNotes(word: string, gameTitle: string): Promise<GameNotesResult> {
  const res = await callDeckyWithTimeout<[string, string], GameNotesRpc>("search_rag_corpus_notes", [word, gameTitle]);
  if (res?.ok !== true) throw failedRead("search_rag_corpus_notes", res);
  return {
    installed: res.installed === true,
    notes: Array.isArray(res.notes) ? res.notes : [],
    reason: typeof res.reason === "string" ? res.reason : "",
  };
}
