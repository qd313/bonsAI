/**
 * Title: What sits on the AI models box's title line
 *
 * Purpose: The count line and the "Advanced" link, drawn on the same line as Steam's title "AI models" (board 10,
 * tab 4). Each used to have a row of its own under the title; on the Deck's own screen those two rows cost more than
 * a model row of the list.
 *
 *     AI models   Installed on this Deck (2) · 4.3 GB   On the PC (32) · 253 GB        [ Advanced › ]
 *                 Queue 0 · < 0.1 GB   Offline sizes
 *
 * Used for: OllamaModelsHubModal.tsx, as the first thing in the dialog's words.
 *
 * Gotchas:
 * - It is placed over the title's line (absolutely, above the body) and NOT handed to Steam as part of the title. Steam
 *   draws the title outside the group that holds the words and the footer, and that group is what answers B (read in
 *   Steam's own dialog code, 2026-12-14): a stop inside the title would not hear B. In the words it is still the first
 *   stop, so the box opens with the ring on it as it always did.
 * - The numbers it is placed by (Steam's 28-point title line, the 10 under it, how wide "AI models" is) are in
 *   pull-box/pullModelsBoxRoom.ts with the rest of the box's heights.
 *
 * Does not: decide where the ring goes; the hub hands in the moves.
 */
import type { MutableRefObject } from "react";
import { Button, Focusable } from "@decky/ui";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { PullModelsCountLine, type PullModelsCounts } from "./pull-box/PullModelsCountLine";

export function ModelsHubTitleTools(props: {
  /** Null on the Advanced screen, and until Browse has reported. */
  counts: PullModelsCounts | null;
  advancedOpen: boolean;
  onToggleAdvanced: () => void;
  /** Down from the link into Browse; false leaves the press to Steam (the Advanced screen). */
  onMoveDown: () => boolean;
  navRef: MutableRefObject<NavRefHolder["current"]>;
}) {
  return (
    <div className="bonsai-models-hub-title-tools">
      {props.counts ? <PullModelsCountLine counts={props.counts} /> : null}
      <Focusable className="bonsai-models-hub-advanced-slot" {...({ navRef: props.navRef } as Record<string, unknown>)}>
        <Button
          className="bonsai-models-hub-advanced-link"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            props.onToggleAdvanced();
          }}
          {...({
            onMoveDown: props.onMoveDown,
            onOKButton: (evt: { stopPropagation: () => void }) => {
              evt.stopPropagation();
              props.onToggleAdvanced();
            },
          } as Record<string, unknown>)}
          aria-pressed={props.advancedOpen}
        >
          {props.advancedOpen ? "‹ Browse & pull" : "Advanced ›"}
        </Button>
      </Focusable>
    </div>
  );
}
