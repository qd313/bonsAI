/**
 * Title: Focus rings, popup style bundle, and the Pull Models table
 *
 * Purpose: A grab-bag file holding three things that each needed a home
 * and did not fit anywhere else:
 *   1. The white ring drawn around a button when the D-pad lands on it,
 *      shared by many separate buttons across the plugin (the AI
 *      character picker, the Ask bar, the models hub, and more).
 *   2. One small function that bundles every stylesheet a Steam popup
 *      needs into a single string, since a popup renders outside the
 *      plugin's normal styling and has to carry its own.
 *   3. The entire look of the Pull Models popup — the table listing every
 *      downloadable AI model, its filter chips, and its buttons — plus a
 *      small on-screen debug overlay tacked onto the very end of the file.
 *
 *     ┌─ AI models box ─────────────────────────────────────────┐
 *     │ ┌ filters column ┐ ┌ pull│model     │size│modes│fit│del ┐ │
 *     │ │ 7 match  Clear │ │  ★  │llama3 FOSS│4GB │Chat │★★★│ X  │ │  <- the table
 *     │ │ LICENCE …      │ │  ☐  │…          │…   │…    │…  │    │ │
 *     │ └────────────────┘ └──────────────────────────────────────┘ │
 *     └─────────────────────────────────────────────────────────────┘
 *
 * Used for: The main plugin stylesheet (the focus rings), and separately
 * every popup opened with Decky's showModal (the bundle and the table).
 *
 * Does not: Style the tab strip's own colored ring, which keeps the AI
 * character's accent color on purpose instead of turning white — see
 * section-1.ts.
 *
 * How it works: in file order —
 * 1. `buildGamepadFocusRingStylesheet()` — the shared white ring, grouped
 *    by which controls get it: menu items get a thinner ring drawn
 *    inside their own edge, and most buttons get the fuller outer ring.
 *    The suggestion chips are the one group that does not take it: since
 *    2026-09-17 they show a lit bar along their own bottom edge instead,
 *    drawn inside the chip where the row around them cannot cut it off
 *    (plan 60). That bar lives in section-4.ts.
 * 2. `buildModalPortalStylesheet()` — joins the ring rules, the Pull
 *    Models table, and the rename-a-chat popup styling into one string
 *    for a Steam popup to carry with it.
 * 3. `buildPullModelsStylesheet()` — color variables, the popup's outer
 *    shell and header, the filters column beside the list and its chips
 *    (plan 91; its width and the list's columns are the constants below,
 *    which a test reads back to check the list still fits), the model table itself (its
 *    header row and each model's row of columns), the pull/install/
 *    delete buttons, and, appended at the very end and unrelated to
 *    everything above it, the on-screen debug overlay's rules (they live in
 *    developer/debugOverlayStylesheet.ts).
 */
import { buildChatSlotModalStylesheet } from "../../chats/slots/chatSlotModal";
import { TEXT_SCALE_ROOT_CSS, textPx } from "../../../styles/textPx";
import { buildDebugOverlayStylesheet } from "../../developer/debugOverlayStylesheet";

/**
 * In: nothing.
 * Out: the CSS text for every white focus ring in the plugin.
 * Can go wrong: nothing — always returns the same fixed string. The
 * gotcha here is a past attempt, not a live bug: see the comment on the
 * "Reverted" rule just below, which explains why a catch-all ring rule
 * must not be re-added.
 */
