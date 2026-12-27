/**
 * Title: The picture sign on a question's bubble
 *
 * Purpose: Draw the small badge that says a question was sent with a screenshot, half outside the bubble's upper right
 * corner, with the number from two pictures up, and hold its style. The shape, sizes and colours are board 25, tab 4,
 * way b4-B (docs/demos/mockup-board-25/src/74-picture.js and 84-picture.css), copied as drawn.
 *
 * Used for: buildTurnHeaderElement.tsx (the newest question and every older one) and questionBubble.ts (the style).
 *
 * Solves: Looking back, nothing told you which questions had a screenshot.
 *
 * At the small Text sizes the letters start higher, so the badge sits a point (Small) or two (Tiny) further out: at
 * -8 its lower edge ran over the top of a "?" at Tiny on the Deck. Normal and Large are as picked.
 *
 * Does not: Show the picture, as no small copy of a screenshot is kept. It is no D-pad stop, takes no press (a tap goes
 * to what lies under it) and takes no room, so the question's words stay where they are.
 */
import React from "react";

import { textPx } from "../../../styles/textPx";
import { TEXT_SCALE_VAR } from "../../../shared/text-size/chatTextSize";

/** The words "Show details" uses for the same thing; a screen reader calls the badge by them. */
const pictureSignName = (count: number): string => (count === 1 ? "1 screenshot" : `${count} screenshots`);

/** In: how many pictures went with the question. Out: the badge, or nothing when there were none. */
export function buildPictureBadge(count: number): React.ReactElement | null {
  if (!count) return null;
  return (
    <span className="bonsai-picture-badge" role="img" aria-label={pictureSignName(count)}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="8.5" cy="10" r="1.5" />
        <path d="M4 17.5l5-4.5 3.5 3 3.5-3.5 4.5 4.5" />
      </svg>
      {count > 1 ? <span className="bonsai-picture-badge-count">{count}</span> : null}
    </span>
  );
}

/**
 * In: nothing. Out: a block of CSS text. The badge sits on the bubble's own corner, so the bubble has to be the thing it
 * is placed against. A <span> on purpose: Decky's stylesheet forces every <div> directly inside a Focusable back into
 * the flow (see the Retry icon's rule in questionBubble.ts).
 */
export function buildPictureBadgeSection(): string {
  return `        .bonsai-scope .bonsai-chat-turn-row-header.bonsai-chat-turn-row-header--pictured {
          position: relative !important;
          overflow: visible !important;
        }
        .bonsai-scope .bonsai-picture-badge {
          position: absolute !important;
          top: calc(-8px - max(0px, (1px - var(${TEXT_SCALE_VAR}, 1) * 1px) * 10)) !important;
          right: -4px !important;
          z-index: 1 !important;
          pointer-events: none !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 2px !important;
          box-sizing: border-box !important;
          min-width: 22px !important;
          height: 18px !important;
          padding: 0 3px !important;
          border-radius: 9px !important;
          border: 1px solid rgba(104, 150, 204, 0.7) !important;
          background: #14202d !important;
          color: #9ce7ff !important;
        }
        /* An older question, shut to one line, carries the sign a shade darker, as drawn. */
        .bonsai-scope .bonsai-chat-turn-row-header--collapsed .bonsai-picture-badge {
          color: #7fc4dc !important;
        }
        .bonsai-scope .bonsai-picture-badge svg {
          display: block !important;
          flex: none !important;
          width: 14px !important;
          height: 14px !important;
        }
        .bonsai-scope .bonsai-picture-badge-count {
          font-size: ${textPx(10.5)} !important;
          font-weight: 700 !important;
          line-height: 1 !important;
        }`;
}
