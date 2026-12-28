/**
 * Title: The question box on screen, and typed words kept aside while a button fills it
 *
 * Purpose: Some buttons write their own words into the question box: a suggestion chip, "Too long" and its like, "My
 * resolution is". What the person had typed there, and the picture beside it, is kept here meanwhile. It comes back as
 * soon as the box is empty: the button's words were sent, or the person took them out. A crash question that comes
 * back from its card unsent uses the same place when the box already holds something, so neither is lost.
 *
 * Used for: every button that fills the box calls `fillQuestionBox`. heldLogQuestion.ts puts the waiting crash question
 * back through the same box, and its hook in the plugin's root runs `useKeptWordsComeBack`.
 *
 * Solves: A press on such a button wrote over a half-written question, and it was gone. Of two crash questions one
 * after the other, B on the second one's card dropped it, because the first already stood in the box.
 *
 * Does not: Save anything to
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
/** The last one comes back first. */
let kept: { words: string; picture: AskAttachment | null }[] = [];
/** What a button wrote last: unchanged, it is not the person's own. */
let filledWith = "";
/** The unsent question that was put back last: unchanged, nobody is typing there, and another may take its place. */
let putBack = "";
/** A question that was accepted while no box was on screen: the next box may still hold a saved copy of it. */
let sentMeanwhile = "";

export function questionBoxOnScreen(): QuestionBox | null {
  return box?.current ?? null;
}

/** Out: takes this box off the screen again, unless a newer one is there. */
export function showQuestionBox(mine: { current: QuestionBox }): () => void {
  box = mine;
  if (sentMeanwhile) takeSentQuestionOut(sentMeanwhile);
  sentMeanwhile = "";
  return () => {
    if (box === mine) box = null;
  };
}

/** The screen that sent this question is gone. It leaves whatever box shows it, now or when the panel opens again. */
export function takeSentQuestionOut(question: string): void {
  const now = questionBoxOnScreen();
  if (!now) {
    sentMeanwhile = question;
    return;
  }
  if (now.words.trim() === question) now.setPicture(null);
  now.setWords((there) => (there.trim() === question ? "" : there));
}

/** Keeps what the person typed, and its picture, before `next` is written over it. */
function keepTypedWords(next: string): void {
  const now = questionBoxOnScreen();
  const inBox = now?.words.trim() ?? "";
  if (!now || !inBox || inBox === filledWith || inBox === next.trim()) return;
  /* Kept words that have just come back are still kept. */
  if (kept[kept.length - 1]?.words.trim() === inBox) return;
  kept.push({ words: now.words, picture: now.picture });
  if (now.picture) now.setPicture(null);
}

/** Whether these are the words a button wrote into the box, unchanged. */
export function isAButtonsWords(words: string): boolean {
  return Boolean(filledWith) && words.trim() === filledWith;
}

/** The caller has put this unsent question into the box itself. */
export function noteQuestionPutBack(question: string): void {
  putBack = question.trim();
}

/** Kept for later: the box shows it once it is empty and nothing kept after it is left. */
export function keepQuestion(words: string, picture: AskAttachment | null): void {
  kept.push({ words, picture });
}

let buttonFills: ((words: string) => void) | null = null;
/** The microphone writes into the box too, and must know when a button does. Out: stops telling. */
export function whenAButtonFillsTheBox(tell: (words: string) => void): () => void {
  buttonFills = tell;
  return () => {
    if (buttonFills === tell) buttonFills = null;
  };
}

/** Words heard were kept aside before the recording was read to its end: `now` is the whole text. */
export function replaceKeptWords(was: string, now: string): void {
  const same = (words: string) => words.replace(/\s+/g, " ").trim();
  const heard = same(was) ? kept.find((k) => same(k.words) === same(was)) : undefined;
  if (heard) heard.words = now;
}

/** Whether these words are what a button wrote into the box, as it is or with more after it. */
export function wereAButtonsWords(words: string): boolean {
  return filledWith !== "" && words.trim().startsWith(filledWith);
}

/** A button writes `words` into the box. Typed words there are kept aside first, with their picture. */
export function fillQuestionBox(setWords: (words: string) => void, words: string): void {
  keepTypedWords(words);
  filledWith = words.trim();
  buttonFills?.(words);
  setWords(words);
}

/**
 * A question that was not sent goes back into the box. Words the person has typed there since are not written over: the
 * question then comes back after them. With `first` it goes before them, and they are the ones kept.
 * Out: false with no box on screen.
 */
export function putQuestionBack(question: string, picture: AskAttachment | null, first = false): boolean {
  const now = questionBoxOnScreen();
  if (!now) return false;
  const inBox = now.words.trim();
  if (inBox && inBox !== putBack && inBox !== question.trim() && !first) {
    keepQuestion(question, picture);
    return true;
  }
  keepTypedWords(question);
  putBack = question.trim();
  /* The box may have been typed in since it was last drawn, or take its saved words in this same step. So the question
     is also kept until the box is seen to hold it (`useKeptWordsComeBack`), which brings its picture. */
  if (inBox !== putBack) keepQuestion(question, picture);
  else if (picture) now.setPicture(picture);
  now.setWords((there) => (there === now.words || !there.trim() ? question : there));
  return true;
}

/** The person cleared everything: kept words go too. */
export function dropKeptWords(): void {
  kept = [];
  filledWith = "";
  putBack = "";
  sentMeanwhile = "";
}

/**
 * In: the box, and whether kept words may come back now (the panel shows, and nothing else waits for the box).
 * They are let go only once the box is seen to hold them: something else may be put into the empty box first, and
 * they then wait on.
 */
export function useKeptWordsComeBack({ words, setWords, setPicture }: QuestionBox, mayComeBack: boolean): void {
  useEffect(() => {
    if (!words.trim()) filledWith = "";
    const next = kept[kept.length - 1];
    if (!next) return;
    const { words: typed, picture } = next;
    if (words === typed) {
      kept.pop();
      /* A picture attached since the press is newer, and stays. */
      if (picture) setPicture((there) => there ?? picture);
    } else if (mayComeBack && !words.trim()) {
      setWords((now) => (now.trim() ? now : typed));
    }
  }, [words, mayComeBack, setWords, setPicture]);
}
