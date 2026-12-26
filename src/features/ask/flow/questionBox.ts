/**
 * Title: The question box on screen, and typed words kept aside while a button fills it
 *
 * Purpose: Some buttons write their own words into the question box: a suggestion chip, "Too long" and its like, "My
 * resolution is". What the person had typed there, and the picture beside it, is kept here meanwhile. It comes back as
 * soon as the box is empty: the button's words were sent, or the person took them out.
 *
 * Used for: every button that fills the box calls `fillQuestionBox`. heldLogQuestion.ts puts the waiting crash question
 * back through the same box, and its hook in the plugin's root runs `useKeptWordsComeBack`.
 *
 * Solves: A press on such a button wrote over a half-written question, and it was gone.
 *
 * Does not: Keep more than one text: with words kept already, a second button's press adds nothing. Save anything to
 * disk. The words are kept outside the screen, so they outlast a closed panel, but not a restart of the plugin.
 */
import { useEffect, type Dispatch, type SetStateAction } from "react";

import type { AskAttachment } from "../../../types/bonsaiUi";

export type QuestionBox = {
  words: string;
  setWords: Dispatch<SetStateAction<string>>;
  picture: AskAttachment | null;
  setPicture: Dispatch<SetStateAction<AskAttachment | null>>;
};

/** The box on screen, as last drawn; null while the panel is closed. */
let box: { current: QuestionBox } | null = null;
let kept: { words: string; picture: AskAttachment | null } | null = null;
/** What a button wrote last: unchanged, it is not the person's own. */
let filledWith = "";

export function questionBoxOnScreen(): QuestionBox | null {
  return box?.current ?? null;
}

/** Out: takes this box off the screen again, unless a newer one is there. */
export function showQuestionBox(mine: { current: QuestionBox }): () => void {
  box = mine;
  return () => {
    if (box === mine) box = null;
  };
}

/** Keeps what the person typed, and its picture, before `next` is written over it. */
function keepTypedWords(next: string): void {
  const now = questionBoxOnScreen();
  const inBox = now?.words.trim() ?? "";
  if (!now || !inBox || kept || inBox === filledWith || inBox === next.trim()) return;
  kept = { words: now.words, picture: now.picture };
  if (now.picture) now.setPicture(null);
}

/** A button writes `words` into the box. Typed words there are kept aside first, with their picture. */
export function fillQuestionBox(setWords: (words: string) => void, words: string): void {
  keepTypedWords(words);
  filledWith = words.trim();
  setWords(words);
}

/**
 * A question that could not be sent goes back into the box, before typed words that came back meanwhile: they are kept
 * again. Out: false with no box on screen, or when both the box and the kept place hold words of the person's.
 */
export function putUnsentQuestionBack(question: string, picture: AskAttachment | null): boolean {
  const now = questionBoxOnScreen();
  if (!now || (now.words.trim() && kept)) return false;
  keepTypedWords(question);
  now.setWords(question);
  now.setPicture((there) => picture ?? there);
  return true;
}

/** The person cleared everything: kept words go too. */
export function dropKeptWords(): void {
  kept = null;
  filledWith = "";
}

/**
 * In: the box, and whether kept words may come back now (the panel shows, and nothing else waits for the box).
 * They are let go only once the box is seen to hold them: something else may be put into the empty box first, and
 * they then wait on.
 */
export function useKeptWordsComeBack({ words, setWords, setPicture }: QuestionBox, mayComeBack: boolean): void {
  useEffect(() => {
    if (!words.trim()) filledWith = "";
    if (!mayComeBack || !kept) return;
    const { words: typed, picture } = kept;
    if (words === typed) {
      kept = null;
      /* A picture attached since the press is newer, and stays. */
      if (picture) setPicture((there) => there ?? picture);
    } else if (!words.trim()) {
      setWords((now) => (now.trim() ? now : typed));
    }
  }, [words, mayComeBack, setWords, setPicture]);
}
