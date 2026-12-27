/**
 * Title: The look of the AI models box and its table
 *
 * Purpose: The entire look of the Pull Models popup: the table listing every downloadable AI model, its
 * filter strip (through pullModelsStripStylesheet.ts), and its buttons, plus the measures its list is laid out by (the row gap, the row padding and
 * the column tracks, which a test reads back to check the list still fits). A small on-screen debug overlay's
 * rules are added at the very end.
 *
 *     ┌─ AI models box ──────────────────────────────────────────┐
 *     │ [filter strip: two switches, the words, the count]       │
 *     │ Try order for [Text][Pictures]   (only with a host)      │
 *     │ pull│model      │size│Good for│Deck fit│Try│del         │
 *     │  ★  │llama3 FOSS│4 GB│Chat    │★★★     │1▲▼│ X          │  <- the table
 *     └──────────────────────────────────────────────────────────┘
 *
 * Used for: the plugin's own stylesheet (styles/bonsaiScopeStylesheet.ts) and the bundle every popup carries
 * (styles/modalPortalStylesheet.ts).
 *
 * Solves: Holds the models table's styles under a name that says what they are, apart from the white focus
 * ring and the popup bundle, which live in styles/.
 *
 * Does not: Draw the white focus ring (styles/gamepadFocusRing.ts) or gather the popup bundle.
 *
 * How it works: `buildPullModelsStylesheet()` returns, in file order, the colour variables, the popup's outer
 * shell and header, the filter strip (pullModelsStripStylesheet.ts), the model table itself (its header row
 * and each model's row of columns), the pull/install/delete buttons, and the debug overlay's rules (they
 * live in developer/debugOverlayStylesheet.ts).
 */
import { textPx } from "../../../styles/textPx";
import { TEXT_SCALE_VAR } from "../../../shared/text-size/chatTextSize";
import {
  BODY_LIFT_PX,
  BODY_RIGHT_PX,
  CELL_LEAN_PX,
  CELL_LINE_HEIGHT,
  LINE_GAP_PX,
  NOTE_LINE_PX,
  RING_REACH_PX,
  STEAM_TITLE_GAP_PX,
  STEAM_TITLE_PX,
  TITLE_WORDS_END_PX,
  TOOL_LINE_PX,
} from "./pullModelsBoxRoom";
import { buildPullModelsStripStylesheet } from "./pullModelsStripStylesheet";
import { buildDebugOverlayStylesheet } from "../../developer/debugOverlayStylesheet";


/**
 * The list under the filter strip: the box's content is 572.9 wide, the list's box 568.9. The list is the
 * box's whole width, so the Good for words and the size notes have room. pullModelsListLayout.test.ts reads the
 * tracks back and works the grid out.
 */
export const PULL_MODELS_ROW_GAP_PX = 4;
export const PULL_MODELS_ROW_PAD_X_PX = 4;
/** Left to right: Pull, Model, Size, Good for, Deck fit, Try (only with a host), Del. A number is fixed; [min, fr] shares the rest. */
export const PULL_MODELS_TRACKS = {
  pull: 26,
  model: [150, 2.4],
  size: 92,
  modes: [120, 1.8],
  fit: 56,
  try: 64,
  del: 24,
} as const;

function pullModelsGrid(withTry: boolean): string {
  const t = PULL_MODELS_TRACKS;
  const flex = ([min, fr]: readonly [number, number]) => `minmax(${min}px, ${fr}fr)`;
  const tracks = [`${t.pull}px`, flex(t.model), `${t.size}px`, flex(t.modes), `${t.fit}px`];
  if (withTry) tracks.push(`${t.try}px`);
  tracks.push(`${t.del}px`);
  return tracks.join(" ");
}

/** The place number's width and the gap after it: where the up arrow starts in the Try cell. */
const PLACE_NUM_PX = 14;
const PLACE_GAP_PX = 3;

/**
 * In: nothing.
 * Out: the CSS text for the whole Pull Models popup — the model table,
 * its filter chips, its buttons, and (tacked onto the very end) a small
 * debug overlay unrelated to the rest of the file.
 * Can go wrong: nothing — always returns the same fixed string.
 */
