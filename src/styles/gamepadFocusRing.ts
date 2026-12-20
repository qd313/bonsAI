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
 * Solves: Gave the ring a home of its own. It used to sit in the middle of the models box's style file with
 * two unrelated things (plan 112).
 *
 * Does not: Style the tab strip's own coloured ring, which keeps the AI character's accent colour on
 * purpose instead of turning white (sections/section-1.ts), or the suggestion chips' lit bar (section-4.ts).
 */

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
