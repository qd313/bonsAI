/**
 * Title: The question bubble in the conversation
 *
 * Purpose: Styles the right-aligned bubble that holds a person's own
 * question in the transcript: its shape and background, the small Retry
 * icon tucked into its bottom-left corner, the picture sign on its upper
 * right one (pictureBadge.tsx's own rules, folded in), the single-line title at rest,
 * and the wrapped, five-line-capped title once the bubble is open with a
 * fade on its last line when the question runs longer than that. A closed question that is cut
 * short fades at its right edge, in place of its dots, while the controller ring is on it.
 *
 * Used for: Folded into section-6.ts's buildSection6Section(), directly
 * after the transcript's own column/row shell rules.
 *
 * Does not: Style the answer bubble across from it (answerBubble.ts) or
 * the row of buttons underneath an answer (replyActionsRow.ts).
 */
import { textPx } from "../../../styles/textPx";
import { buildPictureBadgeSection } from "./pictureBadge";

/**
 * In: nothing -- every value here is a fixed string or read from a CSS
 * variable that some other part of the plugin sets.
 * Out: a block of CSS text.
 * Can go wrong: this function itself cannot fail, but see the inline
 * comments -- several rules here exist only to win a specificity fight
 * with another rule in the stylesheet, or to place the Retry icon exactly
 * where the Deck measurements in the comments say it has to sit.
 */
