/**
 * Title: Asking the back end for what the Search tab searches
 *
 * Purpose: The calls the Search tab makes: the questions asked in every saved chat, the notes
 * the person kept and the switch on each, and the knowledge library's game notes for a word. They go
 * through the same deadline wrapper as every other call and come back as plain lists, with a failed call
 * reading as "nothing found" rather than an error the tab has to handle; a failed save comes back with the
 * back end's own plain words so the tab can show them.
 *
 * Used for: useSearchIndex.ts, useGameNotes.ts and this file's own test.
 *
 * Solves: Keeps the call names and the answer shapes of the back end's search calls in one file.
 *
 * Does not: Search or sort anything; searchModel.ts does that.
 */
import { callDeckyWithTimeout, formatDeckyRpcError } from "../../shared/deckyCall";
import type { GameNotesResult, SearchChat, UserNote } from "./searchTypes";

type ChatQuestionsRpc = { ok?: boolean; chats?: SearchChat[] };
type NotesRpc = { ok?: boolean; notes?: UserNote[] };
type SaveNoteRpc = { ok?: boolean; note?: UserNote; error?: string; real_error?: string };
type GameNotesRpc = { ok?: boolean; installed?: boolean; notes?: GameNotesResult["notes"]; reason?: string };

/** What the person is told when a save fails and the back end gave no words of its own. */
const SAVE_FAILED = "That note could not be saved.";

/** Every saved chat with the questions the person typed in it; [] when the call fails. */
export async function listChatSlotQuestions(): Promise<SearchChat[]> {
  try {
    const res = await callDeckyWithTimeout<[], ChatQuestionsRpc>("list_chat_slot_questions", []);
    return res?.ok === true && Array.isArray(res.chats) ? res.chats : [];
  } catch {
    return [];
  }
}

/** Every note the person kept, newest first; [] when the call fails. */
export async function listUserNotes(): Promise<UserNote[]> {
  try {
    const res = await callDeckyWithTimeout<[], NotesRpc>("list_user_notes", []);
    return res?.ok === true && Array.isArray(res.notes) ? res.notes : [];
  } catch {
    return [];
  }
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

/** The knowledge library's game notes that hold `word`; an uninstalled library is a plain empty answer. */
export async function searchRagCorpusNotes(word: string, gameTitle: string): Promise<GameNotesResult> {
  try {
    const res = await callDeckyWithTimeout<[string, string], GameNotesRpc>("search_rag_corpus_notes", [word, gameTitle]);
    if (res?.ok !== true) return { installed: false, notes: [], reason: "" };
    return {
      installed: res.installed === true,
      notes: Array.isArray(res.notes) ? res.notes : [],
      reason: typeof res.reason === "string" ? res.reason : "",
    };
  } catch {
    return { installed: false, notes: [], reason: "" };
  }
}
