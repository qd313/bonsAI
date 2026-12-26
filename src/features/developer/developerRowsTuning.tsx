/**
 * Title: The Developer tab's Answer tuning rows
 *
 * Purpose: The three rows of the first Developer section: the answer style, the length and how much the AI thinks.
 * Each starts on Auto, which leaves the choice to the control beside the microphone; any other value wins over it.
 *
 * Thinking is not checked for spoilers, so without an earlier yes on this Deck, picking a level of it opens the
 * thinking notice first. "Show thinking" saves the level; "Keep it off" leaves the row as it was.
 *
 * Used for: DeveloperTab.tsx.
 *
 * Does not: Put the rows back on Auto when the tab is hidden (useDeveloperTabPayload.tsx does), decide what a value
 * does to an answer (the back end's answer plan does), or wire a D-pad move between rows (SectionRows hands the
 * section's two edges theirs).
 */
import type React from "react";

import {
  TUNE_LENGTH_OPTIONS,
  TUNE_MODE_OPTIONS,
  TUNE_THINKING_OPTIONS,
  type TuneLength,
  type TuneMode,
  type TuneThinking,
} from "../settings/bonsaiSettingsSchema";
import { hasAcceptedThinkingNotice, keepChoiceFromNotice, showThinkingNotice } from "../ai-connection/useThinkingNoticeGate";
import type { DeckyModalSurvivalHooks } from "../plugin-shell/useDisclaimerAndLocalRuntimeGates";
import { registerModalReturnFocusOwner } from "../../shared/dpad/modalReturnFocusRegistry";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { takeStopInTabBody } from "../../shared/dpad/takeStopInTabBody";
import { DeveloperOptionRow } from "./DeveloperOptionRow";
import type { DevRow } from "./developerRows";
import { DEVELOPER_ROW_LABELS, tuneLengthLabel, tuneModeLabel, tuneThinkingLabel } from "./developerTabFolds";

/** The three saved tuning values, their setters and the plugin's two box hooks, handed to the tab as one thing. */
export type AnswerTuning = {
  tuneMode: TuneMode;
  setTuneMode: (v: TuneMode) => void;
  tuneLength: TuneLength;
  setTuneLength: (v: TuneLength) => void;
  tuneThinking: TuneThinking;
  setTuneThinking: (v: TuneThinking) => void;
  /** What a box that rebuilds the screen needs done before it opens and as it closes. */
  boxHooks?: DeckyModalSurvivalHooks;
};

/*
 * The Thinking row's buttons, one Steam node each, in the options' order. When the notice closes the highlight
 * goes back to the level that is now set. Handed to the row as a whole it came back on Auto, and one more press
 * of A undid the choice (seen on the Deck).
 */
const thinkingNavs: NavRefHolder[] = TUNE_THINKING_OPTIONS.map(() => ({ current: null }));
const registerThinkingReturn = (el: HTMLDivElement | null) =>
  registerModalReturnFocusOwner(
    "developer-tune-thinking",
    el,
    el
      ? () => {
          // focus-patterns-allow: element-scoped query on the row's own element, for the control Steam's transfer lands on.
          const buttons = Array.from(el.querySelectorAll("button"));
          const at = Math.max(0, buttons.findIndex((b) => b.getAttribute("aria-pressed") === "true"));
          const chosen = buttons[at];
          return takeStopInTabBody(thinkingNavs[at], chosen ?? el, chosen?.parentElement ?? el);
        }
      : undefined,
  );

/** A level of thinking is saved at once only after the notice's yes. Auto and Off make nobody's answer think. */
function pickThinking(t: AnswerTuning, next: TuneThinking): void {
  if (next === "auto" || next === "off" || hasAcceptedThinkingNotice()) {
    t.setTuneThinking(next);
    return;
  }
  showThinkingNotice({
    hooks: t.boxHooks,
    returnTo: "developer-tune-thinking",
    onShow: () => {
      t.setTuneThinking(next);
      keepChoiceFromNotice({ tuneThinking: next }, { tune_thinking: next });
    },
  });
}

function choiceRow<T extends string>(
  title: string,
  options: readonly T[],
  labels: Record<T, string>,
  value: T,
  onSelect: (v: T) => void,
  /** For a row whose pick opens a box, so that the highlight can be handed back to it. */
  comeBack?: { hostRef: React.Ref<HTMLDivElement>; optionNavs: NavRefHolder[] },
): DevRow {
  return {
    key: title,
    stop: true,
    render: (nav) => (
      <DeveloperOptionRow
        title={title}
        options={options.map((o) => ({ value: o, label: labels[o], ariaLabel: `${title}: ${labels[o]}` }))}
        activeValue={value}
        onSelect={onSelect}
        nav={nav}
        {...comeBack}
      />
    ),
  };
}

/** The section's three rows, in order. */
export function tuningRows(t: AnswerTuning): DevRow[] {
  return [
    choiceRow(DEVELOPER_ROW_LABELS.answerStyle, TUNE_MODE_OPTIONS, tuneModeLabel, t.tuneMode, t.setTuneMode),
    choiceRow(DEVELOPER_ROW_LABELS.answerLength, TUNE_LENGTH_OPTIONS, tuneLengthLabel, t.tuneLength, t.setTuneLength),
    choiceRow(
      DEVELOPER_ROW_LABELS.thinking,
      TUNE_THINKING_OPTIONS,
      tuneThinkingLabel,
      t.tuneThinking,
      (next) => pickThinking(t, next),
      { hostRef: registerThinkingReturn, optionNavs: thinkingNavs },
    ),
  ];
}
