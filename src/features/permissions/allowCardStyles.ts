/**
 * Title: The look of the card that asks for a permission, and of the crash question above it
 *
 * Purpose: The rules on top of the note card's frame and buttons (userNotes.ts), after the drawing
 * docs/demos/mockup-board-22/src/61-panel.css (`.v-card`, `.v-q`, `.v-hint`): a title, a line, the small line under the
 * buttons, the waiting question's bubble, and the one line under an answer that says whether the log was read.
 *
 * Used for: bonsaiScopeStylesheet.ts, for AllowCard.tsx, useLogQuestionCard.tsx and LogLine.tsx.
 *
 * Does not: Reuse the class of a real question's bubble. The chat finds its questions by that class, and this one is
 * not in the chat yet.
 */
import { textPx } from "../../styles/textPx";

export function buildAllowCardSection(): string {
  return `
        .bonsai-scope .bonsai-allow-card {
          width: auto;
          margin-right: 24px;
          gap: 7px;
          padding: 9px 10px 10px;
        }
        /* In the screenshot list and the save box the card takes the whole width. */
        .bonsai-scope .bonsai-allow-full .bonsai-allow-card {
          margin-right: 0;
        }
        .bonsai-scope .bonsai-allow-card__title {
          font-size: ${textPx(12)};
          line-height: 1.3;
          font-weight: 700;
          color: #ffffff;
        }
        .bonsai-scope .bonsai-allow-card__text {
          font-size: ${textPx(11)};
          line-height: 1.35;
          color: #b9c7d6;
        }
        .bonsai-scope .bonsai-allow-card__foot {
          font-size: ${textPx(10)};
          line-height: 1.35;
          color: #8fa2b6;
        }
        .bonsai-scope .bonsai-held-question {
          box-sizing: border-box;
          width: fit-content;
          max-width: min(92%, 280px);
          margin: 0 0 6px auto;
          padding: 6px 10px;
          border: 1px solid rgba(120, 155, 198, 0.42);
          border-radius: 8px;
          background: linear-gradient(180deg, rgba(36, 52, 72, 0.82) 0%, rgba(24, 36, 52, 0.85) 100%);
          font-size: ${textPx(11)};
          font-weight: 600;
          line-height: 1.3;
          max-height: 8.5em;
          overflow: hidden;
          overflow-wrap: anywhere;
          text-align: right;
          color: #e8eef4;
        }
        .bonsai-scope .bonsai-log-line {
          margin: 0 12px;
          font-size: ${textPx(11)};
          line-height: 1.35;
          color: #9fb0c0;
        }
  `;
}
