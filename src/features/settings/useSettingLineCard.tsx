/**
 * Title: What stands at the end of the chat after words about one of bonsAI's settings
 *
 * Purpose: Draws the typed words and the line under them: "Text size is now Large." with "Undo", and after "Undo" only
 * "Text size is Normal again.". "Nothing was changed." after "Leave it" on the card that shows the way.
 *
 * Used for: MainTab.tsx, which hands it to the end of the chat (ChatEndSlot.tsx).
 *
 * Solves: A change made at once needs a word about it, and a way back that stays until the next question.
 *
 * Does not: Decide what a sentence means (askSettingsAnswer.ts), or put anything into the chat.
 *
 * How it works: The line stands only in the chat it was asked in, and only while the setting still is what the line
 * says: changed on its tab since, the line is gone. After "Undo" the letters change at once. The button stays, deaf,
 * until the highlight has left it for the question box, which lets the second A of a quick hand pass by.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import type { ChatEndCard } from "../answer/transcript/ChatEndSlot";
import { takeQuestionBoxAfterPress } from "../ask/bar/questionBoxFastPress";
import { handOnFromCard } from "../permissions/pressedCard";
import { AskSettingLine, settingAndValue } from "./AskSettingLine";
import { askSetting } from "./askSettingsList";
import { askSettingValueNow, useSettingsForAsking } from "./askSettingsChange";
import { setSettingLine, useSettingLine, type SettingLine } from "./askSettingLineStore";

const UNTIL_NEXT = " It counts from your next question.";

function wordsOf(line: SettingLine) {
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

/*
 * In: the chat on screen, null for one that is not saved yet, and whether "Which step goes wrong?" is open. It comes only
 * after a press, so it takes the place from a line that stood there: hidden behind the line, that press would do nothing.
 * Out: the words with their line, or null.
 */
export function useSettingLineCard(chat: string | null, whichStepOpen = false): ChatEndCard | null {
  const line = useSettingLine();
  const now = useSettingsForAsking();
  const undoNav = useRef<NavRefHolder["current"]>(null);
  /* A ref, not state: the button must still be drawn in the very redraw that "Undo" causes. */
  const leaving = useRef(false);
  const [, redraw] = useState(0);
  const stillTrue = line !== null && (line.kind === "left" || askSettingValueNow(line.setting, now) === line.value);
  const stands = stillTrue && (line.chat === undefined || line.chat === chat);
  useEffect(() => {
    if (whichStepOpen) setSettingLine(null);
  }, [whichStepOpen]);
  useLayoutEffect(() => {
    if (!line || !stands) return;
    line.chat = chat;
    cameUp = line;
  }, [line, stands, chat]);
  if (!line || !stands) return null;

  const undo = async () => {
    if (leaving.current || line.kind !== "done" || !line.undo()) return;
    leaving.current = true;
    setSettingLine({ kind: "undone", question: line.question, setting: line.setting, value: line.from, chat });
    /* Pressed "0": it need not stay half a second, because the question box itself lets a second A pass by. */
    await handOnFromCard(0, takeQuestionBoxAfterPress);
    leaving.current = false;
    redraw((n) => n + 1);
  };
  const canUndo = line.kind === "done" || leaving.current;
  return {
    entryNav: undoNav,
    noStop: !canUndo,
    element: (
      <>
        <div className="bonsai-held-question">{line.question}</div>
        <AskSettingLine
          coming={line}
          fromAPress={cameUp !== line}
          entryNav={undoNav}
          buttons={canUndo ? [{ label: "Undo", onPress: () => void undo() }] : []}
        >
          {wordsOf(line)}
        </AskSettingLine>
      </>
    ),
  };
}
