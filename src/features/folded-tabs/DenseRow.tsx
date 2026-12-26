/**
 * Title: One line per setting in a folded tab
 *
 * Purpose: The one-line shape of a row inside an open folded section: the setting's
 * name and its switch, choice buttons, slider or button, and nothing else. The longer text that would
 * sit under the name or in a help line above or below rides on the row instead, for the help strip
 * at the bottom of the panel to show while the ring is on it.
 *
 * Used for: the rows of the Ollama, Settings and Developer tabs. `DenseSwitchRow` for a
 * switch; `DenseRow` with kind "choice", "slider" or "button" around a control the tab draws itself.
 *
 * Solves: Three tabs needing the same row shape and the same way of handing their text to the strip,
 * written once. A switch is Steam's own ToggleField, kept whole so its ring, its A and its touch stay
 * Steam's, with no description: Steam draws a description itself under the label, so leaving it out
 * is what makes the row one line. Sliders keep the shared slider builders
 * (DeckFocusSlider), with the ring on the knob.
 *
 * Does not: Wire any D-pad move of its own; a switch passes the moves it is handed straight to Steam's
 * row. Does not draw the strip (TabHelpStrip) or decide where the text shows.
 */
import React from "react";
import { Focusable, ToggleField } from "@decky/ui";

import { scaledSteamWords } from "../../shared/text-size/scaledSteamWords";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { helpAttributes } from "./useHelpStrip";

type DenseRowKind = "switch" | "choice" | "slider" | "button";

export type DenseRowProps = {
  kind: DenseRowKind;
  /** The setting's name, shown in bold at the start of the strip. */
  label: string;
  /** The longer text for the strip, word for word; none for a row without one. */
  help?: string;
  hostRef?: React.Ref<HTMLDivElement>;
  children?: React.ReactNode;
};

/** The row's outer element: its one-line class, and its text for the strip. */
export function DenseRow({ kind, label, help, hostRef, children }: DenseRowProps): React.ReactElement {
  return (
    <div ref={hostRef} className={`bonsai-dense-row bonsai-dense-row--${kind}`} {...helpAttributes(label, help)}>
      {children}
    </div>
  );
}

export type DenseSwitchRowProps = {
  label: string;
  help?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Steam move handlers for the row (onMoveUp, onMoveDown), passed to the ToggleField. */
  nav?: Record<string, unknown>;
  /**
   * Put `nav` on a Focusable around the switch instead of on the ToggleField. Steam does not take a ToggleField's
   * own handler as having claimed the press: its own move still runs after it, so a handler that sends the ring
   * somewhere Steam's step would not go is overruled (Down from the Hide spoilers until I tap switch landed on Hide more, not
   * Default, on the Deck). A wrapper's handlers are honoured, the shape the first-run popup's switches use.
   */
  navOnWrapper?: boolean;
  /** Filled by Steam with a node around the switch, so the ring can be sent to it (the Search tab's jump). */
  navRef?: NavRefHolder;
  hostRef?: React.Ref<HTMLDivElement>;
  /** A live status line under the switch (not help text), e.g. "Set up and answering questions." */
  children?: React.ReactNode;
};

/**
 * A switch: Steam's ToggleField with no description, its text on the row for the strip. The name is handed to
 * Steam as a scaled element (16, Steam's own size) so it follows Text size; the plain `label` stays on the row.
 */
export function DenseSwitchRow({
  label,
  help,
  checked,
  onChange,
  disabled,
  nav,
  navOnWrapper,
  navRef,
  hostRef,
  children,
}: DenseSwitchRowProps): React.ReactElement {
  const toggle = (
    <ToggleField
      label={scaledSteamWords(label, 16)}
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      {...(navOnWrapper ? {} : (nav ?? {}))}
    />
  );
  return (
    <DenseRow kind="switch" label={label} help={help} hostRef={hostRef}>
      {navOnWrapper || navRef ? (
        <Focusable
          {...(navOnWrapper ? { "data-bonsai-switch-moves": "true", ...nav } : {})}
          {...((navRef ? { navRef } : {}) as Record<string, unknown>)}
        >
          {toggle}
        </Focusable>
      ) : (
        toggle
      )}
      {children}
    </DenseRow>
  );
}