export function buildGamepadFocusRingStylesheet(): string {
  /*
   * White, not the character accent — the maintainer's ask is "white focus rings everywhere, make
   * them all consistent" (docs/roadmap.md).
   *
   * These three values used to read `var(--bonsai-ui-tab-focus-1/-2, <white>)`. Those variables are
   * the *tab strip's* accent pair, set from the active AI character in characterUiAccent.ts, so the
   * gamepad ring silently followed the character: gold for Ali G / the TF2 Announcer, purple for
   * Shadowheart, and so on. The white fallbacks written here show the ring was meant to be white all
   * along — it only looked that way while no character accent was applied. Once character selection
   * started sticking (c9ad633) the ring turned yellow on device. Measured 2026-08-04: a focused
   * `.bonsai-preset-glass` chip computed `outline: rgba(241, 196, 15, 0.92) solid 2px`.
   *
   * The suggestion chips stopped taking this ring on 2026-09-17 (plan 60): the row around them has
   * hidden anything drawn outside itself since 2026-09-01, and the ring is drawn 2 to 5px outside
   * the chip, so nobody had actually seen it on a chip for over two weeks — a lit bar along the
   * bottom edge of the chip, drawn inside it and so never cut off, took its place.
   *
   * The tab strip keeps its accent tint — see section-1.ts, where the same variables are correct.
   */
  const ring = `
          outline: 2px solid rgba(255, 255, 255, 0.9) !important;
          outline-offset: 2px !important;
          box-shadow:
            0 0 0 2px rgba(255, 255, 255, 0.92),
            0 0 0 5px rgba(255, 255, 255, 0.2) !important;
  `;
  const ringInset = `
          outline: 2px solid rgba(255, 255, 255, 0.85) !important;
          outline-offset: -2px !important;
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.55) !important;
  `;
  return `
        /* ==========================================================================
           GAMEPAD FOCUS RINGS (.gpfocus)
           ========================================================================== */

        /* Reverted 2026-08-04: a blanket \`button.gpfocus\` / \`:focus-visible\` rule was added here
           to make unclassed buttons consistent, but it painted bonsAI's thick rounded ring onto
           controls that SteamOS already outlines with a faint white rectangle — not the look the
           maintainer wants. Consistency is still the goal; the way to get it is for controls to be
           real Decky \`Focusable\`s so SteamOS styles them natively, NOT to spread this ring wider.
           Do not re-add a catch-all ring rule here. */

        .bonsai-scope .bonsai-attach-menu-surface .bonsai-attach-menu-item.gpfocus,
        .bonsai-scope .bonsai-attach-menu-surface .bonsai-attach-menu-item:focus-visible,
        .bonsai-scope .bonsai-ask-mode-menu-surface .bonsai-ask-mode-menu-item.gpfocus,
        .bonsai-scope .bonsai-ask-mode-menu-surface .bonsai-ask-mode-menu-item:focus-visible {
          ${ringInset}
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-ask-mode-menu-floater button.bonsai-ask-mode-menu-item-btn.gpfocus,
        .bonsai-scope .bonsai-unified-input-host .bonsai-ask-mode-menu-floater button.bonsai-ask-mode-menu-item-btn:focus-visible,
        .bonsai-scope .bonsai-unified-input-host .bonsai-attach-menu-floater button.bonsai-attach-menu-item-btn.gpfocus,
        .bonsai-scope .bonsai-unified-input-host .bonsai-attach-menu-floater button.bonsai-attach-menu-item-btn:focus-visible {
          ${ringInset}
        }
        /* The character picker's tiles. Added 2026-09-05: these are Decky \`Button\`s with no class
           of their own, so no rule here matched them and they fell back to the browser's own hairline
           focus ring — a different look from every other control in the plugin, and unreadable against
           the tile's own border. The maintainer saw it on device and called it: "why is the AI
           character screen have rings that are yellow? they should be white". Not a catch-all (see the
           note above): the selector names this one grid, whose column already carries 6px of padding
           for exactly this ring (PICKER_GRID_RING_PAD_PX). */
        .bonsai-scope .bonsai-ai-char-grid-col button.gpfocus,
        .bonsai-scope .bonsai-ai-char-grid-col button:focus-visible,
        .bonsai-scope button.bonsai-chat-secondary-btn.gpfocus,
        .bonsai-scope button.bonsai-chat-secondary-btn:focus-visible,
        .bonsai-scope .bonsai-askbar-target.gpfocus,
        .bonsai-scope .bonsai-askbar-target:focus-visible,
        .bonsai-scope .bonsai-attachment-preview-target.gpfocus,
        .bonsai-scope .bonsai-attachment-preview-target:focus-visible,
        .bonsai-scope .bonsai-attachment-remove-target.gpfocus,
        .bonsai-scope .bonsai-attachment-remove-target:focus-visible,
        .bonsai-scope button.bonsai-models-hub-advanced-link.gpfocus,
        .bonsai-scope button.bonsai-models-hub-advanced-link:focus-visible,
        .bonsai-scope button.bonsai-pullmodels-chip.gpfocus,
        .bonsai-scope button.bonsai-pullmodels-chip:focus-visible,
        .bonsai-scope button.bonsai-pullmodels-slot.gpfocus,
        .bonsai-scope button.bonsai-pullmodels-slot:focus-visible,
        .bonsai-scope button.bonsai-pullmodels-delete-btn.gpfocus,
        .bonsai-scope button.bonsai-pullmodels-delete-btn:focus-visible,
        .bonsai-scope button.bonsai-pullmodels-switch.gpfocus,
        .bonsai-scope button.bonsai-pullmodels-switch:focus-visible,
        .bonsai-scope button.bonsai-pullmodels-word.gpfocus,
        .bonsai-scope button.bonsai-pullmodels-word:focus-visible {
          ${ring}
        }
        /* A glass button inside a popup (the two-button confirm box's Cancel, the first-run popup's Not
           now and Find LAN): the same ring the Settings tab's glass buttons wear (sections/scopeBase.ts
           has the rule for the plugin's own box; a popup is drawn outside it and carries this sheet
           instead). Needed since 2026-10-22: with its own fill a button never shows Steam's white focus
           fill, so without this rule the ring on Cancel would be invisible. */
        .bonsai-scope button.bonsai-settings-focus-btn.gpfocus,
        .bonsai-scope button.bonsai-settings-focus-btn:focus-visible {
          outline: 2px solid rgba(255, 255, 255, 0.88) !important;
          outline-offset: 2px !important;
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.45) !important;
        }
        /* The Cancel of a box Steam draws for the plugin (rename a chat, the note boxes, the models
           screen, the help box, the character picker): Steam's own footer, outside the plugin's scope,
           whose plain button turns solid white with dark words under the ring. The box is found by the
           plugin's scope inside it (:has), and only the plain button changes: it keeps the plugin's
           glass fill and wears the inset ring; Steam's blue stays on the action. The maintainer's call,
           2026-10-22: no box shows a white block. */
        .GenericConfirmDialog:has(.bonsai-scope) .DialogFooter button.DialogButton.gpfocus:not(.Primary),
        .DialogContent:has(.bonsai-scope) .DialogFooter button.DialogButton.gpfocus:not(.Primary) {
          background: linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 100%) !important;
          color: #e8eef5 !important;
          ${ringInset}
        }
  `;
}

