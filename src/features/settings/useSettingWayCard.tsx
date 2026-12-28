/**
 * Title: Words about a setting that wait on the card that shows the way
 *
 * Purpose: Draws the typed words with the card under them, and does what its presses say. "Take me there" shows the
 * setting's tab with the highlight on its row, and B comes back. "Leave it" changes nothing and says so. "Ask the AI
 * instead" sends the words as an ordinary question. B puts them back into the question box.
 *
 * Used for: MainTab.tsx, which hands it to the end of the chat (ChatEndSlot.tsx).
 *
 * Solves: "Where is the microphone?" was answered with directions through Steam's own settings.
 *
 * Does not: Hold the words or decide what they mean (heldLogQuestion.ts, askSettingsAnswer.ts), or change a setting.
 */
import { useRef } from "react";

import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import type { ChatEndCard } from "../answer/transcript/ChatEndSlot";
import { giveBackLogQuestion, useHeldSettingWords, type HeldQuestion } from "../ask/flow/heldLogQuestion";
import { useHeldCard } from "../permissions/useHeldCard";
import { setSettingLine } from "./askSettingLineStore";
import { goToSetting } from "./goToSetting";
import { SettingWayCard } from "./SettingWayCard";
import { settingWayWords } from "./settingWayWords";

/*
 * In: the Ask function.
 * Out: the waiting words with their card, or null.
 * What can go wrong: no way to the tab. The words then go back into the box.
 */
export function useSettingWayCard(ask: (question: string) => unknown): ChatEndCard | null {
  const held = useHeldSettingWords();
  const { drawn, take, back } = useHeldCard(held);
  const entryNav = useRef<NavRefHolder["current"]>(null);
  const entryNavFromBelow = useRef<NavRefHolder["current"]>(null);
  /* The pressed card stands a moment longer than its words wait. */
  const last = useRef<HeldQuestion | null>(null);
  if (held) last.current = held;
  const way = last.current?.wayTo;
  const whereItIs = drawn && way ? settingWayWords(way.setting) : null;
  if (!whereItIs || !way) return null;

  const go = () => {
    const words = take();
    if (!words) return;
    if (!goToSetting(way.setting)) giveBackLogQuestion(words, true);
  };
  const leave = () => {
    const words = take();
    if (words) setSettingLine({ kind: "left", place: "end", question: words.question });
  };
  /* From the box, as if typed: words the back end turns down, or that need an address first, are then still there. */
  const askAi = () => {
    const words = take();
    if (!words) return;
    giveBackLogQuestion(words, true);
    void ask(words.question);
  };
  return {
    entryNav,
    entryNavFromBelow,
    element: (
      <>
        {held ? <div className="bonsai-held-question">{held.question}</div> : null}
        <SettingWayCard
          title={way.showsMore ? "You show spoilers yourself, on the Settings tab." : whereItIs}
          onGo={go}
          onLeave={way.showsMore ? leave : undefined}
          onAskAi={askAi}
          onBack={back}
          entryNav={entryNav}
          entryNavFromBelow={entryNavFromBelow}
        />
      </>
    ),
  };
}
