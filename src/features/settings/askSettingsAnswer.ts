/**
 * Title: Words about bonsAI's own settings, answered on the screen
 *
 * Purpose: Decides what becomes of the words in the question box before they are a question. A whole short order
 * ("make the text bigger") is done at once, and a line says so. Anything else is a question for the AI, as always.
 *
 * Used for: useBonsaiAskOrchestration.ts, before it asks for an address or a chat, and MainTab.tsx, which must know
 * before it makes a new chat for the question.
 *
 * Solves: The AI knows nothing of bonsAI's settings and wrote directions for something else. All of this works while the
 * AI is off, and none of it goes to the AI or into the chat.
 *
 * Does not: Read the sentence itself (askSettingsMatch.ts), save (askSettingsChange.ts), or draw anything
 * (useSettingLineCard.tsx).
 */
import { isAButtonsWords } from "../ask/flow/questionBox";
import { askSettingValueNow, changeSettingByAsking, settingsForAsking } from "./askSettingsChange";
import { setSettingLine } from "./askSettingLineStore";
import { matchSettingsAsk } from "./askSettingsMatch";

/*
 * In: the words in the box, and whether a picture is with them or an answer is being written.
 * Out: null for a question; else what to do in its place. Nothing has happened until that is called.
 */
export function settingsAsk(question: string, moment: { pictureAttached: boolean; answerBeingWritten: boolean }): (() => void) | null {
  const now = settingsForAsking();
  const asked = now && matchSettingsAsk(question, { ...moment, typedInBox: !isAButtonsWords(question), now });
  if (!asked) return null;
  const { setting } = asked;
  if (asked.kind === "change") {
    return () => {
      const change = changeSettingByAsking(setting, asked.to);
      if (change) setSettingLine({ kind: "done", question, setting, value: change.to, from: change.from, undo: change.undo });
    };
  }
  const value = askSettingValueNow(setting, now);
  if (asked.why !== "already" || value === undefined) return null;
  return () => setSettingLine({ kind: "already", question, setting, value });
}
