/**
 * Title: The game tag in the question box's strip
 *
 * Purpose: A small game icon and the running game's name, drawn in the question box's bottom strip just
 * right of the paperclip; "No game" when none is running.
 *
 * Used for: MainTabUnifiedAskBar.tsx, inside the strip's own row.
 *
 * Solves: Names the game inside a row the strip already has, instead of a line of its own under the ask area,
 * which would cost a whole row (18 points) on a screen that has 454 in all. The answer gets that room.
 *
 * Does not: Take the D-pad ring or do anything when pressed. It only reads, so it is a label, not a stop
 * (docs/focus-graph.md). Does not decide which game is running; the game context
 * comes in from the caller.
 *
 * How it works:
 * 1. askStripGameLabel turns the game context into the words to show: the game's name, its number
 *    when the name is missing, "No game" otherwise, and no tag at all while the context is not known yet.
 * 2. AskStripGameTag draws those words after a small game-pad icon, in a muted blue and
 *    italics, and lets the name shrink to an ellipsis when the strip runs out of room.
 */
import type { OllamaContextUi } from "../../../types/bonsaiUi";
import { textPx } from "../../../styles/textPx";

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

/**
 * In: the same game context as askStripGameLabel.
 * Out: the tag, or nothing while the context is unknown.
 * Can go wrong: nothing; the styles are inline, like the context line's were, so no stylesheet rule can
 *     leave the tag unstyled.
 */
export function AskStripGameTag({ context }: { context: OllamaContextUi | undefined }) {
  const label = askStripGameLabel(context);
  if (label === null) return null;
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
      <GamePadGlyph />
      <span
        className="bonsai-ask-strip-game__name"
        style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
      >
        {label}
      </span>
    </span>
  );
}