export function buildPullModelsStylesheet(): string {
  return `
        /* ==========================================================================
           9b. AI MODELS HUB -- the title line (ModelsHubTitleTools.tsx) and the body under it.
           Heights: pullModelsBoxRoom.ts.
           ========================================================================== */
        .bonsai-scope.bonsai-models-hub-shell {
          position: relative;
          display: flow-root;
        }
        /* Over Steam's title line, right of its "AI models". */
        .bonsai-scope .bonsai-models-hub-title-tools {
          position: absolute;
          top: -${STEAM_TITLE_PX + STEAM_TITLE_GAP_PX}px;
          left: ${TITLE_WORDS_END_PX}px;
          right: 4px;
          height: ${STEAM_TITLE_PX}px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .bonsai-scope .bonsai-models-hub-advanced-slot {
          flex: none;
          margin-left: auto;
        }
        .bonsai-scope .bonsai-models-hub-body {
          margin-top: -${BODY_LIFT_PX}px;
          margin-right: -${RING_REACH_PX - BODY_RIGHT_PX}px;
          margin-left: -${RING_REACH_PX}px;
          padding-right: ${RING_REACH_PX}px;
          padding-left: ${RING_REACH_PX}px;
        }
        .bonsai-scope .bonsai-models-hub-advanced-link {
          min-height: 22px !important;
          padding: 2px 8px !important;
          font-size: ${textPx(10)} !important;
          font-weight: 600 !important;
          border-radius: 4px !important;
          border: 1px solid rgba(255,255,255,0.14) !important;
          background: rgba(255,255,255,0.04) !important;
          color: #9ce7ff !important;
        }
        .bonsai-scope .bonsai-models-hub-advanced-link[aria-pressed="true"] {
          border-color: rgba(56,189,248,0.55) !important;
          background: rgba(56,189,248,0.18) !important;
          color: #e0f2fe !important;
        }

        /* ==========================================================================
           10. PULL MODELS MODAL (table)
           ========================================================================== */
        .bonsai-scope {
          --bonsai-pullmodels-delete-fg: #f87171;
          --bonsai-pullmodels-row-bg: rgba(12, 20, 30, 0.55);
          --bonsai-pullmodels-row-border: rgba(72, 98, 124, 0.35);
          --bonsai-pullmodels-accent: #9ce7ff;
        }
        /* On the Deck's own screen the list's window was 42.8 tall, 25.6 of it the column-header row, so a
           ringed 34.7 row was half cut on every row. The legend sits after the last model inside the list,
           and the open typed-name field is a 26 line like its Pull and "×" (Steam drew it 46). The list is
           210 tall, five whole rows (pullModelsBoxRoom.ts has the sum). */
        .bonsai-scope .bonsai-pullmodels-shell {
          display: flex;
          flex-direction: column;
          gap: ${LINE_GAP_PX}px;
          /* Room for the ring on whatever is flush with an edge: "chat", the switches. */
          padding-top: ${RING_REACH_PX}px;
          margin-right: -${RING_REACH_PX}px;
          margin-left: -${RING_REACH_PX}px;
          padding-right: ${RING_REACH_PX}px;
          padding-left: ${RING_REACH_PX}px;
          min-width: 0;
          /* Fill whatever the models popup's body gives us, instead of taking a share of the
             whole screen. A cap of min(48vh, 400px) gave 400px on an external 1080p monitor but
             only ~300px on the Deck's own 1280x800 panel (48vh is measured against the screen the
             Deck happens to be driving), which showed only two models before the list had to
             scroll. Measured on the device.
             The body above us is already a capped flex column and the list below us already has
             flex: 1 1 auto + min-height: 0 + overflow-y: auto, so filling the body keeps the
             counts, the name box and the filters still while only the list scrolls. */
          flex: 1 1 auto;
          min-height: 0;
          max-height: none;
          overflow: hidden;
          overflow-x: clip;
          text-align: left;
          box-sizing: border-box;
        }
        /* The count line: two lines of 15, beside the title or (with no hub) on top of the box. */
        .bonsai-scope .bonsai-pullmodels-header {
          flex: 0 1 auto;
          min-width: 0;
          font-size: ${textPx(11)};
          color: #b8cce0;
          text-align: left;
        }
        .bonsai-scope .bonsai-pullmodels-header-line {
          display: flex;
          gap: 14px;
          height: 15px;
          line-height: 15px;
          white-space: nowrap;
          overflow: hidden;
        }
        .bonsai-scope .bonsai-pullmodels-header-line:first-child {
          color: #8fa8c4;
        }
        .bonsai-scope .bonsai-pullmodels-header-line b {
          font-weight: 700;
          color: #fff;
        }
        .bonsai-scope .bonsai-pullmodels-header-line b.bonsai-pullmodels-header-unknown {
          color: #fbbf24;
        }
${buildPullModelsStripStylesheet()}
        /* After the last model, inside the list: it takes none of the window's room and never covers a row. */
        .bonsai-scope .bonsai-pullmodels-legend {
          flex: none;
          padding: 4px 2px 2px;
          font-size: ${textPx(9.5)};
          line-height: 1.3;
          color: #8fa8c4;
        }
        .bonsai-scope .bonsai-pullmodels-legend i {
          font-style: normal;
          color: #fbbf24;
        }
        .bonsai-scope .bonsai-pullmodels-more-note {
          font-size: ${textPx(10)};
          line-height: 1.35;
          color: #fbbf24;
          padding: 8px 6px 4px;
        }
        /* Under the size: why a row is marked (slow on a Deck, too big for this Deck). */
        .bonsai-scope .bonsai-pullmodels-size-note {
          display: block;
          font-style: normal;
          font-size: ${textPx(8)};
          line-height: 1.1;
          color: #fbbf24;
          white-space: nowrap;
        }
        .bonsai-scope .bonsai-pullmodels-size-note--big {
          color: #f87171;
          font-weight: 700;
        }
        .bonsai-scope .bonsai-pullmodels-custom-tag {
          flex-basis: 100%;
          min-width: 0;
        }
        .bonsai-scope .bonsai-pullmodels-chip {
          min-height: 24px !important;
          padding: 2px 8px !important;
          font-size: ${textPx(9)} !important;
          border-radius: 4px !important;
          border: 1px solid rgba(255,255,255,0.18) !important;
          background: rgba(255,255,255,0.06) !important;
          color: #dce8f4 !important;
        }
        .bonsai-scope .bonsai-pullmodels-chip--active {
          border-color: rgba(56,189,248,0.55) !important;
          background: rgba(56,189,248,0.18) !important;
          color: #e0f2fe !important;
        }
        .bonsai-scope .bonsai-pullmodels-chip--foss {
          border-color: rgba(74, 222, 128, 0.45) !important;
          color: #bbf7d0 !important;
        }
        .bonsai-scope .bonsai-pullmodels-license-cell {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }
        .bonsai-scope .bonsai-pullmodels-chip--foss-inline {
          align-self: flex-start;
          font-size: ${textPx(9)} !important;
          padding: 2px 6px !important;
          min-height: 17px !important;
          line-height: 1.2 !important;
        }
        .bonsai-scope .bonsai-pullmodels-list {
          flex: 1 1 auto;
          min-height: 0;
          overflow-y: auto;
          overflow-x: hidden;
          display: flex;
          flex-direction: column;
          gap: 6px;
          /* The red X sits 4 px from the edge and its ring reaches 5. */
          margin-right: -${RING_REACH_PX}px;
          padding-right: ${RING_REACH_PX}px;
        }
        .bonsai-scope .bonsai-pullmodels-group-title {
          font-size: ${textPx(10)};
          font-weight: 700;
          letter-spacing: 0.04em;
          color: #8fa8c4;
          /* 16 in all on every Text size: two headings can be in the window at once, and four rows must still fit. */
          line-height: 13px;
          margin: 2px 0 1px;
          text-transform: uppercase;
        }
        .bonsai-scope .bonsai-pullmodels-table {
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
          max-width: 100%;
        }
        .bonsai-scope .bonsai-pullmodels-table-row {
          display: grid;
          grid-template-columns: ${pullModelsGrid(false)};
          gap: ${PULL_MODELS_ROW_GAP_PX}px;
          align-items: center;
          padding: 5px ${PULL_MODELS_ROW_PAD_X_PX}px;
          border-bottom: 1px solid rgba(72, 98, 124, 0.22);
          box-sizing: border-box;
          width: 100%;
          max-width: 100%;
        }
        /* Fully opaque, in Steam's own box colour: at 96% the rows scrolling under it showed through
           (PullModelsModal.listLook.test.tsx checks it). */
        .bonsai-scope .bonsai-pullmodels-table-row--head {
          position: sticky;
          top: 0;
          z-index: 1;
          background: rgb(14, 20, 27);
          border-bottom: 1px solid rgba(72, 98, 124, 0.45);
          font-size: ${textPx(10)};
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: #8fa8c4;
          padding-top: 5px;
          padding-bottom: 7px;
        }
        /* The column names keep one height on every Text size. */
        .bonsai-scope .bonsai-pullmodels-table-row--head .bonsai-pullmodels-col {
          line-height: 13px;
        }
        .bonsai-scope .bonsai-pullmodels-table-row--data {
          background: var(--bonsai-pullmodels-row-bg);
        }
        /* The sticky header row above covers the top 26 px of the list, but a browser's scroll-into-view
           counts that strip as free space. Asking for 32 px of margin above each button keeps the whole
           row (the button plus its 5 px of padding) clear of the header when the ring lands on it. */
        .bonsai-scope .bonsai-pullmodels-table-row--data .bonsai-pullmodels-slot,
        .bonsai-scope .bonsai-pullmodels-table-row--data .bonsai-pullmodels-delete-btn {
          scroll-margin-top: 32px;
        }
        .bonsai-scope .bonsai-pullmodels-table-row--data:nth-child(even) {
          background: rgba(12, 20, 30, 0.72);
        }
        .bonsai-scope .bonsai-pullmodels-table-row--stretch {
          border-left: 2px solid rgba(251, 146, 60, 0.55);
        }
        /* A model outside the licence setting is dimmed, not hidden: its words fade, its buttons do not. */
        .bonsai-scope .bonsai-pullmodels-table-row--dim .bonsai-pullmodels-tag-name,
        .bonsai-scope .bonsai-pullmodels-table-row--dim .bonsai-pullmodels-col--size,
        .bonsai-scope .bonsai-pullmodels-table-row--dim .bonsai-pullmodels-col--modes,
        .bonsai-scope .bonsai-pullmodels-table-row--dim .bonsai-pullmodels-col--stars {
          opacity: 0.5;
        }
        .bonsai-scope .bonsai-pullmodels-table-row--big {
          border-left: 2px solid rgba(248, 113, 113, 0.7);
        }
        .bonsai-scope .bonsai-pullmodels-table-row--installed {
          border-left: 2px solid rgba(156, 231, 255, 0.45);
        }
        /* The try-order column (PullModelsTryOrder.tsx): one more track before Del, exactly the place
           number (14) and two 22 px buttons with their 3 px gaps. Only when the box was given a host. */
        .bonsai-scope .bonsai-pullmodels-table--try .bonsai-pullmodels-table-row {
          grid-template-columns: ${pullModelsGrid(true)};
        }
        .bonsai-scope .bonsai-pullmodels-col--try {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: ${PLACE_GAP_PX}px;
          overflow: visible;
        }
        .bonsai-scope .bonsai-pullmodels-place-num {
          flex: none;
          width: ${PLACE_NUM_PX}px; /* two figures on Large are a hair wider: they may stick out, never push the buttons along */
          text-align: center;
          font-size: ${textPx(11)};
          font-weight: 700;
          color: #fcd34d;
        }
        .bonsai-scope .bonsai-pullmodels-place-none {
          min-width: 14px;
          text-align: center;
          color: #6b7c90;
        }
        .bonsai-scope .bonsai-pullmodels-place-btn {
          min-width: 22px !important;
          width: 22px !important;
          min-height: 22px !important;
          padding: 0 !important;
          font-size: ${textPx(10)} !important;
          scroll-margin-top: 32px;
        }
        .bonsai-scope .bonsai-pullmodels-col--try-skipped {
          position: relative;
        }
        /* "Skipped: too big": the model keeps its place but is passed over when someone asks. Under the stars and the
           number, at the row's foot, ending where the ring on the up arrow begins: under the arrows the ring covered
           part of it. It takes no height, so the row is as tall as its neighbours. */
        .bonsai-scope .bonsai-pullmodels-place-skipped {
          position: absolute;
          right: calc(100% - ${PLACE_NUM_PX + PLACE_GAP_PX - RING_REACH_PX}px);
          bottom: -4px;
          white-space: nowrap;
          font-size: ${textPx(8)};
          line-height: 1;
          color: #f2cf84;
        }
        .bonsai-scope .bonsai-pullmodels-place-btn[aria-disabled="true"] {
          opacity: 0.4;
        }
        /* The switch row and its quiet words, between the strip and the table: one line of tools tall, its words on
           two lines that fit inside it on every Text size. */
        .bonsai-scope .bonsai-pullmodels-tryorder {
          flex: none;
        }
        .bonsai-scope .bonsai-pullmodels-tryorder-row {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 6px;
          min-height: ${TOOL_LINE_PX}px;
        }
        .bonsai-scope .bonsai-pullmodels-tryorder-row .bonsai-pullmodels-chip {
          flex: none !important;
          height: ${TOOL_LINE_PX}px !important;
        }
        .bonsai-scope .bonsai-pullmodels-tryorder-label {
          flex: none;
          font-size: ${textPx(10)};
          color: #8fa8c4;
        }
        .bonsai-scope .bonsai-pullmodels-tryorder-saved,
        .bonsai-scope .bonsai-pullmodels-tryorder-note {
          flex: 1 1 0;
          min-width: 0;
          font-size: ${textPx(10)};
          line-height: ${NOTE_LINE_PX}px;
          color: #9fb7d5;
        }
        .bonsai-scope .bonsai-pullmodels-tryorder-end {
          padding: 8px 6px 0;
          font-size: ${textPx(10)};
          line-height: 1.35;
          color: #9fb7d5;
        }
        .bonsai-scope .bonsai-pullmodels-col {
          min-width: 0;
          max-width: 100%;
          font-size: ${textPx(10)};
          color: #dce8f4;
          line-height: 1.3;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .bonsai-scope .bonsai-pullmodels-col--pull {
          display: flex;
          align-items: center;
          justify-content: center;
        }
        /* A cell with buttons is as tall as they are (and Del as wide), so cutting off what sticks out took the ring
           with it; the row's own 5 px of padding is the ring's room. */
        .bonsai-scope .bonsai-pullmodels-table-row--data .bonsai-pullmodels-col--pull,
        .bonsai-scope .bonsai-pullmodels-table-row--data .bonsai-pullmodels-col--try,
        .bonsai-scope .bonsai-pullmodels-table-row--data .bonsai-pullmodels-col--del {
          overflow: visible;
        }
        /* At Large "PULL" is wider than its column. Its letters stand closer there (the other three sizes keep the
           header's 0.05em), and the little still over sticks out on both sides, into the row's padding and the gap
           before "MODEL", rather than being cut off. */
        .bonsai-scope .bonsai-pullmodels-table-row--head .bonsai-pullmodels-col--pull {
          overflow: visible;
          letter-spacing: min(0.05em, calc(0.5px - 3px * (var(${TEXT_SCALE_VAR}, 1) - 1)));
        }
        .bonsai-scope .bonsai-pullmodels-col--del {
          display: flex;
          align-items: center;
          justify-content: flex-end;
        }
        .bonsai-scope .bonsai-pullmodels-col--model {
          min-width: 0;
          overflow: hidden;
        }
        .bonsai-scope .bonsai-pullmodels-model-line {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          align-items: center;
          gap: 4px;
          width: 100%;
          min-width: 0;
        }
        .bonsai-scope .bonsai-pullmodels-tag-name {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 4px;
          overflow: hidden;
        }
        .bonsai-scope .bonsai-pullmodels-tag-name-text {
          min-width: 0;
          font-weight: 700;
          color: #f0f6fc;
          /* A name too long for one line takes two, inside the row's own 24 points: 25 less a point above and below. */
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          overflow: hidden;
          white-space: normal;
          overflow-wrap: anywhere;
          line-height: 12.5px;
          margin: -1px 0;
        }
        .bonsai-scope .bonsai-pullmodels-new-badge {
          flex-shrink: 0;
          font-size: ${textPx(8)};
          font-weight: 700;
          letter-spacing: 0.04em;
          padding: 1px 4px;
          border-radius: 3px;
          color: #0b1622;
          background: var(--bonsai-pullmodels-accent);
          white-space: nowrap;
        }
        /* A dimmed star's reason under the name: 13 + 11 is the row's 24-point buttons on every Text size, so the row
           is no taller and the ringed one scrolls into view whole. */
        .bonsai-scope .bonsai-pullmodels-name-two {
          display: block;
          min-width: 0;
          overflow: hidden;
        }
        /* With a reason under it the name keeps to one line: the two are the row's 24 points. */
        .bonsai-scope .bonsai-pullmodels-name-two .bonsai-pullmodels-tag-name-text {
          -webkit-line-clamp: 1;
          line-height: 13px;
          margin: 0;
        }
        .bonsai-scope .bonsai-pullmodels-name-two .bonsai-pullmodels-new-badge {
          line-height: 11px;
        }
        .bonsai-scope .bonsai-pullmodels-star-why {
          display: block;
          font-size: ${textPx(9)};
          line-height: 11px;
          font-weight: 400;
          color: #9fb7d5;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .bonsai-scope .bonsai-pullmodels-foss-slot {
          width: 48px;
          min-width: 48px;
          max-width: 48px;
          box-sizing: border-box;
          padding-right: 6px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          flex-shrink: 0;
        }
        /* The amber tags' slot: 48 px too, and as wide as the tag when a long word on Large needs more. The name beside it
           gives the difference, so no column moves. */
        .bonsai-scope .bonsai-pullmodels-foss-slot--words {
          width: auto;
          max-width: none;
          padding-right: 0;
        }
        /* Size in the smaller type so "10.4 GB" fits its narrow track on one line. */
        .bonsai-scope .bonsai-pullmodels-col--size {
          white-space: nowrap;
          font-size: ${textPx(9)};
        }
        /* Good for, plain words on up to two lines ("Chat · Pictures · Screen text ·" / "Strategy"): two lines
           stay inside the row's 24 px buttons, or at Large lean a point into its padding, so the row does not grow. */
        .bonsai-scope .bonsai-pullmodels-col--modes {
          font-size: ${textPx(9.5)};
          line-height: ${CELL_LINE_HEIGHT};
          white-space: normal;
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
        }
        .bonsai-scope .bonsai-pullmodels-table-row--data .bonsai-pullmodels-col--modes {
          margin: -${CELL_LEAN_PX}px 0;
        }
        /* "Not used. Allow it under Advanced.": words to read, so they do not fade with their dimmed row. */
        .bonsai-scope .bonsai-pullmodels-table-row--data .bonsai-pullmodels-col--modes.bonsai-pullmodels-col--unknown {
          opacity: 1;
        }
        .bonsai-scope .bonsai-pullmodels-table-row--head .bonsai-pullmodels-col--modes {
          font-size: ${textPx(9)};
        }
        .bonsai-scope .bonsai-pullmodels-col--rating {
          white-space: nowrap;
          font-size: ${textPx(8)};
          line-height: 1.2;
          text-align: center;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .bonsai-scope .bonsai-pullmodels-col--stars {
          color: #fcd34d;
          font-size: ${textPx(8)};
          letter-spacing: 0;
          white-space: nowrap;
          text-align: center;
          overflow: hidden;
          max-width: 100%;
        }
        .bonsai-scope .bonsai-pullmodels-col--muted {
          color: #9fb7d5;
        }
        .bonsai-scope .bonsai-pullmodels-chip--foss-inline {
          flex-shrink: 0;
          margin-right: 1px;
        }
        /* Every row that is not plain open source (Research only, Open weight, Not open, Unknown):
           the pill is amber, against the green FOSS one, on two lines, and as wide as its longest word needs. */
        .bonsai-scope .bonsai-pullmodels-chip--licence-name {
          border-color: rgba(251, 191, 36, 0.55) !important;
          color: #fde68a !important;
          white-space: normal;
          text-align: center;
          font-size: ${textPx(8)} !important;
          line-height: 1.1 !important;
          padding: 1px !important;
          min-height: 0 !important;
          width: min-content;
          min-width: 42px;
          box-sizing: border-box;
        }
        .bonsai-scope .bonsai-pullmodels-blurb {
          font-size: ${textPx(8)};
          color: #8fa8c4;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 100%;
        }
        .bonsai-scope .bonsai-pullmodels-table-row--data .bonsai-pullmodels-blurb {
          display: none;
        }
        .bonsai-scope .bonsai-pullmodels-installed-label {
          font-size: ${textPx(8)};
          font-weight: 700;
          letter-spacing: 0.06em;
          color: var(--bonsai-pullmodels-accent);
        }
        .bonsai-scope .bonsai-pullmodels-slot {
          width: 24px !important;
          min-width: 24px !important;
          min-height: 24px !important;
          padding: 0 !important;
          font-size: ${textPx(14)} !important;
          font-weight: 700 !important;
          font-family: monospace !important;
          border: 1px solid rgba(255,255,255,0.22) !important;
          background: rgba(0,0,0,0.28) !important;
          color: #c5d4e3 !important;
          border-radius: 3px !important;
        }
        .bonsai-scope .bonsai-pullmodels-slot--selected {
          border-color: rgba(56,189,248,0.65) !important;
          background: rgba(56,189,248,0.22) !important;
          color: #e0f2fe !important;
        }
        /* "?": this Deck's AI has not said yet whether the model is here, so there is no box to tick. */
        .bonsai-scope .bonsai-pullmodels-slot--unknown {
          border-color: transparent !important;
          background: transparent !important;
          color: #fbbf24 !important;
        }
        .bonsai-scope .bonsai-pullmodels-slot--installed,
        .bonsai-scope .bonsai-pullmodels-slot--installed.DialogButton {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          width: 24px !important;
          min-width: 24px !important;
          min-height: 24px !important;
          padding: 0 !important;
          margin: 0 !important;
          border: none !important;
          border-radius: 0 !important;
          background: transparent !important;
          box-shadow: none !important;
          color: var(--bonsai-pullmodels-accent) !important;
          font-size: ${textPx(14)} !important;
          font-weight: 700 !important;
        }
        /* "Use for Ask" pin -- installed rows repurpose the same slot button (no new column, no new
           focus stop; see PullModelsModal.tsx pinModelForAsk). Gold like the rating stars, not the
           installed cyan or the Expert/destructive red, so it reads as its own state. */
        .bonsai-scope .bonsai-pullmodels-slot--installed.bonsai-pullmodels-slot--pinned,
        .bonsai-scope .bonsai-pullmodels-slot--installed.bonsai-pullmodels-slot--pinned.DialogButton {
          color: #fcd34d !important;
        }
        /* A star the PC cannot use (whyStarIsOff in nextAskModel.ts). Its colour is see-through, not the button: opacity
           would fade the white ring with it. */
        .bonsai-scope .bonsai-pullmodels-slot--installed[aria-disabled="true"]:not([disabled]),
        .bonsai-scope .bonsai-pullmodels-slot--installed.DialogButton[aria-disabled="true"]:not([disabled]) {
          color: rgba(197, 212, 227, 0.35) !important;
        }
        .bonsai-scope .bonsai-pullmodels-slot--installed[disabled] {
          opacity: 0.5 !important;
        }
        .bonsai-scope .bonsai-pullmodels-delete-btn {
          width: 24px !important;
          min-width: 24px !important;
          min-height: 24px !important;
          padding: 0 !important;
          font-size: ${textPx(11)} !important;
          font-weight: 700 !important;
          color: var(--bonsai-pullmodels-delete-fg) !important;
          border: 1px solid rgba(248, 113, 113, 0.45) !important;
          background: rgba(48, 24, 26, 0.65) !important;
          border-radius: 3px !important;
        }
        .bonsai-scope .bonsai-pullmodels-delete-btn[disabled] {
          opacity: 0.4 !important;
          pointer-events: none !important;
        }
        .bonsai-scope .bonsai-pullmodels-empty {
          font-size: ${textPx(11)};
          color: #6b7c90;
          padding: 12px 0;
        }

${buildDebugOverlayStylesheet()}`;
}
