/**
 * Title: Chat bubbles and the bottom dock
 *
 * Purpose: Holds the frosted-glass look shared by panels across the plugin,
 * and is the largest single piece of
 * styling in the plugin. It covers most of what a person actually looks at while reading a
 * conversation: the question and answer bubbles and the Ask bar pinned to the bottom of the screen.
 *
 *     ┌─ tab strip ──────────────────────────────┐
 *     ├───────────────────────────────────────────┤
 *     │            you: a question          [bubble, right-aligned]
 *     │  [bubble] the AI's answer, in sections     │
 *     │           [retry] [copy] [Show details]    │
 *     ├─ bottom dock, pinned in place ─────────────┤
 *     │  [suggestion chips]                        │
 *     │  Ask something...              [ Ask ]     │
 *     └─────────────────────────────────────────────┘
 *
 * Used for: Folded into the plugin's one combined stylesheet by
 * bonsaiScopeStylesheet.ts, alongside the other numbered section files.
 *
 * Does not: Style the tab strip above the chat (section-1.ts)
 * or the plugin's own tab bar (tabIndicatorBarStyles.ts).
 *
 * How it works: roughly top to bottom of the file —
 * 1. The shared frosted-glass look (blurred, semi-transparent background)
 *    used by several panels, plus the Ask box's pulsing border while
 *    waiting on an answer.
 * 2. How answer text itself is formatted — paragraphs, lists, quotes,
 *    links, and code blocks.
 * 3. The question and answer bubbles in the conversation: their shape,
 *    their small corner icons (retry on a question, copy on an answer),
 *    and the streaming look (a pulsing border and blinking cursor) while
 *    an answer is still arriving.
 * 4. The buttons below an answer (retry, copy, and so on) and the "Show
 *    details" divider line.
 * 5. The bottom dock: the suggestion chips and Ask bar, pinned to the
 *    bottom of the screen no matter how long the conversation above them
 *    grows, with a soft fade hinting that more text is scrollable above it.
 *
 * Several of these parts are built by files of their own and called from here (see the imports).
 */
import { BONSAI_CHAT_INPUT_TO_TRANSCRIPT_GAP_PX, UNIFIED_TEXT_FONT_PX } from "../../shared/constants";
import { buildAnswerMarkdownFormattingSection } from "../../features/answer/markdown/answerMarkdownFormatting";
import { buildQuestionBubbleSection } from "../../features/answer/transcript/questionBubble";
import { buildAnswerBubbleSection } from "../../features/answer/bubble/answerBubble";
import { buildChatDetailsTextSection } from "../../features/answer/details/chatDetailsText";
import { buildReplyRatingChoicesSection } from "../../features/answer/reply-actions/replyRatingChoices";
import { buildGreyedChoiceSection } from "../../features/strategy/greyedChoiceStyle";
import { textPx } from "../textPx";

/*
 * The dock's scroll padding: Steam's own 80px scroll-padding-bottom on the Quick Access pane is switched off
 * while the focus is in the Main tab's bottom dock. Steam calls scrollIntoView (nearest) on whatever takes the
 * ring, so a strip button 7.8px above the pane's bottom edge (measured on the Deck) counted as 72.2px too low.
 * The dock is stuck to that edge and never comes nearer, so every press scrolled the answer behind it on by
 * another 72. The moment the focus leaves the dock the 80 is back, before the scroll onto an answer line is
 * worked out: a scroll into view reads the style anew.
 *
 * - `:focus-within`, not `:focus`: `:focus` stops matching while the page has lost the browser's focus. Not
 *   Steam's ring class: Steam moves it late, and the next answer line would be placed with the padding still off.
 * - Not a negative scroll margin on the buttons: the Deck's browser never shrinks a control below about one
 *   point, so that took the slide from 72 to 53 and no further (measured).
 * - The screenshot picker's pictures get the 80 back as a margin of their own. The picker is taller than the
 *   pane, so its scroll is a real one, and a picture flush with the edge would lose the ring drawn around it.
 *   Theirs alone: the chip that offers a new screenshot starts with a picture too, but sits in the stuck row.
 */

