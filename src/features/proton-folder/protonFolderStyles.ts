/**
 * Title: The look of the "Look up the folder" card, its waiting line and the folder's path
 *
 * Purpose: The rules on top of the permission card's (allowCardStyles.ts), after the drawing
 * docs/demos/mockup-board-25/src/87-folder.css: the game's name large, a smaller gap, the buttons a little lower.
 *
 * Used for: bonsaiScopeStylesheet.ts, after the permission card's section.
 *
 * Does not: Style the card's frame or buttons themselves.
 */
import { textPx } from "../../styles/textPx";

export function buildProtonFolderSection(): string {
  return `
        .bonsai-scope .bonsai-allow-card.bonsai-proton-card {
          gap: 3px;
          margin-top: 9px;
          margin-bottom: 4px;
        }
        .bonsai-scope .bonsai-proton-card .bonsai-allow-card__title {
          font-size: ${textPx(17)};
          line-height: 1.2;
          margin: 0 0 3px;
          overflow-wrap: anywhere;
        }
        .bonsai-scope .bonsai-proton-card .bonsai-note-card__buttons {
          margin-top: 6px;
        }
        .bonsai-scope .bonsai-proton-wait {
          margin: 9px 12px 4px;
          display: flex;
          gap: 8px;
          align-items: flex-start;
          font-size: ${textPx(11)};
          line-height: 1.35;
          color: #c8d5e3;
        }
        .bonsai-scope .bonsai-log-line .bonsai-proton-wait {
          margin: 0;
        }
        .bonsai-scope .bonsai-proton-wait__turning {
          flex: none;
          width: 11px;
          height: 11px;
          margin-top: 2px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.2);
          border-top-color: #9ce7ff;
          animation: bonsai-proton-turn 1s linear infinite;
        }
        @keyframes bonsai-proton-turn {
          to { transform: rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .bonsai-scope .bonsai-proton-wait__turning { animation: none; }
        }
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-md-inline-code.bonsai-proton-path {
          font-size: ${textPx(11)};
          line-height: 1.35;
          padding: 1px 4px;
          background: #0c1512;
          color: #bfe9d2;
          overflow-wrap: anywhere;
          -webkit-box-decoration-break: clone;
          box-decoration-break: clone;
        }
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-proton-path b {
          color: #ffffff;
        }
  `;
}
