/**
 * Title: The white focus ring every button wears when the D-pad lands on it
 *
 * Purpose: Holds the one stylesheet for the plugin's white gamepad focus ring, grouped by which controls
 * get it: menu items get a thinner ring drawn inside their own edge, and most buttons get the fuller outer
 * ring. The ring is shared by many separate buttons (the AI character picker, the Ask bar, the models
 * hub, a glass button inside a popup, and more), so it lives with the shared styles and not with any one
 * screen.
 *
 * Used for: styles/bonsaiScopeStylesheet.ts (the plugin's own box) and styles/modalPortalStylesheet.ts (the
 * bundle every popup carries, since a popup is drawn outside the plugin's box).
 *
 * Solves: Keeps the ring in one shared file, apart from the models table's styles
 * (features/models/pull-box/pullModelsStylesheet.ts).
 *
 * Does not: Style the tab bar's own ring (features/plugin-shell/tabIndicatorBarStyles.ts), or the suggestion
 * chips' own focus cue (sections/section-4.ts).
 */

/**
 * In: nothing.
 * Out: the CSS text for every white focus ring in the plugin.
 * Can go wrong: nothing — always returns the same fixed string. The
 * gotcha here is a past attempt, not a live bug: see the "Reverted" comment
 * inside the returned stylesheet text, which explains why a catch-all ring rule
 * must not be re-added.
 */
export function buildGamepadFocusRingStylesheet(): string {
  /*
   * White, not the character accent: every focus ring in the plugin is white and the same
   * (docs/design-tokens.md).
   *
   * These three values must not read `var(--bonsai-ui-tab-focus-1/-2, <white>)`. Those variables are
   * the tab strip's accent pair, set from the active AI character in characterUiAccent.ts, so the
   * gamepad ring would silently follow the character: gold for Ali G / the TF2 Announcer, purple for
   * Shadowheart, and so on. It only looks white while no character accent is applied. Measured on
   * the Deck: a focused `.bonsai-preset-glass` chip computed `outline: rgba(241, 196, 15, 0.92) solid 2px`
   * once a character was picked.
   *
   * The suggestion chips do not take this ring: the row around them hides anything drawn outside itself,
   * and the ring is drawn 2 to 5px outside the chip, so it would never be seen on a chip. A pale blue
   * fill inside the chip, which nothing can cut off, takes its place. Only the out-of-chips flash draws a bar
   * along the bottom edge.
   *
   * Nothing in the stylesheets reads those two variables now: the tab bar's ring is white too
   * (tabIndicatorBarStyles.ts).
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

        /* No catch-all ring rule here (no blanket button.gpfocus or :focus-visible rule). One was tried
           to make unclassed buttons consistent, but it painted bonsAI's thick rounded ring onto
           controls that SteamOS already outlines with a faint white rectangle, which is not the look
           wanted. Consistency is still the goal; the way to get it is for controls to be
           real Decky Focusables so SteamOS styles them natively, NOT to spread this ring wider.
           Do not re-add a catch-all ring rule here. */

        .bonsai-scope .bonsai-attach-menu-surface .bonsai-attach-menu-item.gpfocus,
        .bonsai-scope .bonsai-attach-menu-surface .bonsai-attach-menu-item:focus-visible,
        .bonsai-scope .bonsai-ask-mode-menu-surface .bonsai-ask-mode-menu-item.gpfocus,
        .bonsai-scope .bonsai-ask-mode-menu-surface .bonsai-ask-mode-menu-item:focus-visible {
          ${ringInset}
        }
        /* The character picker's tiles. These are Decky Buttons with no class
           of their own, so no rule here matched them and they fell back to the browser's own hairline
           focus ring, a different look from every other control in the plugin (yellow, where every
           other ring is white) and unreadable against the tile's own border. Not a catch-all (see the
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
           instead). Needed because with its own fill a button never shows Steam's white focus
           fill, so without this rule the ring on Cancel would be invisible. */
        .bonsai-scope button.bonsai-settings-focus-btn.gpfocus,
        .bonsai-scope button.bonsai-settings-focus-btn:focus-visible,
        /* A popup button whose Steam frame is off because it moves under the highlight (the Install box's
           "Starter models" row), should Steam mark the layer around the button rather than the button. */
        .bonsai-scope .bonsai-own-frame.gpfocus {
          outline: 2px solid rgba(255, 255, 255, 0.88) !important;
          outline-offset: 2px !important;
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.45) !important;
        }
        /* The same frame inside the button's edge, for one that ends right where the scrolling part does ("Read model
           policy" in the models box): drawn outside, its bottom line was cut off. The panel's own rule: scopeBase.ts. */
        .bonsai-scope button.bonsai-settings-focus-btn.bonsai-settings-focus-inset.gpfocus,
        .bonsai-scope button.bonsai-settings-focus-btn.bonsai-settings-focus-inset:focus-visible {
          outline-offset: -2px !important;
        }
        /* The Cancel of a box Steam draws for the plugin (rename a chat, the note boxes, the models
           screen, the help box, the character picker): Steam's own footer, outside the plugin's scope,
           whose plain button turns solid white with dark words under the ring. The box is found by the
           plugin's scope inside it (:has), and only the plain button changes: it keeps the plugin's
           glass fill and wears the inset ring; Steam's blue stays on the action. No box shows a
           white block. */
        .GenericConfirmDialog:has(.bonsai-scope) .DialogFooter button.DialogButton.gpfocus:not(.Primary),
        .DialogContent:has(.bonsai-scope) .DialogFooter button.DialogButton.gpfocus:not(.Primary) {
          background: linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 100%) !important;
          color: #e8eef5 !important;
          ${ringInset}
        }
  `;
}