/**
 * In: nothing — every value here is a fixed string or read from a CSS
 * variable that some other part of the plugin sets.
 * Out: a block of CSS text — the largest one this plugin builds.
 * Can go wrong: this function itself cannot fail, but several rules
 * inside it exist only to win a specificity fight with another rule
 * elsewhere in the stylesheet (each one says so in its own comment) — a
 * change to the order sections are combined in, in bonsaiScopeStylesheet.ts,
 * could quietly flip one of those fights.
 *
 * 1. The shared glass-panel background and border, plus the pulsing glow
 *    the Ask box gets while a question is mid-flight.
 * 2. Formatting for the text inside an answer: paragraphs, lists, quotes,
 *    links, inline code, and fenced code blocks.
 * 3. The question bubble: right-aligned, its own background, and the
 *    small Retry icon tucked into its bottom-left corner — positioned by
 *    hand rather than reserving space in the layout, so a short question
 *    is not left with an empty gap beside it.
 * 4. The answer bubble: its glass background, the pulsing border and
 *    blinking-cursor look while text is still streaming in, and the
 *    dashed "waiting on a code block to finish" chip.
 * 5. The Copy icon tucked into an answer's bottom-right corner, drawn as
 *    a sibling of the bubble rather than nested inside it (explained
 *    inline — nesting it caused the D-pad to bounce between the icon and
 *    the last line of text), plus the trick that keeps the answer's very
 *    last line of text from running underneath it.
 * 6. Each answer section's own D-pad outline, used when stepping through
 *    a long answer piece by piece.
 * 7. The row of buttons under an answer (retry, copy feedback, and so
 *    on) and the "Show details" hairline divider.
 * 8. The Main tab's bottom dock — the suggestion chips and Ask bar,
 *    pinned to the bottom of the screen by sticky positioning rather
 *    than simple bottom alignment, so a long conversation cannot push
 *    them off screen; plus the soft fade above it and two Deck-only
 *    spacing fixes noted inline.
 * 9. The "N earlier" pill that stands in for archived older turns, and
 *    the empty-conversation placeholder shown on a brand new chat.
 */
