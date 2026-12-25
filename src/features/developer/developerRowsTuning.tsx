/**
 * Title: The Developer tab's Answer tuning rows
 *
 * Purpose: The three rows of the first Developer section: the answer style, the length and how much the AI thinks.
 * Each starts on Auto, which leaves the choice to the control beside the microphone; any other value wins over it.
 *
 * Used for: DeveloperTab.tsx.
 *
 * Does not: Put the rows back on Auto when the tab is hidden (useDeveloperTabPayload.tsx does), decide what a value
 * does to an answer (the back end's answer plan does), or wire a D-pad move between rows (SectionRows hands the
 * section's two edges theirs).
 */
import {
  TUNE_LENGTH_OPTIONS,
  TUNE_MODE_OPTIONS,
  TUNE_THINKING_OPTIONS,
  type TuneLength,
  type TuneMode,
  type TuneThinking,
} from "../settings/bonsaiSettingsSchema";
import { DeveloperOptionRow } from "./DeveloperOptionRow";
import type { DevRow } from "./developerRows";
import { DEVELOPER_ROW_LABELS, tuneLengthLabel, tuneModeLabel, tuneThinkingLabel } from "./developerTabFolds";

/** The three saved tuning values and their setters, handed to the tab as one thing. */
export type AnswerTuning = {
  tuneMode: TuneMode;
  setTuneMode: (v: TuneMode) => void;
  tuneLength: TuneLength;
  setTuneLength: (v: TuneLength) => void;
  tuneThinking: TuneThinking;
  setTuneThinking: (v: TuneThinking) => void;
};

function choiceRow<T extends string>(
  title: string,
  options: readonly T[],
  labels: Record<T, string>,
  value: T,
  onSelect: (v: T) => void,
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
      />
    ),
  };
}

/** The section's three rows, in order. */
export function tuningRows(t: AnswerTuning): DevRow[] {
  return [
    choiceRow(DEVELOPER_ROW_LABELS.answerStyle, TUNE_MODE_OPTIONS, tuneModeLabel, t.tuneMode, t.setTuneMode),
    choiceRow(DEVELOPER_ROW_LABELS.answerLength, TUNE_LENGTH_OPTIONS, tuneLengthLabel, t.tuneLength, t.setTuneLength),
    choiceRow(DEVELOPER_ROW_LABELS.thinking, TUNE_THINKING_OPTIONS, tuneThinkingLabel, t.tuneThinking, t.setTuneThinking),
  ];
}
