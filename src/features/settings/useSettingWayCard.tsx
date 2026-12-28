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

import { ignoreFastA } from "../../shared/dpad/ignoreFastA";
import { takeNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { uiGamepadFocusElement } from "../../shared/dpad/uiDocument";
import { setupButtonNameNow } from "../ai-connection/deckAiState";
import type { ChatEndCard } from "../answer/transcript/ChatEndSlot";
import { giveBackLogQuestion, useHeldSettingWords, type HeldQuestion } from "../ask/flow/heldLogQuestion";
import { useHeldCard } from "../permissions/useHeldCard";
import { ringOnto, showPlace, startSettingJump } from "../search-tab/bonsaiSettingJump";
import { BONSAI_SETTINGS_INDEX, bonsaiSectionTitle } from "../search-tab/bonsaiSettingsIndex";
import { askSetting } from "./askSettingsList";
import { setSettingLine } from "./askSettingLineStore";
import { SettingWayCard } from "./SettingWayCard";

/* The names on the screen that stand for more than one thing. */
const SEVERAL = /^(?:Suggestion chips|Spoilers|Characters|Permissions|Screenshots and game logs|Internet downloads|AI models)$/;

const rowOf = (setting: string) => BONSAI_SETTINGS_INDEX.find((entry) => entry.row === askSetting(setting).row) ?? null;

/** Where a setting is, in one sentence. A section that is all about it is named alone. Null: it has no row on a tab. */
export function settingWayWords(setting: string): string | null {
  /* One button of the AI tab changes its name with what the last check found. */
  const name = (setting === "installAi" && setupButtonNameNow()) || askSetting(setting).name;
  const entry = rowOf(setting);
  if (!entry) return null;
  const section = bonsaiSectionTitle(entry);
  const what = entry.label === section ? section : name;
  const tab = entry.tab === "settings" ? "Settings tab" : "AI tab";
  return `${what} ${SEVERAL.test(what) ? "are" : "is"} on the ${tab}${what === section ? "" : `, under ${section}`}.`;
}

/* B on the setting's row: the Ask tab again, with the highlight on the question box. */
function backToTheQuestionBox(): boolean {
  showPlace({ tab: "main", section: null }, "settings");
  ringOnto({ tab: "main", section: null, takeRow: () => takeNavFocus("unified-input") });
  return true;
}

/* The second A of a quick hand must not press the switch that the first one led to. */
function letAFastAPassBy(): void {
  const card = uiGamepadFocusElement();
  ignoreFastA(() => {
    const now = uiGamepadFocusElement();
    return now === card ? null : now;
  });
}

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
  const place = drawn && way ? rowOf(way.setting) : null;
  if (!place || !way) return null;

  const go = () => {
    const words = take();
    if (!words) return;
    letAFastAPassBy();
    if (!startSettingJump(place, { from: "main", goBack: backToTheQuestionBox })) giveBackLogQuestion(words, true);
  };
  const leave = () => {
    const words = take();
    if (words) setSettingLine({ kind: "left", question: words.question });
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
          title={way.showsMore ? "You show spoilers yourself, on the Settings tab." : settingWayWords(way.setting)!}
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