export function buildSection6Section(): string {
  return `
/* ==========================================================================
           6. GLASS PANELS & UI THEMING
           Applies frosted glass effects and borders to standard panels.
           ========================================================================== */
        .bonsai-scope .bonsai-glass-panel,
        .bonsai-scope .bonsai-preset-glass {
          -webkit-backdrop-filter: blur(10px);
          backdrop-filter: blur(10px);
          box-sizing: border-box;
        }

        .bonsai-scope .bonsai-glass-panel {
          background: rgba(18, 26, 34, 0.25) !important;
          border: 1px solid rgba(255, 255, 255, 0.07) !important;
        }

        @keyframes bonsai-ask-input-breathe {
          0%, 100% {
            border-color: var(--bonsai-ask-breathe-low, rgba(74, 222, 128, 0.28));
            box-shadow: 0 0 0 0 var(--bonsai-ask-glow-low, rgba(74, 222, 128, 0.05));
          }
          50% {
            border-color: var(--bonsai-ask-breathe-high, rgba(74, 222, 128, 0.72));
            box-shadow: 0 0 10px 2px var(--bonsai-ask-glow-high, rgba(74, 222, 128, 0.16));
          }
        }
        .bonsai-scope .bonsai-unified-input-host.bonsai-unified-input--asking.bonsai-glass-panel,
        .bonsai-scope .bonsai-unified-input-host.bonsai-unified-input--capturing.bonsai-glass-panel {
          animation: bonsai-ask-input-breathe 3.4s ease-in-out infinite;
        }
        /* While the answer's text is arriving, the glow holds steady -- the look reduced motion
           gets -- and breathes again for the next question's thinking. Measured on the Deck:
           this breathing and the answer bubble's pulse cost the panel about 5 frames a
           second while an answer streamed in, and nothing while the model was only thinking. */
        .bonsai-scope .bonsai-main-tab-dock--answer-arriving .bonsai-unified-input-host.bonsai-unified-input--asking.bonsai-glass-panel {
          animation: none;
          border-color: var(--bonsai-ask-breathe-high, var(--bonsai-ask-mode-accent, #4ade80)) !important;
          box-shadow: 0 0 0 1px var(--bonsai-ask-glow-high, rgba(74, 222, 128, 0.2));
        }
        @media (prefers-reduced-motion: reduce) {
          .bonsai-scope .bonsai-unified-input-host.bonsai-unified-input--asking.bonsai-glass-panel,
          .bonsai-scope .bonsai-unified-input-host.bonsai-unified-input--capturing.bonsai-glass-panel {
            animation: none;
            border-color: var(--bonsai-ask-breathe-high, var(--bonsai-ask-mode-accent, #4ade80)) !important;
            box-shadow: 0 0 0 1px var(--bonsai-ask-glow-high, rgba(74, 222, 128, 0.2));
          }
        }

        /* The chip should read as a pressable thing, not a flat
           label. A gradient (lighter at the top, darker at the bottom) plus a hairline on the top
           edge and a soft shadow underneath give it the "raised button" cue the flat 22 percent
           fill never had. The help chip and the agent chip below keep their own background and
           border for their own colour, but neither sets box-shadow, so this rule's hairline and
           shadow still reach them — they sit level with the other chips. */
        .bonsai-scope .bonsai-preset-glass {
          background: linear-gradient(180deg, rgba(56, 70, 84, 0.5) 0%, rgba(16, 22, 30, 0.55) 100%) !important;
          border: 1px solid rgba(255, 255, 255, 0.10) !important;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.10),
            0 2px 3px rgba(0, 0, 0, 0.4) !important;
        }

        .bonsai-scope button.bonsai-preset-help-chip.bonsai-preset-glass {
          background: linear-gradient(
            180deg,
            rgba(46, 135, 83, 0.28) 0%,
            rgba(18, 52, 34, 0.48) 100%
          ) !important;
          border: 1px solid var(--bonsai-ui-accent-main, rgba(46, 135, 83, 0.65)) !important;
          color: #dff5ea !important;
        }

        /* The agent chip keeps its own orange ring and glow, and gains the raised look with them.
           The hairline and drop shadow from the rule above are written out again
           here because box-shadow replaces the whole list rather than adding to it. */
        .bonsai-scope button.bonsai-preset-glass.bonsai-pyro-inject-chip {
          border: 2px solid rgba(255, 107, 53, 0.92) !important;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.10),
            0 0 0 1px rgba(160, 45, 28, 0.5),
            0 0 12px rgba(255, 85, 40, 0.38),
            0 2px 3px rgba(0, 0, 0, 0.4) !important;
          background: rgba(38, 22, 18, 0.38) !important;
          color: #f0ddd6 !important;
        }

        /* Font size must match the real field's own text (UNIFIED_TEXT_FONT_PX, section-5.ts). A
           hard-coded 10px, with the caret beside it inheriting the overlay's 12px, made the
           placeholder measurably smaller than the caret it sits next to, so the two could
           never line up. */
        .bonsai-scope .bonsai-unified-input-strategy-placeholder {
          font-style: italic;
          font-size: ${textPx(UNIFIED_TEXT_FONT_PX)};
          opacity: 0.45;
        }

${buildAnswerMarkdownFormattingSection()}
        /*
          Main-tab AIM-style transcript: column shell + bubbles. Overrides broad PanelSectionRow
          child width where needed so player bubbles stay right-aligned (fit-content) without QAM bleed.
        */
        .bonsai-scope .bonsai-chat-main-column {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          box-sizing: border-box !important;
          margin-top: ${BONSAI_CHAT_INPUT_TO_TRANSCRIPT_GAP_PX}px !important;
        }
        .bonsai-scope .bonsai-chat-status-line {
          margin-top: 8px !important;
          margin-bottom: 4px !important;
        }
        .bonsai-scope .bonsai-chat-transcript {
          display: flex !important;
          flex-direction: column !important;
          align-items: stretch !important;
          gap: 8px !important;
          min-width: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
          box-sizing: border-box !important;
          padding: 0 6px 0 4px !important;
        }
        .bonsai-scope .bonsai-chat-turn-row {
          display: flex !important;
          flex-direction: column !important;
          align-items: stretch !important;
          gap: 6px !important;
          min-width: 0 !important;
          width: 100% !important;
          box-sizing: border-box !important;
        }
${buildQuestionBubbleSection()}
${buildAnswerBubbleSection()}
${buildChatDetailsTextSection()}
        .bonsai-scope button.bonsai-chat-next-message {
          display: block !important;
          width: fit-content !important;
          max-width: min(88%, 260px) !important;
          margin-left: auto !important;
          align-self: flex-end !important;
          padding: 6px 12px !important;
          border-radius: 10px !important;
          font-size: ${textPx(11)} !important;
          font-weight: 600 !important;
          cursor: pointer !important;
          border: 1px solid rgba(110, 150, 200, 0.38) !important;
          background: linear-gradient(
            180deg,
            rgba(26, 42, 62, 0.82) 0%,
            rgba(18, 28, 42, 0.88) 100%
          ) !important;
          color: #c8daf0 !important;
        }
        .bonsai-scope button.bonsai-chat-secondary-btn,
        .bonsai-scope button.bonsai-chat-secondary-btn.DialogButton {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 8px !important;
          width: fit-content !important;
          min-height: 32px !important;
          padding: 6px 12px !important;
          border-radius: 8px !important;
          font-size: ${textPx(12)} !important;
          font-weight: 600 !important;
          cursor: pointer !important;
          border: 1px solid rgba(110, 150, 200, 0.38) !important;
          background: linear-gradient(
            180deg,
            rgba(26, 42, 62, 0.82) 0%,
            rgba(18, 28, 42, 0.88) 100%
          ) !important;
          color: #c8daf0 !important;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
        }
        .bonsai-scope button.bonsai-chat-secondary-btn > div,
        .bonsai-scope button.bonsai-chat-secondary-btn > span {
          display: inline-flex !important;
          align-items: center !important;
          gap: 8px !important;
          border: none !important;
          background: none !important;
          box-shadow: none !important;
          padding: 0 !important;
          min-height: auto !important;
          width: auto !important;
          border-radius: 0 !important;
          font: inherit !important;
          color: inherit !important;
        }
        .bonsai-scope button.bonsai-chat-secondary-btn:disabled {
          opacity: 0.45 !important;
          cursor: default !important;
        }
${buildGreyedChoiceSection()}
        .bonsai-scope button.bonsai-chat-secondary-btn--selected {
          border-color: var(--bonsai-chat-ai-bubble-border, rgba(46, 135, 83, 0.55)) !important;
          color: #dce8f4 !important;
        }
        /*
         * "Ask anyway" / "Open the AI tab" at the foot of the warning's own bubble. A thin line in
         * the bubble's own edge colour, then the small
         * button above at about half its fill, so the bubble's colour (the character's accent) shows through. The
         * line is the edge colour at a little over half its strength; a 1 px layer at that opacity draws it
         * from the same variable for every accent. Sizes: the foot 41 px (8 above the line, 8
         * under it, the 32 px button), the button 95 px wide for "Ask anyway". Steam's white ring for this button is
         * the chat's small-button ring (gamepadFocusRing.ts); it reaches 5 px past the button and the bubble's
         * padding (8 px) keeps it whole.
         */
        .bonsai-scope .bonsai-answer-foot {
          position: relative !important;
          display: flex !important;
          margin-top: 8px !important;
          padding-top: 8px !important;
        }
        .bonsai-scope .bonsai-answer-foot::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 1px;
          background: var(--bonsai-chat-ai-bubble-border, rgba(46, 135, 83, 0.48));
          opacity: 0.52;
          pointer-events: none;
        }
        .bonsai-scope button.bonsai-chat-secondary-btn.bonsai-chat-secondary-btn--soft,
        .bonsai-scope button.bonsai-chat-secondary-btn.bonsai-chat-secondary-btn--soft.DialogButton {
          justify-content: flex-start !important;
          border-color: rgba(150, 178, 214, 0.34) !important;
          background: linear-gradient(
            180deg,
            rgba(26, 42, 62, 0.42) 0%,
            rgba(18, 28, 42, 0.5) 100%
          ) !important;
          color: #d4e2f2 !important;
        }
        /* Only at rest: the ring's own shadow must win while the D-pad is on it. */
        .bonsai-scope button.bonsai-chat-secondary-btn--soft:not(.gpfocus):not(:focus-visible) {
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
        }
        /* The turning ring beside "Asking…". Named through the button so it beats the rule above that strips every
           span inside this button of its border and size. */
        .bonsai-scope button.bonsai-chat-secondary-btn > span.bonsai-answer-foot__spin {
          display: inline-block !important;
          flex: none !important;
          width: 10px !important;
          height: 10px !important;
          min-height: 10px !important;
          box-sizing: border-box !important;
          border-radius: 50% !important;
          border: 2px solid rgba(212, 226, 242, 0.25) !important;
          border-top-color: #d4e2f2 !important;
          animation: bonsai-answer-foot-spin 0.8s linear infinite;
        }
        @keyframes bonsai-answer-foot-spin {
          to { transform: rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .bonsai-scope button.bonsai-chat-secondary-btn > span.bonsai-answer-foot__spin {
            animation: none;
          }
        }
        /* Half an answer with no details has nothing in this row: no gap for it either. */
        .bonsai-scope .bonsai-chat-reply-actions:empty { display: none !important; }
        .bonsai-scope .bonsai-chat-reply-actions {
          margin-top: 10px !important;
          /* 92%, matching the answer bubble above it and the question bubble above that, so the
             details line below shares their left and right edge instead of sitting 4% inside them
             (design-language.md rule 3). The buttons are fit-content and left-aligned, so
             only the full-width line and the chip row's wrap point notice. */
          max-width: min(92%, 100%) !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: flex-start !important;
          gap: 8px !important;
        }
        .bonsai-scope .bonsai-chat-reply-actions-row {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: wrap !important;
          align-items: flex-start !important;
          gap: 8px !important;
          width: 100% !important;
        }
${buildReplyRatingChoicesSection()}
        .bonsai-scope .bonsai-chat-reply-actions-row--utility {
          flex-wrap: nowrap !important;
        }
        .bonsai-scope .bonsai-chat-reply-actions-row--utility button.bonsai-chat-secondary-btn {
          flex: 0 1 auto !important;
          white-space: nowrap !important;
          max-width: none !important;
        }
        /*
         * Show details, as a line across the reply rather than a button in the row.
         *
         * Same shape as the collapsed-history row above: a label centred on a hairline. The
         * difference is a rule on both sides. The hairline stays a raw 1px — hairlines are
         * never scaled (design-tokens.md).
         */
        .bonsai-scope .bonsai-chat-details-divider {
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          gap: 8px !important;
          width: 100% !important;
          box-sizing: border-box !important;
          margin: 4px 0 2px !important;
          cursor: pointer !important;
          outline: none !important;
        }
        .bonsai-scope .bonsai-chat-details-divider-rule {
          flex: 1;
          height: 1px;
          background: rgba(255, 255, 255, 0.09);
        }
        .bonsai-scope .bonsai-chat-details-divider-label {
          font-size: ${textPx(10)};
          font-weight: 600;
          letter-spacing: 0.04em;
          color: #9fb7d5;
          white-space: nowrap;
          padding: 0 2px;
        }
        /*
         * Brightens when the D-pad ring is on it. Keyed off Steam's own focus class as well as
         * :focus-within, the way the Ask row's Clear button is — on the Deck you arrive here with
         * the D-pad, never a pointer, and :focus alone does not fire.
         */
        .bonsai-scope .bonsai-chat-details-divider.gpfocus .bonsai-chat-details-divider-label,
        .bonsai-scope .bonsai-chat-details-divider:focus-within .bonsai-chat-details-divider-label {
          color: #e8eef5;
        }
        .bonsai-scope .bonsai-chat-details-divider.gpfocus .bonsai-chat-details-divider-rule,
        .bonsai-scope .bonsai-chat-details-divider:focus-within .bonsai-chat-details-divider-rule {
          background: rgba(255, 255, 255, 0.28);
        }
        /* The standard white ring, never the character colour (design-tokens.md). */
        .bonsai-scope .bonsai-chat-details-divider.gpfocus,
        .bonsai-scope .bonsai-chat-details-divider:focus-visible {
          outline: 2px solid rgba(255, 255, 255, 0.9) !important;
          outline-offset: 2px !important;
          border-radius: 4px !important;
        }
        .bonsai-scope .bonsai-chat-details-divider--disabled {
          opacity: 0.45 !important;
          cursor: default !important;
        }
        /*
         * The model's own thinking while it works, in place of the stock waiting phrase.
         *
         * Ordinary wrapping text, line breaks kept, rather than one-line sentences cut with an
         * ellipsis. Small, dim and italic, with tight line spacing, and six lines tall: six 9px
         * lines at 1.15 take 62px, where six lines of 12px text took 101px. The newest line sits
         * at the bottom: flex-end
         * pushes older lines up and out of the top as the model writes, instead of pushing the
         * newest down behind the question box -- the visible chat above it is small on the
         * built-in screen. The height is exactly six lines plus the padding, so no half line ever
         * shows at the top. The block goes the moment the answer starts.
         *
         * The left rule stays a raw 2px. It is a hairline, and hairlines are never scaled
         * (design-tokens.md).
         */
        .bonsai-scope .bonsai-chat-reasoning-live {
          display: flex !important;
          flex-direction: column !important;
          justify-content: flex-end !important;
          width: 100% !important;
          box-sizing: border-box !important;
          max-height: calc(6 * 1.15em + 4px) !important;
          overflow: hidden !important;
          padding: 2px 4px 2px 8px !important;
          border-left: 2px solid rgba(159, 183, 213, 0.4) !important;
          margin-bottom: 8px !important;
          min-width: 0 !important;
          font-size: ${textPx(9)} !important;
          font-style: italic !important;
          line-height: 1.15 !important;
          color: rgba(180, 198, 217, 0.6) !important;
          white-space: pre-wrap !important;
          overflow-wrap: anywhere !important;
        }
        /*
         * The whole thinking, once the fold row above it has been opened. The answer chunk's own
         * dark surface, so it reads as a quieter neighbour of the answer rather than a second
         * answer. Line breaks are kept as the model wrote them, and nothing inside is masked.
         */
        .bonsai-scope .bonsai-chat-reasoning-block {
          width: 100% !important;
          box-sizing: border-box !important;
          background: rgba(18, 26, 34, 0.28) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          border-radius: 6px !important;
          padding: 8px !important;
          margin-bottom: 6px !important;
          font-size: ${textPx(11)} !important;
          line-height: 1.4 !important;
          color: #9fb7d5 !important;
          white-space: pre-wrap !important;
          overflow-wrap: anywhere !important;
        }
        @keyframes bonsai-thinking-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .bonsai-scope .bonsai-thinking-spinner {
          animation: bonsai-thinking-spin 0.9s linear infinite !important;
          transform-origin: center center !important;
        }
        .bonsai-scope .bonsai-chat-feedback-row__label {
          font-size: ${textPx(11)} !important;
          color: #9fb7d5 !important;
          line-height: 1.35 !important;
        }
        .bonsai-scope .bonsai-chat-feedback-row--rated {
          color: #8fa6bd !important;
          font-style: italic !important;
        }
        /*
          Main tab bottom dock. The column stretches to the scroll viewport's bottom edge
          (min-height measured by useMainTabColumnFill — the offset to the viewport crosses
          hashed Steam wrappers, so it cannot be a CSS constant) and the dock's margin-top: auto
          pins presets + Ask bar to the bottom. With a long transcript the column
          outgrows the min-height and the dock scrolls in flow, exactly as before.
        */
        .bonsai-scope .bonsai-main-tab-column {
          display: flex;
          flex-direction: column;
          width: 100%;
          max-width: 100%;
          min-width: 0;
          box-sizing: border-box;
          min-height: var(--bonsai-main-column-min-height, auto);
        }
        /*
          Sticky, not merely bottom-aligned. margin-top: auto parks the dock at the bottom while
          the transcript is short, but a long one simply pushed it past the fold — measured
          with a single answer on screen, scrollHeight 957 against a 667 viewport, so
          the Ask bar and the context line were both off screen. Sticking it to the scrollport's
          bottom edge keeps the input reachable no matter how long the thread grows, as the design
          draws it.

          It needs its own surface because nothing above it is opaque: the scroll container, the
          scope and the QAM pane all compute to rgba(0,0,0,0) and the panel's colour comes from
          Steam's chrome further up, so without this the transcript would scroll through the dock.
        */
        .bonsai-scope .bonsai-main-tab-dock {
          display: flex;
          flex-direction: column;
          margin-top: auto;
          position: sticky;
          bottom: 0;
          z-index: 2;
          width: 100%;
          max-width: 100%;
          min-width: 0;
          box-sizing: border-box;
          background: rgba(18, 26, 34, 0.92);
          -webkit-backdrop-filter: blur(10px);
          backdrop-filter: blur(10px);
          border-top: 1px solid rgba(255, 255, 255, 0.06);
        }
        /*
          A short fade above the dock, so a reply that continues below it visibly passes UNDER the
          chips instead of being sliced off at a hard edge. The dock covers 245px of a 616px pane
          (measured), which is a large share of the reading area to hide behind an edge
          that looks like the end of the text. The fade says "there is more, keep scrolling"
          without costing a row. The real cure is a shorter dock.

          Absolute against the dock, which is positioned (sticky), and bottom: 100% puts it just
          above the dock's own top edge rather than over its first row.
        */
        .bonsai-scope .bonsai-main-tab-dock::before {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: 100%;
          height: 18px;
          pointer-events: none;
          background: linear-gradient(180deg, rgba(18, 26, 34, 0) 0%, rgba(18, 26, 34, 0.85) 100%);
        }

        /*
          Steam's scroll container carries padding-bottom: 40px (measured on the device).
          Sticky pins to a scrollport's CONTENT box, not its padding box, so bottom: 0 parked the
          dock 40px short of the panel's bottom edge - leaving exactly the dead strip at the bottom
          that the dock was added to remove. Zeroing it costs no height (box-sizing is border-box,
          and the element's height is pinned by --bonsai-tab-body-height either way); the 40px moves
          from padding into the content box, so the transcript gets it.

          Scoped by :has to the one tab that deliberately owns its bottom edge. Every other tab
          keeps Steam's breathing room, because nothing has measured what removing it does there.
          Lifting it panel-wide belongs to the vertical-space goal as its own measured change, not
          as a side effect of this one.
        */
        .bonsai-scope .bonsai-decky-tabs-root [class*="TabContentsScroll"]:has(.bonsai-main-tab-dock) {
          padding-bottom: 0 !important;
        }
        .bonsai-scope .bonsai-decky-tabs-root [class*="TabContentsScroll"]:has(.bonsai-main-tab-dock:focus-within) {
          scroll-padding-bottom: 0 !important; /* why: "The dock's scroll padding", at the top of this file */
        }
        .bonsai-scope .bonsai-main-tab-dock .bonsai-shot-picker-picture {
          scroll-margin-bottom: 80px;
        }
        /*
          Decky's PanelSection reserves 24px under itself. On a slot whose content overflows this
          is invisible - the dock is sticky and pins to the scrollport edge regardless. On the [+]
          slot, whose transcript is one line of placeholder, nothing overflows, so the dock sits at
          its flow position and that 24px showed as dead space under the context line: a gap that
          appeared on the new-chat screen and on no other. Measured on the device: 24px.
          Same treatment and same scope as the padding above - Main only, by way of the dock.
        */
        .bonsai-scope .bonsai-decky-tabs-root [class*="TabContentsScroll"] div:has(> .bonsai-main-tab-column) {
          margin-bottom: 0 !important;
        }

        /* Collapsed history: one "N earlier" pill standing in for the older archived turns. */
        .bonsai-scope .bonsai-chat-earlier-pill-row {
          display: flex;
          align-items: center;
          gap: 8px;
          opacity: 0.55;
          margin: 2px 0 6px;
        }
        .bonsai-scope .bonsai-chat-earlier-pill {
          font-size: ${textPx(10)};
          font-weight: 600;
          letter-spacing: 0.04em;
          color: rgba(200, 214, 230, 0.85);
          padding: 3px 10px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(18, 26, 34, 0.5);
          white-space: nowrap;
        }
        .bonsai-scope .bonsai-chat-earlier-rule {
          flex: 1;
          height: 1px;
          background: rgba(255, 255, 255, 0.09);
        }
        /* A day line under an opened "N earlier" ("Yesterday · 30"): the same line, a little brighter
           (opacity .9), with a chevron at the right end that shows
           whether the day is open. The opened "N earlier" line carries the chevron too. */
        .bonsai-scope .bonsai-chat-earlier-day-row {
          opacity: 0.9;
        }
        .bonsai-scope .bonsai-chat-earlier-chev {
          font-size: ${textPx(13)};
          line-height: 1;
          color: #8fa8c4;
        }
        /* "‹ ›" at the right end of the "N earlier" line when Left and Right flip the list between
           days and games. */
        .bonsai-scope .bonsai-chat-earlier-flip {
          font-size: ${textPx(10)};
          letter-spacing: 2px;
          color: #9ce7ff;
        }
        /* The game buttons of an open day that mixes games: right-aligned, wrapping when the names do not
           fit, 22px tall and 4px apart; the lit one filled. The count sits a little smaller beside
           the name. */
        .bonsai-scope .bonsai-chat-earlier-games {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 4px;
          padding: 2px 6px 4px;
        }
        .bonsai-scope .bonsai-chat-earlier-game {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          height: 22px;
          box-sizing: border-box;
          padding: 0 7px;
          border-radius: 11px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #9fb7d5;
          font-size: ${textPx(10)};
          white-space: nowrap;
        }
        .bonsai-scope .bonsai-chat-earlier-game-count {
          font-size: ${textPx(8.5)};
          color: #6b7c90;
        }
        .bonsai-scope .bonsai-chat-earlier-game--on {
          background: rgba(56, 189, 248, 0.2);
          border-color: #38bdf8;
          color: #fff;
        }
        .bonsai-scope .bonsai-chat-earlier-game--on .bonsai-chat-earlier-game-count {
          color: #dce6f2;
        }
        /* The small tag at the end of an older question in the opened list: its game while
           its day shows every game, its day when the list is grouped by game. The bubble becomes a row
           so the tag keeps its place after the question's own cut line. */
        .bonsai-scope .bonsai-chat-turn-row-header.bonsai-chat-turn-row-header--tagged {
          display: flex !important;
          align-items: baseline;
          gap: 4px;
        }
        .bonsai-scope .bonsai-chat-turn-row-header--tagged .bonsai-chat-turn-row-title {
          flex: 1 1 auto;
          min-width: 0;
        }
        .bonsai-scope .bonsai-chat-turn-row-tag {
          flex: none;
          font-size: ${textPx(8.5)};
          font-weight: 600;
          color: #6b7c90;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 3px;
          padding: 0 4px;
          white-space: nowrap;
        }

        /* Empty slot / create-position preview, directly under the slot row. */
        .bonsai-scope .bonsai-chat-empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 14px 0 6px;
        }
        .bonsai-scope .bonsai-chat-empty-logo {
          width: 52px;
          height: 52px;
          opacity: 0.16;
          filter: grayscale(1) brightness(1.7);
        }
        .bonsai-scope .bonsai-chat-empty-caption {
          font-style: italic;
          font-size: ${textPx(13)};
          line-height: 1.55;
          max-width: 210px;
          text-align: center;
          color: rgba(143, 168, 196, 0.5);
        }

        /*
         * Sum up this chat takes Clear's own quiet full-width look, at the top of the Session tab;
         * greyed out it is still a D-pad stop (measured on the Deck), so it keeps the white ring.
         */
        .bonsai-scope .bonsai-sumup-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          width: 100%;
          box-sizing: border-box;
          padding: 8px 0;
          border-radius: 6px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          background: transparent;
          color: #8fa8c4;
          font-size: ${textPx(11)};
          font-weight: 700;
          white-space: nowrap;
          cursor: pointer;
          outline: none;
        }
        .bonsai-scope .bonsai-sumup-btn--off {
          opacity: 0.45;
          cursor: default;
        }
        .bonsai-scope .bonsai-sumup-btn.gpfocus,
        .bonsai-scope .bonsai-sumup-btn:focus-visible {
          outline: 2px solid rgba(255, 255, 255, 0.9) !important;
          outline-offset: 2px !important;
          box-shadow: 0 0 0 5px rgba(255, 255, 255, 0.12);
          color: #dce8f4;
        }
        .bonsai-scope .bonsai-sumup-reason {
          font-size: ${textPx(11)};
          line-height: 1.4;
          color: #8fa8c4;
          padding: 0 2px;
        }
        /* The summary card: the chip ladder's own panel, with its edge in the session blue. */
        .bonsai-scope .bonsai-sumup-card {
          box-sizing: border-box;
          padding: 8px 10px;
          border-radius: 8px;
          border: 1px solid rgba(125, 211, 252, 0.3);
          background: rgba(14, 22, 32, 0.55);
          font-size: ${textPx(11)};
          line-height: 1.45;
          color: #dce8f4;
          outline: none;
        }
        .bonsai-scope .bonsai-sumup-card.gpfocus,
        .bonsai-scope .bonsai-sumup-card:focus-visible {
          outline: 2px solid rgba(255, 255, 255, 0.9) !important;
          outline-offset: 2px !important;
        }
        .bonsai-scope .bonsai-sumup-card-head {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          font-size: ${textPx(10)};
          font-weight: 700;
          letter-spacing: 0.03em;
          color: #9fb7d5;
          margin-bottom: 6px;
        }
        .bonsai-scope .bonsai-sumup-card-lines {
          margin: 0;
          padding-left: 14px;
        }
        .bonsai-scope .bonsai-sumup-card-lines li {
          margin: 0 0 3px;
        }
        /*
         * The card's text (its lines and footer) scrolls inside a fixed 190 points, about eleven lines on
         * Normal, so the whole card fits between the pane's top and the dock on both screens: at its
         * tallest (Large text, title line wrapped, the More below row) it is 265.35 points, and with the
         * reveal's 8 above and below, 281.35 of the 299 the Deck's own screen leaves (610 on a monitor).
         * The spoiler-chance line is part of the footer, inside these 190 points, so it leaves
         * the tallest card as it was: it lengthens only what scrolls, and a short card grows by its 17
         * points (one line at Normal) or 31 (two) until the 190 cap. Fixed points, never a share of the
         * screen. SessionSumUpSection.cardFit.test.tsx works it out again from these rules. Down and Up
         * scroll it (SessionSumUpSection.tsx).
         */
        .bonsai-scope .bonsai-sumup-card-text {
          max-height: 190px;
          overflow-y: auto;
          overflow-x: hidden;
        }
        /* The "More below" row under scrolling text: it stays, empty, at the end, so nothing moves. */
        .bonsai-scope .bonsai-sumup-card-more {
          height: 18px;
          line-height: 18px;
          font-size: ${textPx(10)};
          color: #8fa8c4;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
        }
        .bonsai-scope .bonsai-sumup-card-foot {
          margin-top: 6px;
          padding-top: 6px;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
          font-size: ${textPx(10)};
          line-height: 1.4;
          color: #8fa8c4;
        }
        /*
         * The summary's spoiler chance, the footer's first line:
         * the level's words in bold, in the level's own colour (medium is the plugin's warning yellow), then
         * the reason in the footer's muted blue.
         */
        .bonsai-scope .bonsai-sumup-card-chance { margin-bottom: 3px; }
        .bonsai-scope .bonsai-sumup-card-chance-level { font-weight: 700; }
        .bonsai-scope .bonsai-sumup-card-chance-level--low { color: #9fd8a8; }
        .bonsai-scope .bonsai-sumup-card-chance-level--med { color: #f2cf84; }
        .bonsai-scope .bonsai-sumup-card-chance-level--high { color: #ff9a8a; }
        /*
         * The note under the answer that came right after summing up: the waiting line's muted
         * blue, a squeeze icon in the session blue. A stop only on the newest answer.
         */
        .bonsai-scope .bonsai-chat-summary-note {
          display: flex;
          align-items: flex-start;
          gap: 6px;
          width: 92%;
          box-sizing: border-box;
          padding: 1px 2px;
          border-radius: 4px;
          font-size: ${textPx(11)};
          line-height: 1.35;
          color: #9fb7d5;
          cursor: pointer;
          outline: none;
        }
        .bonsai-scope .bonsai-chat-summary-note--older {
          cursor: default;
        }
        .bonsai-scope .bonsai-chat-summary-note-icon {
          flex: 0 0 auto;
          margin-top: 1px;
          color: #9ce7ff;
          opacity: 0.8;
        }
        .bonsai-scope .bonsai-chat-summary-note.gpfocus,
        .bonsai-scope .bonsai-chat-summary-note:focus-visible {
          outline: 2px solid rgba(255, 255, 255, 0.9) !important;
          outline-offset: 2px !important;
          color: #dce8f4;
        }
        /* Summing up failed or ran out of time: the slow-answer line's warning yellow. */
        .bonsai-scope .bonsai-chat-summary-warn {
          color: #f2cf84;
          font-size: ${textPx(12)};
          line-height: 1.35;
          margin: 8px 0 4px;
        }

        `;
}
