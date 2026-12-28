/**
 * Title: The look of an answer that worked, and of the card "Which step goes wrong?"
 *
 * Purpose: The green edge and the green "Worked for you" of the drawing (docs/demos/mockup-board-22/src/61-panel.css,
 * `.v-a.won`, `.v-won`), and the card's steps, one under the other, two lines at most (`.v-btns.col`).
 *
 * Used for: bonsaiScopeStylesheet.ts, for buildAnswerBubbleElement.tsx and WhichStepCard.tsx.
 *
 * Does not: Draw the card's frame, its title or the highlight (allowCardStyles.ts and userNotes.ts do).
 */
import { textPx } from "../../styles/textPx";

export function buildDidItWorkSection(): string {
  return `
        .bonsai-scope .bonsai-chat-ai-bubble.bonsai-chat-ai-bubble--worked {
          border-color: #52d88a !important;
        }
        .bonsai-scope .bonsai-worked {
          margin-top: 4px;
          font-size: ${textPx(11)};
          line-height: 1.3;
          font-weight: 700;
          color: #52d88a;
        }
        .bonsai-scope .bonsai-which-step__list {
          display: grid;
          gap: 4px;
          min-width: 0;
        }
        .bonsai-scope .bonsai-which-step__list .bonsai-note-card__btn {
          display: block;
          min-width: 0;
          min-height: 25px;
          padding: 4px 9px;
          line-height: 1.4;
          font-weight: 400;
          text-align: left;
          white-space: normal;
        }
        /* A long step takes two lines, then ends in dots. On the words, not the button: its padding would show a third line. */
        .bonsai-scope .bonsai-which-step__words {
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          overflow: hidden;
        }
  `;
}
