/**
 * Title: The line about a setting that stands now, with its "Undo"
 *
 * Purpose: Whether the line stands on this screen, its words, and what "Undo" does.
 *
 * Used for: useSettingLineCard.tsx, at the end of the chat.
 *
 * Solves: A line must not go on saying what is no longer true.
 *
 * Does not: Draw the line's frame (AskSettingLine.tsx), or decide what a sentence means (askSettingsAnswer.ts).
 *
 * How it works: The line stands only in the chat it belongs to, and only while the setting still is what the line says:
 * changed on its tab since, the line is gone. After "Undo" the setting changes at once. The button stays, deaf, until
 * the highlight has left it for the question box, which lets the second A of a quick hand pass by. A line brought by
 * a press on a card has its "Undo" under the highlight from the start, so there it is deaf at first (`undoFrom`).
 */
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { takeQuestionBoxAfterPress } from "../ask/bar/questionBoxFastPress";
import { handOnFromCard } from "../permissions/pressedCard";
import { settingAndValue } from "./AskSettingLine";
import { askSettingValueNow, useSettingsForAsking } from "./askSettingsChange";
import { askSetting } from "./askSettingsList";
import { setSettingLine, useSettingLine, type SettingLine } from "./askSettingLineStore";

const UNTIL_NEXT = " It counts from your next question.";

function wordsOf(line: SettingLine): ReactNode {
  if (line.kind === "left") return <>Nothing was changed.</>;
  if (line.kind === "already") return <>{settingAndValue(line.setting, "is already", line.value)}.</>;
  if (line.kind === "undone") return <>{settingAndValue(line.setting, "is", line.value)} again.</>;
  const entry = askSetting(line.setting);
  return (
    <>
      {settingAndValue(line.setting, "is now", line.value)}.{entry.may === "change" && entry.fromNextQuestion ? UNTIL_NEXT : ""}
    </>
  );
}

/* The line that has come up above the bottom bar: drawn again after another tab, it does not move the page. */
let cameUp: SettingLine | null = null;

export type StandingLine = {
  line: SettingLine;
  words: ReactNode;
  /** "Undo", or none. */
  buttons: { label: string; onPress: () => void }[];
  /** It has just come, by a press. */
  fresh: boolean;
};

/* In: the chat on screen, null for one that is not saved yet. */
export function useStandingLine(chat: string | null): StandingLine | null {
  const line = useSettingLine();
  const now = useSettingsForAsking();
  /* A ref, not state: the button must still be drawn in the very redraw that "Undo" causes. */
  const leaving = useRef(false);
  const [, redraw] = useState(0);
  const stillTrue = line !== null && (line.kind === "left" || askSettingValueNow(line.setting, now) === line.value);
  const stands = stillTrue && (line.chat === undefined || line.chat === chat);
  useLayoutEffect(() => {
    if (!line || !stands) return;
    line.chat = chat;
    cameUp = line;
  }, [line, stands, chat]);
  if (!line || !stands) return null;

  const undo = async () => {
    if (leaving.current || line.kind !== "done" || performance.now() < (line.undoFrom ?? 0) || !line.undo()) return;
    leaving.current = true;
    setSettingLine({ kind: "undone", question: line.question, setting: line.setting, value: line.from, chat });
    /* Pressed "0": it need not stay half a second, because the question box itself lets a second A pass by. */
    await handOnFromCard(0, takeQuestionBoxAfterPress);
    leaving.current = false;
    redraw((n) => n + 1);
  };
  return {
    line,
    words: wordsOf(line),
    buttons: line.kind === "done" || leaving.current ? [{ label: "Undo", onPress: () => void undo() }] : [],
    fresh: cameUp !== line,
  };
}
