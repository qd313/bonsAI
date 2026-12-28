/**
 * Title: What the Search tab has to search
 *
 * Purpose: Loads the lists the tab searches and keeps them fresh: every question from the saved chats
 * and every note the person kept, read when the tab opens and again each time an answer
 * finishes (a new question has been saved, and a chat may have made a note). It also owns the switch on a
 * note: pressing A flips it at once and asks the back end to save it; a refusal flips it back and tells the
 * person why in the back end's own words. A read that fails is kept as its real error, so the tab can say what
 * was not read and offer to try again.
 *
 * Used for: SearchTab.tsx.
 *
 * Solves: Keeps the loading, the refresh rule and the optimistic switch out of the drawing code.
 *
 * Does not: Search anything (searchModel.ts) or draw (the tab's components).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { toaster } from "@decky/api";

import { formatDeckyRpcError } from "../../shared/deckyCall";
import { toastFailure } from "../../shared/failureToast";
import { listChatSlotQuestions, listUserNotes, saveUserNote } from "./searchApi";
import { flattenQuestions } from "./searchModel";
import type { SearchQuestion, UserNote } from "./searchTypes";

export type SearchIndex = {
  questions: SearchQuestion[];
  notes: UserNote[];
  /** False until a read of the chats has come back, well or not; false again while a failed one is read again. */
  chatsLoaded: boolean;
  notesLoaded: boolean;
  /** The real error of a read that failed, "" when it did not. */
  chatsError: string;
  notesError: string;
  /** Reads again whichever of the two failed; does nothing when neither did. */
  retry: () => void;
  /** Flip a note's switch, saving it; the switch shows the new state at once and goes back if the save is refused. */
  toggleNote: (id: string) => void;
};

/** One list: what was read, whether that read has come back, and what it said if it failed. */
type Read<T> = { items: T[]; loaded: boolean; error: string };
const unread = { items: [], loaded: false, error: "" };

/* The read as it stands once it has answered. `keep`: a failure leaves a list that was read well in place. */
function answered<T, U>(before: Read<U>, result: PromiseSettledResult<T>, toItems: (value: T) => U[], keep: boolean, what: string): Read<U> {
  if (result.status === "fulfilled") return { items: toItems(result.value), loaded: true, error: "" };
  const error = formatDeckyRpcError(result.reason);
  console.error(`[bonsAI] Search tab: ${what} could not be read`, error);
  return keep && before.loaded && !before.error ? before : { items: [], loaded: true, error };
}

/* A failed read that is asked again is loading, with its old error gone. */
function again<T>(read: Read<T>): Read<T> {
  return read.error ? unread : read;
}

/**
 * In: whether the tab is the one showing (loads on becoming so), and whether an answer is being written
 * (loads again when that ends).
 * Out: the flattened questions, the notes, each read's error, a way to read again and the note switch.
 * Can go wrong: a failed read empties its list and keeps the error. The read after an answer is the exception:
 * the person is in the middle of the tab, so a list that was read well stays and the failure only goes to the log.
 */
export function useSearchIndex({ active, isAsking }: { active: boolean; isAsking: boolean }): SearchIndex {
  const [chats, setChats] = useState<Read<SearchQuestion>>(unread);
  const [kept, setKept] = useState<Read<UserNote>>(unread);
  const notes = kept.items;
  const setNotes = useCallback((change: (all: UserNote[]) => UserNote[]) => setKept((read) => ({ ...read, items: change(read.items) })), []);
  const alive = useRef(true);
  const notesRef = useRef<UserNote[]>([]);
  notesRef.current = notes;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  /* The newest read's number: an older read that answers after it is thrown away. */
  const newest = useRef(0);
  const load = useCallback(async (keep: boolean) => {
    const mine = ++newest.current;
    if (!keep) {
      setChats(again);
      setKept(again);
    }
    const [asked, saved] = await Promise.allSettled([listChatSlotQuestions(), listUserNotes()]);
    if (!alive.current || mine !== newest.current) return;
    setChats((before) => answered(before, asked, flattenQuestions, keep, "the chats"));
    setKept((before) => answered(before, saved, (list: UserNote[]) => list, keep, "the notes"));
  }, []);

  const wasAsking = useRef(isAsking);
  useEffect(() => {
    const finished = wasAsking.current && !isAsking;
    wasAsking.current = isAsking;
    if (active && finished) void load(true);
  }, [active, isAsking, load]);

  useEffect(() => {
    if (active) void load(false);
  }, [active, load]);

  const failed = chats.error !== "" || kept.error !== "";
  const retry = useCallback(() => {
    if (failed) void load(false);
  }, [failed, load]);

  const toggleNote = useCallback((id: string) => {
    const current = notesRef.current.find((n) => n.id === id);
    if (!current) return;
    const next = !current.on;
    const set = (on: boolean) => setNotes((all) => all.map((n) => (n.id === id ? { ...n, on } : n)));
    set(next);
    void saveUserNote({ id, on: next }).then((res) => {
      if (!alive.current) return;
      if (res.ok) {
        setNotes((all) => all.map((n) => (n.id === id ? res.note : n)));
        return;
      }
      set(!next);
      if (res.realError) toastFailure(res.error, res.realError, 3000);
      else toaster.toast({ title: "Notes", body: res.error, duration: 3000 });
    });
  }, [setNotes]);

  return {
    questions: chats.items,
    notes,
    chatsLoaded: chats.loaded,
    notesLoaded: kept.loaded,
    chatsError: chats.error,
    notesError: kept.error,
    retry,
    toggleNote,
  };
}