/**
 * In: nothing.
 * Out: one combined CSS string — the focus rings, the Pull Models table,
 * and the rename-a-chat popup styling, joined together.
 * Can go wrong: nothing — always returns the same fixed string.
 *
 * Every popup opened with Decky's showModal renders outside the plugin's
 * normal box on screen, so none of the plugin's usual stylesheet reaches
 * it. This is the one function that gathers everything a popup might
 * need into a single string it can carry with it.
 */
export function buildModalPortalStylesheet(): string {
  return `${TEXT_SCALE_ROOT_CSS}${buildGamepadFocusRingStylesheet()}${buildPullModelsStylesheet()}${buildChatSlotModalStylesheet()}`;
}


/**
 * The list under the filter strip, sized as board 5's tab 3 draws it (plan 105; the box's content is 572.9 wide, the
 * list's box 568.9, plan 92 M-A). The filters column that used to take 178 px beside it is gone, so the list is the
 * box's whole width and the Good for words and the size notes have room. pullModelsListLayout.test.ts reads the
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
           9b. AI MODELS HUB -- the small "Advanced" link (plan 62, § 3e #3)
           ========================================================================== */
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
        /* Plan 109 lane PB (Deck 2026-12-01, plan109-M-PULL.json): on the Deck's own screen the list's window was
           42.8 tall, 25.6 of it the column-header row, so a ringed 34.7 row was half cut on every row. The gaps
           here, in the strip and in the column below are 4 (they were 6, 6 and 4), the legend sits after the last
           model inside the list, and the open typed-name field is a 26 line like its Pull and "×" (Steam drew it
           46). The window is now 69.1, 67.1 with the field open (PullModelsModal.listRoom.test.tsx). */
        .bonsai-scope .bonsai-pullmodels-shell {
          display: flex;
          flex-direction: column;
          gap: 4px;
          width: 100%;
          min-width: 0;
          max-width: 100%;
          /* Fill whatever the models popup's body gives us, instead of taking a share of the
             whole screen. This was max-height: min(48vh, 400px), and 48vh is measured against
             the screen the Deck happens to be driving: 400px on an external 1080p monitor, but
             only ~300px on the Deck's own 1280x800 panel, which is where the "you only see two
             models before you have to scroll" bug came from. Measured on the device 2026-09-20.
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
        .bonsai-scope .bonsai-pullmodels-header {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 14px;
          font-size: ${textPx(11)};
          color: #b8cce0;
          line-height: 1.35;
        }
        .bonsai-scope .bonsai-pullmodels-size-source {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .bonsai-scope .bonsai-pullmodels-custom-tag-row {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 6px;
          width: 100%;
        }
        /* The row is a flex row at full width, but a flex child does not stretch unless told to,
           and Steam's DialogInput does not tell it to. Measured on the Deck 2026-09-05
           (PULL-CUSTOM-01): the row was 569px and the field inside it was 50px, so a model name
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
        /* The line for a community copy that is typed (board 6, tab 4, B): amber, like its tag in the list. */
        .bonsai-scope .bonsai-pullmodels-custom-tag-hint--copy {
          color: #fde68a;
        }
        .bonsai-scope .bonsai-pullmodels-custom-tag-chip,
        .bonsai-scope .bonsai-pullmodels-custom-tag-close {
          flex-shrink: 0 !important;
          min-height: 24px !important;
        }
        /* The strip, the try-order switch and the list, top to bottom (plan 105; board 5, tab 3, option C). The list
           takes what is left and scrolls on its own, so the strip above it never moves. */
        .bonsai-scope .bonsai-pullmodels-main {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1 1 auto;
          min-height: 0;
          min-width: 0;
        }
        .bonsai-scope .bonsai-pullmodels-strip {
          flex: none;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .bonsai-scope .bonsai-pullmodels-strip-switches {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 6px;
        }
        .bonsai-scope .bonsai-pullmodels-switch {
          flex: 1 1 0 !important;
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: space-between !important;
          min-width: 0 !important;
          height: 30px !important;
          min-height: 30px !important;
          padding: 0 10px !important;
          font-size: ${textPx(11.5)} !important;
          color: #dcdedf !important;
          background: rgba(255,255,255,0.04) !important;
          border: 1px solid rgba(255,255,255,0.14) !important;
          border-radius: 4px !important;
        }
        .bonsai-scope .bonsai-pullmodels-switch-knob {
          position: relative;
          display: inline-block;
          flex: none;
          width: 30px;
          height: 16px;
          border-radius: 8px;
          background: #32373d;
        }
        .bonsai-scope .bonsai-pullmodels-switch-knob::after {
          content: "";
          position: absolute;
          top: 1px;
          left: 1px;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #fdfeff;
        }
        .bonsai-scope .bonsai-pullmodels-switch--on .bonsai-pullmodels-switch-knob {
          background: #1a9fff;
        }
        .bonsai-scope .bonsai-pullmodels-switch--on .bonsai-pullmodels-switch-knob::after {
          left: 15px;
        }
        .bonsai-scope .bonsai-pullmodels-strip-count {
          flex: none;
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
        }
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
          line-height: 1.15;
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
          padding-right: 0;
          width: 100%;
          max-width: 100%;
        }
        .bonsai-scope .bonsai-pullmodels-group-title {
          font-size: ${textPx(10)};
          font-weight: 700;
          letter-spacing: 0.04em;
          color: #8fa8c4;
          margin: 4px 0 2px;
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
        /* Fully opaque, in Steam's own box colour: at 96% the rows scrolling under it showed through (Deck D2,
           plan 109 lane PB2; PullModelsModal.headerOpaque.test.tsx). */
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
        /* A model outside the licence setting is dimmed, not hidden (plan 105): its words fade, its buttons do not. */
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
          gap: 3px;
          overflow: visible;
        }
        .bonsai-scope .bonsai-pullmodels-place-num {
          min-width: 14px;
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
        .bonsai-scope .bonsai-pullmodels-col--try {
          flex-wrap: wrap;
        }
        /* "Skipped: too big": the model keeps its place but is passed over when someone asks. */
        .bonsai-scope .bonsai-pullmodels-place-skipped {
          flex-basis: 100%;
          font-size: ${textPx(8)};
          line-height: 1.1;
          color: #f2cf84;
        }
        .bonsai-scope .bonsai-pullmodels-place-btn[aria-disabled="true"] {
          opacity: 0.4;
        }
        /* The switch row and its quiet lines, between the Filters row and the table. */
        .bonsai-scope .bonsai-pullmodels-tryorder {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .bonsai-scope .bonsai-pullmodels-tryorder-row {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 6px;
        }
        .bonsai-scope .bonsai-pullmodels-tryorder-label {
          font-size: ${textPx(10)};
          color: #8fa8c4;
        }
        .bonsai-scope .bonsai-pullmodels-tryorder-saved {
          flex: 1 1 0;
          min-width: 0;
          font-size: ${textPx(10)};
          line-height: 1.2;
          color: #9fb7d5;
        }
        .bonsai-scope .bonsai-pullmodels-tryorder-note {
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
          grid-template-columns: minmax(0, 1fr) 48px;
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
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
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
        /* Size in the smaller type so "10.4 GB" fits its narrow track on one line. */
        .bonsai-scope .bonsai-pullmodels-col--size {
          white-space: nowrap;
          font-size: ${textPx(9)};
        }
        /* Good for, plain words on up to two lines ("Chat · Pictures · Screen text ·" / "Strategy"): two 9.5 px
           lines are about 22 px, inside the row's 24 px buttons, so the row does not grow. */
        .bonsai-scope .bonsai-pullmodels-col--modes {
          font-size: ${textPx(9.5)};
          line-height: 1.15;
          white-space: normal;
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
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
           the pill is amber, against the green FOSS one, on two lines so it fits the 48px slot. */
        .bonsai-scope .bonsai-pullmodels-chip--licence-name {
          border-color: rgba(251, 191, 36, 0.55) !important;
          color: #fde68a !important;
          white-space: normal;
          text-align: center;
          font-size: ${textPx(8)} !important;
          line-height: 1.1 !important;
          padding: 1px 2px !important;
          min-height: 0 !important;
          max-width: 100%;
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
