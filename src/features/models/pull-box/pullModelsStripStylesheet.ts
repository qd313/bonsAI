/**
 * Title: The AI models box's look above the list
 *
 * Purpose: The styles of everything between the box's title and its list that belongs to the filter strip: the two
 * switches and the model count, the word buttons, and the "Type a name" field with its Pull and "×".
 *
 * Used for: pullModelsStylesheet.ts (`buildPullModelsStylesheet`), which puts them into the models table's sheet; that sheet is
 * bundled into the one a popup carries (src/styles/modalPortalStylesheet.ts).
 *
 * Solves: keeps the strip, the one part of the box's styles that stands on its own, apart from pullModelsStylesheet.ts.
 *
 * Does not: style the list or the try-order line (pullModelsStylesheet.ts does) or the focus rings (src/styles/gamepadFocusRing.ts does).
 */
import { textPx } from "../../../styles/textPx";
import { LINE_GAP_PX, TOOL_LINE_PX } from "./pullModelsBoxRoom";

/** Out: the CSS text of the filter strip and its typed-name field; always the same. */
export function buildPullModelsStripStylesheet(): string {
  return `
        .bonsai-scope .bonsai-pullmodels-custom-tag-row {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 6px;
          width: 100%;
        }
        /* The row is a flex row at full width, but a flex child does not stretch unless told to,
           and Steam's DialogInput does not tell it to. Measured on the Deck: the row was 569px and
           the field inside it was 50px, so a model name
           you had just typed was almost entirely unreadable. min-width:0 as well, or the input's
           own intrinsic width stops it shrinking inside the row on a narrow dialog. */
        .bonsai-scope .bonsai-pullmodels-custom-tag-row .DialogInput_Wrapper,
        .bonsai-scope .bonsai-pullmodels-custom-tag-row .DialogInput,
        .bonsai-scope .bonsai-pullmodels-custom-tag-row input {
          flex: 1 1 auto !important;
          min-width: 0 !important;
          font-size: ${textPx(11)} !important;
          min-height: 26px !important;
        }
        /* Steam's text field pads its input and its own row; here it is one 26 line, no taller than Pull. */
        .bonsai-scope .bonsai-pullmodels-custom-tag-row [class*="gamepaddialog_Field"] {
          padding: 0 !important;
          margin: 0 !important;
          min-height: 0 !important;
        }
        .bonsai-scope .bonsai-pullmodels-custom-tag-row [class*="gamepaddialog_Field"]::after,
        .bonsai-scope .bonsai-pullmodels-custom-tag-row [class*="FieldLabel"] {
          display: none !important;
        }
        .bonsai-scope .bonsai-pullmodels-custom-tag-row input {
          height: 26px !important;
          padding: 0 8px !important;
          box-sizing: border-box !important;
        }
        .bonsai-scope .bonsai-pullmodels-custom-pull-btn {
          flex-shrink: 0 !important;
          min-height: 26px !important;
          padding: 2px 10px !important;
        }
        .bonsai-scope .bonsai-pullmodels-custom-pull-btn[disabled] {
          opacity: 0.45 !important;
        }
        .bonsai-scope .bonsai-pullmodels-custom-tag-hint {
          font-size: ${textPx(9)};
          color: #6b7c90;
          line-height: 1.3;
          margin-top: 3px;
        }
        /* The line for a community copy that is typed: amber, like its tag in the list. */
        .bonsai-scope .bonsai-pullmodels-custom-tag-hint--copy {
          color: #fde68a;
        }
        .bonsai-scope .bonsai-pullmodels-custom-tag-chip,
        .bonsai-scope .bonsai-pullmodels-custom-tag-close {
          flex-shrink: 0 !important;
          min-height: 24px !important;
        }
        /* The strip, the try-order switch and the list, top to bottom. The list
           takes what is left and scrolls on its own, so the strip above it never moves. */
        .bonsai-scope .bonsai-pullmodels-main {
          display: flex;
          flex-direction: column;
          gap: ${LINE_GAP_PX}px;
          flex: 1 1 auto;
          min-height: 0;
          min-width: 0;
        }
        .bonsai-scope .bonsai-pullmodels-strip {
          flex: none;
          display: flex;
          flex-direction: column;
          gap: ${LINE_GAP_PX}px;
        }
        /* One line: the switches as wide as their words, the folded words, the count at the right. */
        .bonsai-scope .bonsai-pullmodels-strip-switches {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 6px;
          height: ${TOOL_LINE_PX}px;
        }
        .bonsai-scope .bonsai-pullmodels-switch {
          flex: none !important;
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          gap: 8px !important;
          width: auto !important;
          min-width: 0 !important;
          height: ${TOOL_LINE_PX}px !important;
          min-height: ${TOOL_LINE_PX}px !important;
          padding: 0 8px !important;
          font-size: ${textPx(11)} !important;
          white-space: nowrap !important;
          color: #dcdedf !important;
          background: rgba(255,255,255,0.04) !important;
          border: 1px solid rgba(255,255,255,0.14) !important;
          border-radius: 4px !important;
        }
        /* Under the Kids lock: greyed, still a stop (board 25, tab 8). */
        .bonsai-scope .bonsai-pullmodels-switch[data-bonsai-kids-locked="true"] {
          opacity: 0.45;
        }
        .bonsai-scope .bonsai-pullmodels-switch-knob {
          position: relative;
          display: inline-block;
          flex: none;
          width: 26px;
          height: 14px;
          border-radius: 7px;
          background: #32373d;
        }
        .bonsai-scope .bonsai-pullmodels-switch-knob::after {
          content: "";
          position: absolute;
          top: 1px;
          left: 1px;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #fdfeff;
        }
        .bonsai-scope .bonsai-pullmodels-switch--on .bonsai-pullmodels-switch-knob {
          background: #1a9fff;
        }
        .bonsai-scope .bonsai-pullmodels-switch--on .bonsai-pullmodels-switch-knob::after {
          left: 13px;
        }
        /* Named with its line, so the general chip rule (later in the sheet) does not win over its size and padding. */
        .bonsai-scope .bonsai-pullmodels-strip-switches .bonsai-pullmodels-fold {
          flex: none !important;
          width: auto !important;
          min-width: 0 !important;
          height: ${TOOL_LINE_PX}px !important;
          padding: 2px 10px !important;
          font-size: ${textPx(9.5)} !important;
          white-space: nowrap !important;
        }
        .bonsai-scope .bonsai-pullmodels-strip-count {
          flex: none;
          margin-left: auto;
          font-size: ${textPx(11)};
          font-weight: 700;
          color: var(--bonsai-pullmodels-accent);
          padding: 0 2px;
          white-space: nowrap;
        }
        /* The words, then "Type a name", the starter set and the Suggested models: one wrapping line of pills. */
        .bonsai-scope .bonsai-pullmodels-find {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 4px;
          padding-top: 2px;
        }
        .bonsai-scope .bonsai-pullmodels-find-label {
          flex-basis: 100%;
          font-size: ${textPx(9.5)};
          color: #8fa8c4;
        }
        .bonsai-scope .bonsai-pullmodels-find-suggested {
          font-size: ${textPx(9.5)};
          color: #8fa8c4;
          padding: 0 2px;
        }
        .bonsai-scope .bonsai-pullmodels-word {
          min-width: 0 !important;
          height: 22px !important;
          min-height: 22px !important;
          padding: 0 9px !important;
          font-size: ${textPx(10.5)} !important;
          white-space: nowrap;
          border-radius: 11px !important;
          border: 1px solid rgba(255,255,255,0.16) !important;
          background: rgba(255,255,255,0.05) !important;
          color: #dce8f4 !important;
        }
        .bonsai-scope .bonsai-pullmodels-word--on {
          background: rgba(56,189,248,0.2) !important;
          border-color: rgba(56,189,248,0.65) !important;
          color: #fff !important;
          font-weight: 700;
        }
        .bonsai-scope .bonsai-pullmodels-word--more {
          color: var(--bonsai-pullmodels-accent) !important;
          border-style: dashed !important;
        }`;
}
