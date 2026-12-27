/**
 * Title: The paint of a choice button on Settings
 * Purpose: The fill, edge and words of one button in a row of choices, chosen or not: gray, a step lighter when
 *          chosen.
 * Used for: SettingsTabChoiceRow.tsx (every plain choice row) and VoiceInputSettingsSection.tsx (Speech model).
 * Solves: Speech model had colours of its own and was the one blue-green choice on the tab (board 24, tab 4).
 * Does not: Size the button or draw the white focus frame; each row keeps its own measures and ring classes.
 */
import type React from "react";

/** In: whether this is the chosen one. Out: the colours to spread into the button's style. */
export function choiceButtonPaint(active: boolean): React.CSSProperties {
  return {
    border: active ? "1px solid rgba(255,255,255,0.45)" : "1px solid rgba(255,255,255,0.12)",
    background: active
      ? "linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.1) 100%)"
      : "rgba(255,255,255,0.04)",
    color: active ? "#f0f4f8" : "#9fb0c0",
    boxShadow: active ? "inset 0 1px 0 rgba(255,255,255,0.15)" : "none",
  };
}
