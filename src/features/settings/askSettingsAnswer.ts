/**
 * Title: Words about bonsAI's own settings, answered on the screen
 *
 * Purpose: Decides what becomes of the words in the question box before they are a question. A whole short order
 * ("make the text bigger") is done at once, and a line says so. "Where is ..." and what is never changed by asking wait
 * on a card that shows the way. Anything else is a question for the AI, as always.
 *
 * Used for: useBonsaiAskOrchestration.ts, before it asks for an address or a chat, MainTab.tsx, which must know
 * before it makes a new chat for the question, and useSettingWayCard.tsx, which does the same after "Change it".
 *
 * Solves: The AI knows nothing of bonsAI's settings and wrote directions for something else. All of this works while the
 * AI is off, and none of it goes to the AI or into the chat.
 *
 * Does not: Read the sentence itself (askSettingsMatch.ts), save (askSettingsChange.ts), or draw anything
 * (useSettingLineCard.tsx, useSettingWayCard.tsx).
 */
import { holdLogQuestion } from "../ask/flow/heldLogQuestion";
import { isAButtonsWords } from "../ask/flow/questionBox";
import { askSettingValueNow, changeSettingByAsking, settingsForAsking } from "./askSettingsChange";
import { setSettingLine } from "./askSettingLineStore";
import { askSetting } from "./askSettingsList";
import { matchSettingsAsk, type AskSettingsNow, type AskSettingsResult } from "./askSettingsMatch";

/*
 * In: the words in the box, and whether a picture is with them or an answer is being written.
 * Out: null for a question; else what to do in its place. Nothing has happened until that is called.
 */
export function settingsAsk(question: string, moment: { pictureAttached: boolean; answerBeingWritten: boolean }): (() => void) | null {
  const now = settingsForAsking();
  const asked = now && matchSettingsAsk(question, { ...moment, typedInBox: !isAButtonsWords(question), now });
  return asked ? () => doForWords(question, asked, now) : null;
}

/*
 * In: the words, what they ask for and the settings now, and for a press on a card when its "Undo" may hear presses.
 * Changes it, or says or shows why not.
 */
export function doForWords(question: string, asked: AskSettingsResult, now: AskSettingsNow, undoFrom?: number): void {
  const { setting } = asked;
  const change = asked.kind === "change" ? changeSettingByAsking(setting, asked.to) : null;
  if (change) return setSettingLine({ kind: "done", question, setting, value: change.to, from: change.from, undo: change.undo, undoFrom });
  const why = asked.kind === "go" ? asked.why : null;
  const value = askSettingValueNow(setting, now);
  if (why === "already" && value !== undefined) return setSettingLine({ kind: "already", question, setting, value });
  /* Also a change that the Kids lock forbids: the gray row there says why. Auto or Quick has no row to go to. */
  if (askSetting(setting).row === null) return setSettingLine({ kind: "left", question });
  setSettingLine(null);
  holdLogQuestion({ question, picture: null, wayTo: { setting, showsMore: why === "shows-more" } });
}
