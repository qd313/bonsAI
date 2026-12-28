/**
 * Title: "Change Text size to Large?", under the newest answer
 *
 * Purpose: Draws the offer that useSettingsOffer.ts gives, with "Change it" and "No", or the way to a setting with "Take
 * me there" and "No". After "Change it" the same line says what the setting is now, with "Undo".
 *
 * Used for: MainTab.tsx, which hands the row to the place under an answer (UnderAnswerSlot.tsx).
 *
 * Solves: The AI may read a wish into a sentence, but it may not change anything. A person does, with one press.
 *
 * Does not: Decide what is offered (settingsWishOffer.ts), or save anything but through `changeSettingByAsking()`, which
 * has the last word: when it refuses, the line goes and nothing changes.
 *
 * How it works:
 * 1. The offer comes seconds after the answer. It waits until nobody presses, scrolls or types (arrivesInPeace.ts), and
 *    its buttons do nothing for half a second: a finger may have been on its way to what stood there.
 * 2. It is only ever under the newest finished answer, and gives way for good to everything else that asks something:
 *    "Still stuck" and its steps, and every card or line at the end of the chat. Those are about what the person has just
 *    done. This is a guess at an older sentence.
 * 3. Pressed, the line stays half a second, deaf, and hands the highlight to the question box before it goes, as the cards
 *    do. When it goes under the highlight for another reason, the highlight goes to the question box too.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { useArrivesInPeace, QUIET_MS } from "../../shared/dpad/arrivesInPeace";
import { takeNavFocus } from "../../shared/dpad/navFocusRegistry";
import { useHandRingOnGone } from "../../shared/dpad/useHandRingOnGone";
import type { UnderAnswerRow } from "../answer/transcript/UnderAnswerSlot";
import { takeQuestionBoxAfterPress } from "../ask/bar/questionBoxFastPress";
import { handOnFromCard } from "../permissions/pressedCard";
import { settingAndValue } from "./AskSettingLine";
import { changeSettingByAsking, useSettingsForAsking } from "./askSettingsChange";
import { showsMoreSpoilers } from "./askSettingsList";
import type { AskSettingsResult } from "./askSettingsMatch";
import { setSettingLine } from "./askSettingLineStore";
import { goToSetting } from "./goToSetting";
import { settingWayWords } from "./settingWayWords";
import { useSettingsOffer } from "./useSettingsOffer";
import { useStandingLine } from "./useStandingLine";

const wordsOf = (offer: AskSettingsResult) =>
  offer.kind === "go" ? settingWayWords(offer.setting) : <>Change {settingAndValue(offer.setting, "to", offer.to)}?</>;

export type SettingOfferPlace = {
  chat: string | null;
  /** The newest finished answer's turn, or null while there is none to stand under. */
  newestTurn: string | null;
  /** Something else asks the person something. */
  givesWay: boolean;
};

/*
 * In: where it may stand.
 * Out: the row for a turn, or null: for any other turn than the newest one, always.
 */
export function useSettingOfferRow({ chat, newestTurn, givesWay }: SettingOfferPlace): (turnKey: string) => UnderAnswerRow | null {
  const now = useSettingsForAsking();
  const { offer: made, no, accepted } = useSettingsOffer({ now, chatId: chat });
  useEffect(() => {
    if (givesWay && made) accepted();
  });
  /* Whatever was sent: one that shows more is not even drawn. */
  const allowed = made && !(made.kind === "change" && showsMoreSpoilers(made.setting, made.from, made.to)) ? made : null;
  const key = allowed && newestTurn && !givesWay ? JSON.stringify([chat, newestTurn, allowed]) : null;
  const came = useArrivesInPeace(key) !== null;
  const cameAt = useRef(Number.POSITIVE_INFINITY);
  useLayoutEffect(() => {
    cameAt.current = came ? performance.now() : Number.POSITIVE_INFINITY;
  }, [came]);

  const standing = useStandingLine(chat, "answer");
  /* The offer that was pressed, still drawn while the highlight leaves it. */
  const pressed = useRef<{ chat: string | null; offer: AskSettingsResult } | null>(null);
  const [, redraw] = useState(0);
  const rowRef = useHandRingOnGone(() => void takeNavFocus("unified-input"));

  const offer = pressed.current?.chat === chat ? pressed.current.offer : came ? allowed : null;
  if (standing) {
    const { line, words, buttons, fresh } = standing;
    const row: UnderAnswerRow = { line: { words, coming: line, comesUp: fresh ? "always" : "never", rowRef }, buttons };
    return (turnKey) => (turnKey === newestTurn ? row : null);
  }
  if (!offer) return () => null;

  /* The one press that counts: not while the line is new, and not a second one. */
  const press = (act: () => void) => () => {
    if (pressed.current || performance.now() - cameAt.current < QUIET_MS) return;
    act();
  };
  const leave = async () => {
    pressed.current = { chat, offer };
    redraw((n) => n + 1);
    await handOnFromCard(performance.now(), takeQuestionBoxAfterPress);
    pressed.current = null;
    redraw((n) => n + 1);
  };
  const changeIt = () => {
    const change = offer.kind === "change" ? changeSettingByAsking(offer.setting, offer.to) : null;
    if (change) {
      const { setting, from, to, undo } = change;
      setSettingLine({ kind: "done", place: "answer", question: "", setting, value: to, from, undo, chat, undoFrom: performance.now() + QUIET_MS });
    } else {
      void leave();
    }
    accepted();
  };
  const refuse = () => {
    void leave();
    no();
  };
  const go = () => {
    if (goToSetting(offer.setting)) accepted();
  };
  const first = offer.kind === "go" ? { label: "Take me there", onPress: press(go) } : { label: "Change it", onPress: press(changeIt) };
  const row: UnderAnswerRow = {
    line: { words: wordsOf(offer), coming: null, comesUp: "never", rowRef },
    buttons: [first, { label: "No", onPress: press(refuse) }],
  };
  return (turnKey) => (turnKey === newestTurn ? row : null);
}
