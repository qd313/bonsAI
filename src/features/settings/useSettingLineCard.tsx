/**
 * Title: What stands at the end of the chat after words about one of bonsAI's settings
 *
 * Purpose: Draws the typed words and the line under them: "Text size is now Large." with "Undo", and after "Undo" only
 * "Text size is Normal again.". "Nothing was changed." after "Leave it" on a card. A line that a card's "Change it"
 * brought takes the highlight onto "Undo", once; if it cannot, the highlight goes to the question box.
 *
 * Used for: MainTab.tsx, which hands it to the end of the chat (ChatEndSlot.tsx).
 *
 * Solves: A change made at once needs a word about it, and a way back that stays until the next question.
 *
 * Does not: Decide what a sentence means (askSettingsAnswer.ts), know how long the line stands or what "Undo" does
 * (useStandingLine.tsx), or put anything into the chat.
 */
import { useEffect, useRef } from "react";

import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import type { ChatEndCard } from "../answer/transcript/ChatEndSlot";
import { landOnChatEndCard } from "../answer/transcript/landOnChatEndCard";
import { takeQuestionBoxAfterPress } from "../ask/bar/questionBoxFastPress";
import { AskSettingLine } from "./AskSettingLine";
import { dropLineAtTheEnd, type SettingLine } from "./askSettingLineStore";
import { useStandingLine } from "./useStandingLine";

/* The line that has had the highlight: coming back from another tab does not pull it there again. */
let tookRing: SettingLine | null = null;

/*
 * In: the chat on screen, null for one that is not saved yet, and whether "Which step goes wrong?" is open. It comes only
 * after a press, so it takes the place from a line that stood there: hidden behind the line, that press would do nothing.
 * Out: the words with their line, or null.
 */
export function useSettingLineCard(chat: string | null, whichStepOpen = false): ChatEndCard | null {
  const standing = useStandingLine(chat);
  const undoNav = useRef<NavRefHolder["current"]>(null);
  useEffect(() => {
    if (whichStepOpen) dropLineAtTheEnd();
  }, [whichStepOpen]);
  const pressed = standing?.line.kind === "done" && standing.line.undoFrom !== undefined ? standing.line : null;
  useEffect(() => {
    if (!pressed || tookRing === pressed) return undefined;
    tookRing = pressed;
    return landOnChatEndCard(undefined, takeQuestionBoxAfterPress);
  }, [pressed]);
  if (!standing) return null;
  const { line, words, buttons, fresh } = standing;
  return {
    entryNav: undoNav,
    noStop: buttons.length === 0,
    element: (
      <>
        <div className="bonsai-held-question">{line.question}</div>
        <AskSettingLine coming={line} comesUp={fresh ? "always" : "watched"} entryNav={undoNav} buttons={buttons}>
          {words}
        </AskSettingLine>
      </>
    ),
  };
}
