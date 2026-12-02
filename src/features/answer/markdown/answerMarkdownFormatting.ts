/**
 * Title: Formatting for the text inside an AI answer
 *
 * Purpose: Styles the markdown pieces an answer's text is built from once
 * it has been parsed into "chunks" — paragraphs, lists, quotes, links,
 * inline code and fenced code blocks — plus the chunk boxes that hold
 * that text before it lands inside a chat bubble.
 *
 * Used for: Folded into section-6.ts's buildSection6Section(), alongside
 * the question and answer bubble styling that wraps around this text.
 *
 * Does not: Style the bubble itself, the streaming look, or the copy
 * icon — those live in answerBubble.ts. This file only styles the text
 * inside an answer once it has already landed somewhere.
 */

import { textPx } from "../../../styles/textPx";

/**
 * The answer's line spacing, as a multiple of its 12px text: 15px from one line to the next.
 * Was 1.4 (16.8px, measured on the Deck 2026-09-25) until the maintainer asked for tighter lines
 * the same night -- "we're fighting for space" -- which gives a 20-line answer back about two
 * lines of room. Shared with answerBubble.ts, whose rules set it again inside the bubble.
 */
export const ANSWER_LINE_HEIGHT = 1.25;

/**
 * In: nothing — every value here is a fixed string.
 * Out: a block of CSS text.
 * Can go wrong: nothing — this always returns the same fixed string.
 */
export function buildAnswerMarkdownFormattingSection(): string {
  return `        .bonsai-scope .bonsai-ai-response-stack {
          display: flex;
          flex-direction: column;
          background: rgba(18, 26, 34, 0.28) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          color: #dadde3;
          border-radius: 4px;
          overflow: hidden;
        }
        /* Inside a bubble the wrapper must not clip: the sections sit flush against it and the frame
           around the section holding the ring is drawn 2 px outside it (answerBubble.ts), so a clip
           here cut off its sides (plan 109, block A3). The bubble around it still clips, with 8 px
           above and below and 10 px at the sides; wide code scrolls inside its own block. */
        .bonsai-scope .bonsai-ai-response-stack.bonsai-ai-response-stack--in-bubble {
          overflow: visible !important;
        }

        .bonsai-scope .bonsai-ai-response-stack .bonsai-ai-response-chunk {
          background: transparent !important;
          border: none !important;
          border-radius: 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }

        .bonsai-scope .bonsai-ai-response-stack .bonsai-ai-response-chunk:last-child {
          border-bottom: none;
        }

        .bonsai-scope .bonsai-ai-response-chunk {
          background: rgba(18, 26, 34, 0.28) !important;
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #dadde3;
          padding: 8px;
          white-space: normal;
          word-break: break-word;
          overflow-wrap: anywhere;
          font-size: ${textPx(12)};
          line-height: ${ANSWER_LINE_HEIGHT};
        }
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-md-p {
          margin: 0 0 0.5em 0;
        }
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-md-p:last-child {
          margin-bottom: 0;
        }
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-md-ul,
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-md-ol {
          margin: 0.35em 0 0.5em 1.1em;
          padding: 0;
        }
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-md-li {
          margin: 0.2em 0;
        }
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-md-blockquote {
          margin: 0.4em 0;
          padding-left: 0.6em;
          border-left: 2px solid rgba(255, 255, 255, 0.2);
        }
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-md-a {
          color: #7eb8ff;
          text-decoration: underline;
        }
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-md-inline-code {
          font-family: ui-monospace, "Cascadia Code", "Consolas", monospace;
          background: rgba(0, 0, 0, 0.28);
          padding: 0.05em 0.3em;
          border-radius: 3px;
          font-size: 0.95em;
        }
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-md-fenced-pre {
          margin: 0.5em 0;
          padding: 8px 10px;
          white-space: pre-wrap;
          word-break: break-word;
          overflow-x: auto;
          border-radius: 6px;
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .bonsai-scope .bonsai-ai-response-chunk .bonsai-md-fenced-code {
          font-family: ui-monospace, "Cascadia Code", "Consolas", monospace;
          font-size: ${textPx(11)};
          line-height: 1.35;
          display: block;
        }
`;
}
