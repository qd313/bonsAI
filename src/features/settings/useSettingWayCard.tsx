/**
 * Title: Words about a setting that wait on their card
 *
 * Purpose: Draws the typed words with the card under them, and does what its presses say. Two cards. The way: "Take me
 * there" shows the setting's tab with the highlight on its row, and B comes back. The offer, found by the AI in place
 * of an answer: "Change it" makes the change, and the line that says so takes the card's place at once, with the
 * highlight on its "Undo" (useSettingLineCard.tsx). On both, "Leave it" changes nothing and says so,
 * "Ask the AI instead" sends the words as an ordinary question, and B puts them back into the question box.
 *
 * Used for: MainTab.tsx, which hands it to the end of the chat (ChatEndSlot.tsx).
 *
 * Solves: "Where is the microphone?" was answered with directions through Steam's own settings, and an offer under a
 * finished answer contradicted that answer.
 *
 * Does not: Hold the words or decide what they mean (heldLogQuestion.ts, askSettingsAnswer.ts, settingsWishOffer.ts),
 * or save anything itself: askSettingsAnswer.ts does, through askSettingsChange.ts, which has the last word.
 *
 * How it works:
 * 1. An offer is checked once against where the settings stand now. One that would not be made any more (already so)
 *    draws nothing: the words go to the AI, without another look, when this screen was waiting for the offer. A screen
 *    that has only just started puts them into the box, and sends nothing by itself.
 * 2. Its card stands only in the chat the question was asked in. Picking another chat while it waits, or the new-chat
 *    spot, puts the words back into the box.
 * 3. "Leave it" and "Ask the AI instead" turn the offer down for that chat (settingsWish.ts).
 * 4. Every end of the waiting words ends the offer in the back end too (`offerIsOver`).
 */
import { useEffect, useRef } from "react";

import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import type { ChatEndCard } from "../answer/transcript/ChatEndSlot";
import {
  giveBackLogQuestion,
  offerIsOver,
  putHeldLogQuestionBack,
  takeHeldLogQuestion,
  useHeldSettingWords,
  type HeldQuestion,
} from "../ask/flow/heldLogQuestion";
import { useHeldCard } from "../permissions/useHeldCard";
import { doForWords } from "./askSettingsAnswer";
import { askSettingValueNow, useSettingsForAsking } from "./askSettingsChange";
import { setSettingLine } from "./askSettingLineStore";
import { goToSetting } from "./goToSetting";
import { SettingWayCard } from "./SettingWayCard";
import { changeQuestion, settingWayWords } from "./settingWayWords";
import { forgetNewChatTurnedDown, turnDownOffer } from "./settingsWish";
import { offerFromWish } from "./settingsWishOffer";

/* "Undo" comes where the highlight goes next, so it hears nothing for this long. */
const UNDO_DEAF_MS = 500;

/* The words go to the AI from the box, as if typed: words the back end turns down, or that need an address first, are
   then still there. An offer they had is turned down in their chat, and this question takes none along. */
function askTheAi(words: HeldQuestion, ask: (question: string) => unknown): void {
  if (words.offered?.made) turnDownOffer(words.offered.chatId, words.offered.made);
  offerIsOver(words);
  giveBackLogQuestion({ question: words.question, picture: words.picture }, true);
  void ask(words.question);
}

/*
 * In: the Ask function, the chat on screen (null for a new one), and whether that is the new-chat spot.
 * Out: the waiting words with their card, or null.
 * What can go wrong: no way to the tab. The words then go back into the box.
 */
export function useSettingWayCard(ask: (question: string) => unknown, chat: string | null = null, atNewChatSpot = false): ChatEndCard | null {
  const held = useHeldSettingWords();
  const now = useSettingsForAsking();
  const mine = held?.offered && held.offered.chatId !== chat ? null : held;
  const offered = mine?.offered;
  if (offered && offered.made === undefined && now) offered.made = offerFromWish(offered.wish, now);

  /* Not an offer any more: on to the AI, with no press, so the highlight stays where it is. */
  const askRef = useRef(ask);
  askRef.current = ask;
  useEffect(() => {
    if (!offered || offered.made !== null) return;
    if (!offered.maySendOn) {
      offered.keptForAShow = false;
      return putHeldLogQuestionBack();
    }
    const words = takeHeldLogQuestion();
    if (words) askTheAi(words, askRef.current);
  }, [offered, offered?.made]);

  /* The offer came while the new-chat spot showed, over the chat that asked: nothing would be said there. */
  useEffect(() => {
    if (atNewChatSpot && held?.offered && held.offered.chatId !== null) putHeldLogQuestionBack();
  }, [atNewChatSpot, held]);

  const wasOn = useRef(chat);
  useEffect(() => {
    const left = wasOn.current;
    wasOn.current = chat;
    if (left === chat) return;
    if (left === null) forgetNewChatTurnedDown();
    if (held?.offered && held.offered.chatId === left) putHeldLogQuestionBack();
  }, [chat]);

  const { drawn, take, back } = useHeldCard(offered && !offered.made ? null : mine);
  const entryNav = useRef<NavRefHolder["current"]>(null);
  const entryNavFromBelow = useRef<NavRefHolder["current"]>(null);
  /* The pressed card stands a moment longer than its words wait. */
  const last = useRef<HeldQuestion | null>(null);
  if (mine) last.current = mine;
  const shown = last.current;
  if (!drawn || !shown) return null;
  const made = shown.offered?.made;
  const way = shown.wayTo ?? (made?.kind === "go" ? { setting: made.setting, showsMore: false } : null);
  const change = made?.kind === "change" ? made : null;

  /* A press on the card: the words are this press's alone, and the offer behind them is over. */
  const pressed = (words: HeldQuestion | null) => {
    offerIsOver(words);
    return words;
  };
  const go = () => {
    const words = pressed(take());
    if (words && way && !goToSetting(way.setting)) giveBackLogQuestion(words, true);
  };
  const changeIt = () => {
    if (!change || !now) return;
    /* Already so: nothing to undo, so the card goes as after any press, and the highlight to the question box. */
    if (askSettingValueNow(change.setting, now) === change.to) {
      const words = pressed(take());
      if (words) doForWords(words.question, { kind: "go", setting: change.setting, why: "already" }, now);
      return;
    }
    /* The card goes at once: its line, or the way card when the change is refused, takes the highlight. */
    const words = pressed(takeHeldLogQuestion());
    if (words) doForWords(words.question, change, now, performance.now() + UNDO_DEAF_MS);
  };
  const leave = () => {
    const words = pressed(take());
    if (!words) return;
    if (words.offered?.made) turnDownOffer(words.offered.chatId, words.offered.made);
    setSettingLine({ kind: "left", question: words.question });
  };
  const askAi = () => {
    const words = take();
    if (words) askTheAi(words, ask);
  };
  const title = change
    ? changeQuestion(change.setting, change.to)
    : way && (way.showsMore ? "You show spoilers yourself, on the Settings tab." : settingWayWords(way.setting));
  if (!title) return null;
  return {
    entryNav,
    entryNavFromBelow,
    element: (
      <>
        {mine ? <div className="bonsai-held-question">{mine.question}</div> : null}
        <SettingWayCard
          title={title}
          onGo={change ? changeIt : go}
          goLabel={change ? "Change it" : undefined}
          entryOnGo={Boolean(change)}
          onLeave={change || way?.showsMore ? leave : undefined}
          onAskAi={askAi}
          onBack={back}
          entryNav={entryNav}
          entryNavFromBelow={entryNavFromBelow}
        />
      </>
    ),
  };
}