export function buildQuestionBubbleSection(): string {
  return `        .bonsai-scope .bonsai-chat-turn-row-header {
          display: block !important;
          width: fit-content !important;
          /* Same cap as the answer bubble below it, so the two are mirrored rather than merely
             both indented. At 88% a long question stopped 35px short of the left edge while the
             answer stopped 23px short of the right, and the mismatch is what read as lopsided
             (measured on the Deck). 92% of the 290px row is 267px, which is exactly the answer
             bubble's width. */
          max-width: min(92%, 280px) !important;
          min-width: 0 !important;
          margin-left: auto !important;
          margin-right: 0 !important;
          align-self: flex-end !important;
          box-sizing: border-box !important;
          text-align: right !important;
          padding: 6px 10px !important;
          border-radius: 8px !important;
          cursor: pointer !important;
          outline: none !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          background: linear-gradient(
            180deg,
            rgba(22, 34, 48, 0.78) 0%,
            rgba(14, 22, 34, 0.82) 100%
          ) !important;
          color: #8fa8c4 !important;
        }
        /*
         * The newest question's bubble carries a Retry icon at its bottom-left corner.
         *
         * Out of the flow, not a flex child. As a child it reserved a 26px column down the WHOLE
         * height of the bubble, which on a four-line question is a tall empty strip. Positioned
         * against the bubble it costs no width at all, so the question text gets those pixels
         * back and usually drops a line.
         *
         * Inside the bubble's bottom-left corner: 6px in from the left border, 3px up from the
         * bottom one. Straddling the border, half in and half out, was tried and rejected. All
         * relative to the bubble itself, so no measurement is involved: the concern about this
         * bubble's floating left edge applies to pinning to the COLUMN, not to the bubble. How
         * the text keeps clear of it is the pair of title rules below.
         */
        .bonsai-scope .bonsai-chat-turn-row-header--with-retry {
          position: relative !important;
        }
        .bonsai-scope .bonsai-chat-turn-row-body {
          min-width: 0 !important;
          text-align: right !important;
          outline: none !important;
        }
        /*
         * Four classes plus the element on purpose. .bonsai-scope .Panel.Focusable > div further
         * up this sheet forces position: relative !important on every direct div child of a Decky
         * Focusable, and it beat a two-class rule: measured on the Deck, the icon stayed in the
         * flow, sat at the TOP of the bubble pushed 245px to the left, and added 23px of empty
         * space above the question text, the opposite of the fix.
         */
        .bonsai-scope
          .bonsai-chat-turn-row-header.bonsai-chat-turn-row-header--with-retry
          > div.bonsai-turn-retry-corner-slot {
          position: absolute !important;
          top: auto !important;
          right: auto !important;
          left: 6px !important;
          bottom: 3px !important;
          margin: 0 !important;
          /* Above the question text's box, which follows it in the DOM and is itself positioned:
             without this a hit-test at the icon returned the title span, so a TAP on the icon
             would have opened the question rather than retried (found by a sweep on the Deck). */
          z-index: 2 !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          outline: none !important;
        }
        /*
         * The question text keeps clear of the icon without reserving a column beside every line.
         *
         * Only the OPEN newest question carries the icon (a collapsed one is rebuilt without it,
         * since the transcript hands over the Retry handler only while the turn is expanded), so
         * only the open shape matters. There, only the LAST line can meet the icon:
         * the text is right-aligned, so a left float generated after the text sits on that line
         * and pushes its words to the right. When the last line is already full the float drops
         * to a line of its own underneath, the one case that adds height (a single line), and the
         * only way to promise the icon never sits on a word. A question longer than the five-line
         * cap keeps its float on a hidden line, so there the icon rides over the faded fifth line
         * instead. The icon itself lives outside the title box, so the open bubble's bottom fade
         * does not touch it.
         *
         * A float rather than padding for the open case on purpose: padding reserved 26px beside
         * every line of a four-line question, an empty strip. Widths: the icon starts at 6 and is
         * 20 wide, so it ends at 26; the header's 10px side padding plus this 19 puts the first
         * word at 29, a 3px gap. questionBubbleFit.ts reads this float's width, and adds it to
         * every line when it shrinks the bubble, so the widest line keeps the same 3px.
         */
        .bonsai-scope
          .bonsai-chat-turn-row-header--with-retry.bonsai-chat-turn-row-header--expanded
          .bonsai-chat-turn-row-title::after {
          content: "" !important;
          float: left !important;
          width: 19px !important;
          height: 1.3em !important;
        }
        /* Once questionBubbleFit.ts has fitted the bubble, the title box itself starts clear of
           the icon on every line, so the float would only take the same room twice. */
        .bonsai-scope
          .bonsai-chat-turn-row-header--with-retry.bonsai-chat-turn-row-header--expanded[data-bonsai-fitted]
          .bonsai-chat-turn-row-title::after {
          content: none !important;
          float: none !important;
        }
        /* Icon only, same weight as the microphone in the Ask field. */
        .bonsai-scope button.bonsai-chat-secondary-btn.bonsai-turn-retry-corner,
        .bonsai-scope button.bonsai-chat-secondary-btn.bonsai-turn-retry-corner.DialogButton {
          min-height: 0 !important;
          width: 20px !important;
          height: 20px !important;
          padding: 0 !important;
          gap: 0 !important;
          border: none !important;
          border-radius: 4px !important;
          background: none !important;
          box-shadow: none !important;
          color: #d4dde6 !important;
          opacity: 0.5 !important;
        }
        .bonsai-scope .bonsai-turn-retry-corner-slot:focus-within button.bonsai-turn-retry-corner,
        .bonsai-scope button.bonsai-turn-retry-corner.gpfocus,
        .bonsai-scope button.bonsai-turn-retry-corner:focus-visible {
          opacity: 0.95 !important;
        }
        .bonsai-scope .bonsai-chat-turn-row-header--live {
          border: 1px solid rgba(100, 145, 205, 0.48) !important;
          background: linear-gradient(
            180deg,
            rgba(32, 52, 78, 0.8) 0%,
            rgba(20, 34, 54, 0.85) 100%
          ) !important;
          color: #dce6f2 !important;
        }
        .bonsai-scope .bonsai-chat-turn-row-header--expanded {
          border: 1px solid rgba(120, 155, 198, 0.42) !important;
          background: linear-gradient(
            180deg,
            rgba(36, 52, 72, 0.82) 0%,
            rgba(24, 36, 52, 0.85) 100%
          ) !important;
          color: #e8eef4 !important;
        }
${buildPictureBadgeSection()}
        .bonsai-scope .bonsai-chat-turn-row-title {
          display: block !important;
          font-size: ${textPx(11)} !important;
          font-weight: 600 !important;
          line-height: 1.3 !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        /*
         * An OPEN turn shows the whole question, wrapped, capped at five lines, instead of
         * the single-line ellipsis rule above. Scoped off the header's own --expanded modifier
         * (set by buildTurnHeaderElement.tsx) rather than a class on the title span itself, so
         * the two files stay decoupled.
         */
        .bonsai-scope .bonsai-chat-turn-row-header--expanded .bonsai-chat-turn-row-title {
          white-space: normal !important;
          overflow: hidden !important;
          overflow-wrap: anywhere !important;
          text-overflow: clip !important;
          max-height: 6.5em !important;
          /* Lines of about equal length. After white-space, which can reset it.
             Steam's browser ignored it on the Deck (the Retry float, most likely), so
             questionBubbleFit.ts evens the lines itself; this stays for a Steam that honours it. */
          text-wrap: balance !important;
          /* When that measurement narrows the title, it sits at the bubble's right edge. */
          margin-left: auto !important;
        }
        /*
         * The last-line fade only belongs on a question that is actually cut short by the
         * five-line cap above. CSS alone cannot tell a short question from a cut one, so
         * MainTabChatTranscript.tsx measures the title's real height against that cap and adds
         * this modifier class only when the text truly overflows. Without that, the fade would
         * show on every open question, one-liners included.
         *
         * The fade is a plain overflow cue, not the focus-driven cut-question cue (that one is
         * the right-edge rule for a CLOSED question, below). It fades a fixed one-line-tall band
         * at the bottom via calc(100% - 1.3em) rather than a fixed percentage, so the fade
         * always covers the LAST line actually shown, 1 through 5, rather than a fraction of a
         * box whose height changes with how much text there is.
         */
        .bonsai-scope
          .bonsai-chat-turn-row-header--expanded
          .bonsai-chat-turn-row-title--overflowing {
          -webkit-mask-image: linear-gradient(
            to bottom,
            #000 0%,
            #000 calc(100% - 1.3em),
            transparent 100%
          ) !important;
          mask-image: linear-gradient(
            to bottom,
            #000 0%,
            #000 calc(100% - 1.3em),
            transparent 100%
          ) !important;
        }
        /* The chat's last question while it is closed ends the page. Its frame stands 4 px outside it, and the bottom bar
           cut the frame's lower line off with the page at its end. The room is the bar's own fade (section-6.ts). */
        .bonsai-scope .bonsai-chat-turn-slot:last-child > .bonsai-chat-turn-row-header--collapsed:last-child {
          margin-bottom: 18px !important;
        }
        /* The frame round the row the highlight is on, drawn by the row because Steam's own is off on it
           (buildTurnHeaderElement.tsx): Steam's was placed once and stayed behind when A moved the row. It
           moves with the row, and the chat's scroll box and the bottom bar clip it like the words. The
           same look as the frame round an answer's part (answerBubble.ts). */
        .bonsai-scope .bonsai-chat-turn-row-header:not(.bonsai-chat-turn-row-header--with-retry).gpfocus,
        .bonsai-scope .bonsai-chat-turn-row-body.gpfocus {
          outline: 2px solid rgba(255, 255, 255, 0.5) !important;
          outline-offset: 2px !important;
        }
        /*
         * A CLOSED question that is cut short ends in three dots at rest, and while the controller
         * ring is on it the dots give way to a fade at the right-hand edge. Nothing for a finger:
         * only Steam's gpfocus ring marker turns it on, never :focus or :hover, so a tap that
         * leaves the bubble focused draws nothing. questionCutCue.ts puts the attribute on the
         * title only when the text really runs past its box (or was cut at 60 letters), so a
         * short question never fades as if there were more to read.
         *
         * Two effects on one edge can erase each other (a fade rubs out dots drawn in the same
         * pixels), so the dots go first: text-overflow: clip, then the fade alone. The mask sits
         * on the title text and not on the bubble, so the ring round the bubble is not faded with
         * it. The open question has its own bottom fade above; the two selectors can never match
         * the same element (collapsed against expanded), so they never stack.
         */
        .bonsai-scope
          .bonsai-chat-turn-row-header--collapsed.gpfocus
          .bonsai-chat-turn-row-title[data-bonsai-cut] {
          text-overflow: clip !important;
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 72%, transparent 100%) !important;
          mask-image: linear-gradient(to right, #000 0%, #000 72%, transparent 100%) !important;
        }`;
}
