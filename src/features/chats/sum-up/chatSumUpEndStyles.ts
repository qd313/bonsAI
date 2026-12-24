/**
 * Title: The end of the chat while it is summed up: one place for the line and the note
 *
 * Purpose: The CSS for ChatSumUpEnd.tsx. The waiting line and the note share one grid cell, and while the line shows an
 * unseen copy of the note's words holds the note's height, one line or two at any Text size.
 *
 * Used for: buildBonsaiScopeStylesheet, after section 6 (the line's and the note's own look), so these rules sit on top.
 *
 * Solves: The note is longer than the line and can wrap onto a second one; without the held room everything under it
 * would step down as the summary ends.
 *
 * Does not: Style the line or the note themselves (buildWaitingLineElement.tsx, section-6.ts).
 */
import { textPx } from "../../../styles/textPx";

/**
 * In: nothing.
 * Out: a block of CSS text.
 * Can go wrong: the held room copies the note's size, width and paddings from section-6.ts (21px on the left is the
 * note's 2px, its 13px icon and the 6px gap; at least 16px tall, the icon's own height with its margin and the paddings); a change there must be made here too.
 */
export function buildChatSumUpEndSection(): string {
  return `
        .bonsai-scope .bonsai-chat-sum-up-end {
          display: grid;
          min-width: 0;
          width: 100%;
          padding: 2px 0;
          box-sizing: border-box;
        }
        .bonsai-scope .bonsai-chat-sum-up-end > * {
          grid-area: 1 / 1;
          align-self: start;
          min-width: 0;
        }
        .bonsai-scope .bonsai-chat-sum-up-end > .bonsai-chat-status-line {
          margin: 0 !important;
        }
        .bonsai-scope .bonsai-chat-sum-up-room {
          width: 92%;
          box-sizing: border-box;
          min-height: 16px;
          padding: 1px 2px 1px 21px;
          font-size: ${textPx(11)};
          line-height: 1.35;
          visibility: hidden;
        }
        .bonsai-scope .bonsai-chat-sum-up-room::before {
          content: attr(data-words);
        }
`;
}
