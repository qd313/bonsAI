/**
 * Title: Asking the back end to keep, change or remove a note
 *
 * Purpose: The calls the note card and the notes sheet make: save a new note
 * from an offer, switch a note on or off, and remove one. The list call is the Search tab's own
 * (`listUserNotes` in search-tab/searchApi.ts), reused here so there is one place that knows its shape.
 * Every call goes through the same deadline wrapper as the rest, and a refusal comes back with the back
 * end's own plain words (for example "That's one note too many. Remove one first.") so the card can show
 * them as they are. A call that failed, not one refused, also raises a pop-up with the real error under
 * those words.
 *
 * Used for: NoteOfferCard.tsx (Keep), UserNotesSheet.tsx (the switch and Remove).
 *
 * Solves: Keeps the three call names and the answer shapes in one file on the notes screens' side.
 *
 * Does not: Hold any state (userNotesStore.ts does) or draw anything on the card or the sheet.
 */
import { callDeckyWithTimeout } from "../../shared/deckyCall";
import { toastFailure } from "../../shared/failureToast";
import type { NoteOffer } from "../../types/backgroundAsk";
import { listUserNotes as readUserNotes } from "../search-tab/searchApi";
import type { UserNote } from "../search-tab/searchTypes";

/** The kept notes for the notes sheet, which reads a failed call as no notes. */
export const listUserNotes = (): Promise<UserNote[]> => readUserNotes().catch(() => []);

type SaveRpc = { ok?: boolean; note?: UserNote; error?: string; real_error?: string };
type DeleteRpc = { ok?: boolean; error?: string; real_error?: string };

/** What the person is told when a call fails and the back end gave no words of its own. */
const SAVE_FAILED = "That note could not be saved.";
const REMOVE_FAILED = "That note could not be removed.";

export type NoteCallResult = { ok: true; note?: UserNote } | { ok: false; error: string };

/* The back end said no. With a real error behind it, a pop-up says that too. */
function refused(res: { error?: string; real_error?: string } | null | undefined, fallback: string): NoteCallResult {
  const error = typeof res?.error === "string" && res.error ? res.error : fallback;
  if (res?.real_error) toastFailure(error, res.real_error, 3000);
  return { ok: false, error };
}

/* The call itself failed: the plain words, and in a pop-up what it said. */
function threw(failure: unknown, plain: string): NoteCallResult {
  toastFailure(plain, failure, 3000);
  return { ok: false, error: plain };
}

/** Keep an offer as a new note: its words (possibly edited), for this game or, with `game` null, every game. */
export async function keepNote(args: { text: string; game: NoteOffer | null; sourceTurnId: string }): Promise<NoteCallResult> {
  const payload = {
    id: "",
    text: args.text,
    app_id: args.game?.app_id ?? "",
    game_title: args.game?.game_title ?? "",
    on: true,
    source_turn_id: args.sourceTurnId,
  };
  try {
    const res = await callDeckyWithTimeout<[typeof payload], SaveRpc>("save_user_note", [payload]);
    return res?.ok === true && res.note ? { ok: true, note: res.note } : refused(res, SAVE_FAILED);
  } catch (e) {
    return threw(e, SAVE_FAILED);
  }
}

/** Turn one note on or off. */
export async function switchNote(id: string, on: boolean): Promise<NoteCallResult> {
  try {
    const res = await callDeckyWithTimeout<[{ id: string; on: boolean }], SaveRpc>("save_user_note", [{ id, on }]);
    return res?.ok === true && res.note ? { ok: true, note: res.note } : refused(res, SAVE_FAILED);
  } catch (e) {
    return threw(e, SAVE_FAILED);
  }
}

/** Remove one note for good. */
export async function removeNote(id: string): Promise<NoteCallResult> {
  try {
    const res = await callDeckyWithTimeout<[string], DeleteRpc>("delete_user_note", [id]);
    return res?.ok === true ? { ok: true } : refused(res, REMOVE_FAILED);
  } catch (e) {
    return threw(e, REMOVE_FAILED);
  }
}
