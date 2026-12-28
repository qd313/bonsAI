/**
 * Title: The look of the line about a setting at the end of the chat
 *
 * Purpose: The rules on top of the note card's frame and buttons (userNotes.ts) and the permission card's margins
 * (allowCardStyles.ts), after the drawings docs/demos/mockup-board-25/src/81-settings.css (`.s1-said`) and
 * mockup-board-27/src/81-how-far.css (`.f27-line`): the words left, small buttons right.
 *
 * Used for: bonsaiScopeStylesheet.ts, for AskSettingLine.tsx, and for the quiet "Ask the AI instead" of
 * SettingWayCard.tsx (`.s1-quiet`), which starts from the note card's small button.
 *
 * Does not: Draw the typed words over it: they are the crash question's bubble (`.bonsai-held-question`).
 */
import { textPx } from "../../styles/textPx";

export function buildAskSettingLineSection(): string {
  return `
        .bonsai-scope .bonsai-setting-line {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .bonsai-scope .bonsai-setting-line__words {
          min-width: 0;
          font-size: ${textPx(11)};
          line-height: 1.35;
          color: #c3d0dd;
          overflow-wrap: anywhere;
        }
        .bonsai-scope .bonsai-setting-line__words b {
          font-weight: 700;
          color: #ffffff;
        }
        .bonsai-scope .bonsai-setting-line .bonsai-note-card__buttons,
        .bonsai-scope .bonsai-setting-line .bonsai-note-card__btn {
          flex: none;
        }
        .bonsai-scope .bonsai-setting-line .bonsai-note-card__btn {
          padding: 4px 11px;
        }
        /* Under an answer the reply row gives the width. */
        .bonsai-scope .bonsai-chat-under-answer-line {
          align-self: stretch;
        }
        .bonsai-scope .bonsai-chat-under-answer-line .bonsai-setting-line {
          margin: 0;
        }
        .bonsai-scope .bonsai-setting-way__ai {
          min-height: 22px;
          padding: 3px 9px 4px;
        }
  `;
}
