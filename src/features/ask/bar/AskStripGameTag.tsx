/**
 * Title: The game tag in the question box's strip
 *
 * Purpose: A small game icon and the running game's name, drawn in the question box's bottom strip just
 * right of the paperclip; "No game" when none is running. While the running game has an achievement still
 * missing the name is a button that opens the list of them.
 *
 * Used for: MainTabUnifiedAskBar.tsx, inside the strip's own row.
 *
 * Solves: Names the game inside a row the strip already has, instead of a line of its own under the ask area,
 * which would cost a whole row (18 points) on a screen that has 454 in all. The answer gets that room.
 *
 * Does not: Take the D-pad ring or do anything when pressed while nothing is missing: it is then a label, not
 * a stop (docs/focus-graph.md). Does not decide which game is running, ask Steam about achievements or draw the
 * list: the game context, the count and what a press opens all come in from the caller.
 *
 * How it works:
 * 1. askStripGameLabel turns the game context into the words to show: the game's name, its number
 *    when the name is missing, "No game" otherwise, and no tag at all while the context is not known yet.
 * 2. AskStripGameTag draws those words after a small game-pad icon, in a muted blue and
 *    italics, and lets the name shrink to an ellipsis when the strip runs out of room.
 * 3. With a missing achievement the same icon and name sit in a button of the strip's own kind (StripNavStop,
 *    nav id "ask-game", which is also how the list hands the ring back). All four moves are on
 *    the wrapper, because a Decky Button does not forward Up and Down. While an answer is being written it
 *    rests: greyed, and it reads like the plain name (section-8.ts). When it stops being a button with the ring on
 *    it (the last achievement won, the game closed), the ring goes to the question box.
 */
import React, { useCallback } from "react";
import { Button } from "@decky/ui";

import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { useHandRingOnGone } from "../../../shared/dpad/useHandRingOnGone";
import type { OllamaContextUi } from "../../../types/bonsaiUi";
import { textPx } from "../../../styles/textPx";
import { StripNavStop } from "./AskStripSendButtons";

/** The tag's colour, a muted blue. */
const GAME_TAG_COLOR = "#8fa8c4";

/**
 * In: the game context MainTab hands the Ask bar (null or undefined before the first sync).
 * Out: the tag's words, or null for "draw no tag". An active game with a number shows
 *      its name, or "AppID <number>" when the name is blank; anything else is "No game"; no context at
 *      all draws nothing.
 * Can go wrong: nothing; a name of only spaces counts as missing.
 */
function askStripGameLabel(context: OllamaContextUi | undefined): string | null {
  if (!context) return null;
  if (context.app_context === "active" && context.app_id) {
    return context.app_name?.trim() || `AppID ${context.app_id}`;
  }
  return "No game";
}

/** A game-pad glyph, drawn in the text's own colour. */
function GamePadGlyph() {
  return (
    <svg
      width={13}
      height={13}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flex: "none" }}
    >
      <path d="M7 8h10a4.5 4.5 0 0 1 4.5 4.5v.5a3 3 0 0 1-5.3 1.9L15 13.5H9l-1.2 1.4A3 3 0 0 1 2.5 13v-.5A4.5 4.5 0 0 1 7 8z" />
      <path d="M7.5 10.5v3M6 12h3" />
    </svg>
  );
}

/** What turns the name into a button: how many achievements the running game still misses, and what a press opens. */
export type AskStripGameButton = { missing: number; onOpen: () => void };

type AskStripGameTagProps = {
  context: OllamaContextUi | undefined;
  /** How many achievements are missing; none, or not known, leaves the name plain words. */
  missing?: number;
  onOpen?: () => void;
  /** Filled with the button while it is drawn, for the strip's hops onto it (`focusGameNameOr`). */
  buttonRef: React.RefObject<HTMLElement | null>;
  /** True while an answer is being written: the button rests, like the paperclip. */
  resting: boolean;
  /** Down from the name may go to the download bar's Cancel while it shows (`StripNavStop`). */
  downToBar: boolean;
  /** Where Up, Left and Right from the name go. */
  moves: Record<"onMoveUp" | "onMoveLeft" | "onMoveRight", () => boolean>;
};

/** The button's wrapper gives way in a full strip, so a long name is cut with "..." and pushes nothing out. */
const SHRINKING_WRAP_STYLE: React.CSSProperties = { display: "flex", flex: "0 1 auto", minWidth: 0 };

/** The icon and the name, the same in the plain tag and in the button. */
function GameWords({ label }: { label: string }) {
  return (
    <>
      <GamePadGlyph />
      <span
        className="bonsai-ask-strip-game__name"
        style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
      >
        {label}
      </span>
    </>
  );
}

/**
 * In: the same game context as askStripGameLabel, and the button's side of it (AskStripGameTagProps).
 * Out: the tag, a button in its place while a game runs with an achievement missing, or nothing while the context
 *      is unknown.
 * Can go wrong: a count that drops to nothing for a moment (a list read again) takes the button away and moves a
 *     ring that was on it to the question box, so the caller keeps its last count while it reads. The plain tag's
 *     styles are inline, so no stylesheet rule can leave it unstyled; the button's look is in section-8.ts.
 */
export function AskStripGameTag(props: AskStripGameTagProps) {
  const { context, missing = 0, onOpen, resting, buttonRef } = props;
  const buttonGone = useHandRingOnGone(() => void takeNavFocus("unified-input"));
  const setButton = useCallback(
    (el: HTMLElement | null) => {
      buttonRef.current = el;
      buttonGone(el);
    },
    [buttonRef, buttonGone],
  );
  const label = askStripGameLabel(context);
  if (label === null) return null;
  if (missing > 0 && onOpen && context?.app_context === "active" && context.app_id) {
    return (
      <StripNavStop id="ask-game" downToBar={props.downToBar} resting={resting} moves={props.moves} style={SHRINKING_WRAP_STYLE}>
        <Button
          ref={setButton}
          className={"bonsai-askbar-target bonsai-ask-strip-game bonsai-ask-strip-game--button" + (resting ? " bonsai-ask-strip-game--resting" : "")}
          {...({
            onOKButton: (evt: { stopPropagation: () => void }) => {
              if (resting) return;
              evt.stopPropagation();
              onOpen();
            },
          } as Record<string, unknown>)}
          onClick={onOpen}
          disabled={resting}
          aria-label={`${label}: ${missing} ${missing === 1 ? "achievement" : "achievements"} missing. Open the list.`}
        >
          <GameWords label={label} />
        </Button>
      </StripNavStop>
    );
  }
  return (
    <span
      className="bonsai-ask-strip-game"
      title={label}
      style={{
        flex: "0 1 auto",
        minWidth: 0,
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        margin: "0 6px 0 7px",
        fontSize: textPx(10),
        lineHeight: 1.2,
        fontStyle: "italic",
        color: GAME_TAG_COLOR,
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      <GameWords label={label} />
    </span>
  );
}
