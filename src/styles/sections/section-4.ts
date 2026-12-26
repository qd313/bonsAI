/**
 * Title: The Ask box and the row of suggestion chips under it
 *
 * Purpose: Styles two things that both need to span edge to edge, with no
 * side gutter: the Ask bar (the typing box, whose own bottom strip holds the
 * small Ask button), and the sideways-scrolling row of
 * suggested-prompt chips above it. It also draws each chip itself — its
 * size, its text, and the small sliding animation that reveals the next
 * batch of suggestions.
 *
 *     ┌────────────────────────────────────────┐
 *     │  [chip]  [chip]        <- suggestions   │
 *     ├────────────────────────────────────────┤
 *     │  Ask something...                       │  <- the Ask bar
 *     │  [📎] (game)      [mode] [mic] [Ask →]  │
 *     └────────────────────────────────────────┘
 *
 * Used for: Folded into the plugin's one combined stylesheet by
 * bonsaiScopeStylesheet.ts, alongside the other numbered section files.
 *
 * Does not: Style the text actually typed into the box — see section-5.ts
 * for the typing field itself, or the icon row underneath it — see
 * section-8.ts.
 *
 * How it works: one function returns the CSS text, roughly top to bottom
 * of the dock: the edge-to-edge resets for the chip row and the question
 * box; the spacing under the chip row (the dock's one row gap; the
 * box has none under it, it is the last row); each chip's own size and
 * label; the carousel's sliding track; the chip's focus fill and its
 * out-of-chips flash.
 *
 * Why three rules in the stylesheet text only make sense together:
 *
 * A measurement on the Deck (workshop:test-evidence/plan60-measure-before.json)
 * found two things.
 *
 * 1. The chips had no room under them at all — the bottom of a chip and
 *    the top of the question box were the same line — in every animation
 *    mode but fade. The design boards had assumed a gap everywhere. So
 *    the chips looked crammed, and the chip's soft shadow could not
 *    be seen, because the row hides anything drawn
 *    outside itself. The row now keeps 8px under the chips (5 for the
 *    shadow, 3 clear); fade mode's own gap drops from 12 to 4 so its
 *    total is unchanged; the sideways carousel takes 5px and gives the
 *    same 5px back off its height, so the shadow shows and nothing moves.
 *
 * 2. Steam's white focus ring had never once been visible on a chip. It
 *    is drawn 2 to 5px outside the button, the chip fills the row
 *    exactly, and the row hides everything outside itself — so a focused
 *    chip showed only a thin blue line, which was
 *    meant as a position marker, not a focus cue. The chips therefore
 *    do not take that ring (gamepadFocusRing.ts). The chip the ring is on
 *    shows a pale blue fill, drawn inside the chip where nothing can cut
 *    it off. Only the "ran out of chips" flash draws a lit bar along the
 *    bottom edge.
 *
 * The focus rule and the flash rule both repeat the chip's resting hairline
 * and drop shadow in their own list on purpose: box-shadow replaces the whole list rather
 * than adding to it, so an effect left out is erased while that state
 * lasts — the "two effects on the same edge can cancel each other"
 * lesson in docs/lessons-learned.md.
 *
 * 3. Drawing the flash on the bar puts the two rules in competition, and
 *    the flash can lose. The chip that flashes is always
 *    the chip the D-pad is on, so the focus rule is styling it at the
 *    same moment; both set the same thing and insist on it, and a
 *    longer selector wins. (A flash drawn as a border colour against a
 *    focus cue drawn as a shadow would never meet.) The flash rule therefore
 *    names the whole path down to the chip — every chip sits in a slot
 *    inside the focus root, so that reaches all of them — and keeps the
 *    short form as a safety net. It must also stay below the focus rules
 *    in this file: one of their arms is the same length, and in a tie the
 *    later rule wins.
 */
import { BONSAI_CHAT_RESPONSE_STACK_MARGIN_TOP_PX, DOCK_ROW_GAP_PX, PRESET_CHIP_SHADOW_ROOM_PX } from "../../shared/constants";
import {
  PRESET_CHIP_BLOCKED_EDGE_FLASH_MS,
  PRESET_CHIP_GAP_PX,
} from "../../features/preset-carousel/presetRowLayout";
import { buildPresetChipLabelCss } from "../../features/preset-carousel/presetChipLabel";
import { PRESET_WIDEN_MS, restBasisCss } from "../../features/preset-carousel/presetChipWiden";

/**
 * In: nothing.
 * Out: a block of CSS text.
 * Can go wrong: nothing — this always returns the same fixed string, but
 * see the comment above the PanelSection rule inside it for a case where
 * a selector here can look correct and still match nothing on a real Deck.
 */
export function buildSection4Section(): string {
  return `
/* ==========================================================================
           4. FULL-BLEED & ASKBAR WRAPPERS
           Forces specific containers to break out of standard bounds for edge-to-edge UI.
           ========================================================================== */
        /*
          Row width tracks the tab scroll area; side inset lives on TabContentsScroll (BONSAI_PLUGIN_SIDE_PAD_PX).
          Do not use negative margins here — they cancel the scroll inset and hug the QAM edge.
        */
        .bonsai-scope .bonsai-full-bleed-row {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          margin-left: 0 !important;
          margin-right: 0 !important;
          padding-left: 0 !important;
          padding-right: 0 !important;
          box-sizing: border-box !important;
        }

        /* Main unified search + Ask row: stay within tab scroll width (no calc bleed spill). */
        .bonsai-scope .bonsai-unified-input-host.bonsai-full-bleed-row,
        .bonsai-scope .bonsai-preset-row-host.bonsai-full-bleed-row {
          width: 100% !important;
          max-width: 100% !important;
          margin-left: 0 !important;
          margin-right: 0 !important;
          padding-left: 0 !important;
          padding-right: 0 !important;
        }

        /* The dock's last row (the big Ask row under it is a button in its strip):
           no gap under it, so those points go to the answer instead of the panel's bottom edge. */
        .bonsai-scope .bonsai-unified-input-host.bonsai-full-bleed-row {
          margin-bottom: 0 !important;
        }

        /*
          Reach the PanelSection by structure, because its name cannot be matched on this build.

          Measured on the device (workshop:scripts/probe_deck_ask_row_width.py): inside the QAM, [class*="PanelSection"] matches 0
          elements and .decky-qam-scope does not exist.
          Steam ships hashed class names here (the PanelSection wrapping our rows is
          _3gY0aBuNR8_NPTpXIYfkby), so every section-3 rule keyed on those names is inert. Only
          _TabContentsScroll survives as a literal, which is why that one reset does work.

          That PanelSection carries padding: 0 16px, and it was the entire remaining gutter:
          the probe reported 15.99px on each side, against a 300px QAM column. Rows opting into
          full bleed must not inherit it.

          Matches the row wrapper holding a full-bleed row, and the section holding that
          wrapper. :has() is verified supported on the Deck's CEF. Keyed on
          .bonsai-full-bleed-row so only rows that asked for edge-to-edge are affected — other
          tabs do not use that class.

          The .bonsai-main-tab-column line: the Main tab wraps its rows in a fill column + bottom
          dock (useMainTabColumnFill), which puts the PanelSection two divs further from its
          full-bleed rows — out of range of both :has() patterns below. Without this line the
          section's 16px side padding comes back on Main only, the same gutter these rules remove.
        */
        .bonsai-scope div:has(> .bonsai-full-bleed-row),
        .bonsai-scope div:has(> div > .bonsai-full-bleed-row),
        .bonsai-scope div:has(> .bonsai-main-tab-column) {
          padding-left: 0 !important;
          padding-right: 0 !important;
        }

        /* padding-bottom: 5px for the chip's soft shadow to land in (there was no room
           at all before; file header, point 1). The negative margin leaves the dock's one row gap between
           chip and question box, the same as under the box; the box covers the rest. */
        .bonsai-scope .bonsai-preset-row-host {
          min-width: 0 !important;
          overflow: hidden !important;
          display: grid !important;
          gap: 8px !important;
          margin-top: 0 !important;
          padding-top: 0 !important;
          padding-bottom: ${PRESET_CHIP_SHADOW_ROOM_PX}px !important;
          margin-bottom: calc(${DOCK_ROW_GAP_PX}px - ${PRESET_CHIP_SHADOW_ROOM_PX}px) !important;
        }

        ${buildPresetChipLabelCss()}

        .bonsai-scope .bonsai-chat-response-stack {
          margin-top: ${BONSAI_CHAT_RESPONSE_STACK_MARGIN_TOP_PX}px !important;
        }

        .bonsai-scope .bonsai-preset-carousel-focus-root {
          width: 100% !important;
          min-width: 0 !important;
        }
        /*
          Chips side by side: PRESET_VISIBLE_SLOTS across one row, equal shares, a small gap. Two
          rather than three: on the 300px column three left ~12 characters per chip and two
          leave ~20. The row is one row tall, where three stacked rows took 118px of a 245px dock.
          Width comes from flex, never from a measurement (design-language rule 4).
        */
        .bonsai-scope .bonsai-preset-across {
          display: flex !important;
          flex-direction: row !important;
          gap: ${PRESET_CHIP_GAP_PX}px !important;
          width: 100% !important;
          min-width: 0 !important;
        }
        /*
          Each slot takes the CSS length usePresetChipWiden hands it (the custom property), which at rest
          is an equal share of the row, the same widths flex 1 1 0 gave. It is a length, not a grow
          factor, so that while the ring is on a chip whose words do not fit, the chip can widen across
          the row and its neighbour shrink to a stub, and the browser can animate the move
          (${PRESET_WIDEN_MS} ms, the drawing's 0.16 s; none with reduced motion). Nothing here touches height.
        */
        .bonsai-scope .bonsai-preset-across > .bonsai-preset-carousel-slot {
          flex: 0 1 var(--bonsai-chip-basis, ${restBasisCss(2, PRESET_CHIP_GAP_PX)}) !important;
          min-width: 0 !important;
          transition: flex-basis ${PRESET_WIDEN_MS}ms cubic-bezier(0.2, 0.7, 0.3, 1);
        }
        @media (prefers-reduced-motion: reduce) {
          .bonsai-scope .bonsai-preset-across > .bonsai-preset-carousel-slot {
            transition: none !important;
          }
        }
        /*
          The soft blue fill on the chip the D-pad is on. It marks which chip a press would act on, and
          it must never appear on a chip the D-pad has left: without the gates it sat on
          a chip permanently, so with the D-pad up on the tab strip the screen still showed a
          highlighted chip (a fake focus ring that fooled people and the QA rig at once).
          The gates exist for that reason.

          The .gpfocus arm lights the chip Steam's ring is on. The :focus-visible arm, gated on
          nothing holding a ring, keeps the fill on desktop, in the in-IDE preview and on touch, where
          nothing owns a ring — the fallback elementHasGamepadFocus uses in uiDocument.ts. (The
          sideways carousel's slot marker, --focus, is no longer drawn by the row, so no arm here
          keys on it.)

          The fill is a pale blue tint laid over the chip's own gradient; the hairline and drop
          shadow stay in the list because box-shadow replaces rather than adds. outline: none stops
          Steam's plain focus outline showing up clipped in its place.
          The two help-chip arms out-rank section-6.ts's green help chip rule, which is as specific as
          the plain .gpfocus arm and comes later, so it would otherwise win (seen on the Deck: no
          change at all).
        */
        .bonsai-scope button.bonsai-preset-glass.gpfocus,
        :root:not(:has(.gpfocus)) .bonsai-scope button.bonsai-preset-glass:focus-visible,
        .bonsai-scope button.bonsai-preset-help-chip.bonsai-preset-glass.gpfocus,
        :root:not(:has(.gpfocus)) .bonsai-scope button.bonsai-preset-help-chip.bonsai-preset-glass:focus-visible {
          outline: none !important;
          background: linear-gradient(rgba(56, 189, 248, 0.20), rgba(56, 189, 248, 0.20)), linear-gradient(180deg, rgba(56, 70, 84, 0.5) 0%, rgba(16, 22, 30, 0.55) 100%) !important;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 2px 3px rgba(0, 0, 0, 0.4) !important;
        }
        /* The agent chip takes the same blue fill, and only the fill: its orange ring and glow (section-6.ts)
           stay, so this rule leaves box-shadow alone. section-6.ts sets the agent chip's background
           with !important at a lower weight than this selector, so the extra class here is what lets
           the fill show (otherwise the ring was on the chip and nothing changed). */
        .bonsai-scope button.bonsai-preset-glass.bonsai-pyro-inject-chip.gpfocus,
        :root:not(:has(.gpfocus)) .bonsai-scope button.bonsai-preset-glass.bonsai-pyro-inject-chip:focus-visible {
          background: linear-gradient(rgba(56, 189, 248, 0.20), rgba(56, 189, 248, 0.20)), linear-gradient(180deg, rgba(56, 70, 84, 0.5) 0%, rgba(16, 22, 30, 0.55) 100%) !important;
        }
        /* The label brightens with the fill, so the whole chip reads as the live one, decode mode
           included. */
        .bonsai-scope button.bonsai-preset-glass.gpfocus .bonsai-preset-chip-label,
        :root:not(:has(.gpfocus)) .bonsai-scope button.bonsai-preset-glass:focus-visible .bonsai-preset-chip-label {
          color: #eef7fd !important;
        }
        /* The screenshot offer in the chips' place (FreshScreenshotChip.tsx) has no label span: its words
           take the chip's own colour, so the chip itself brightens. */
        .bonsai-scope button.bonsai-preset-glass.bonsai-fresh-shot-chip.gpfocus,
        :root:not(:has(.gpfocus)) .bonsai-scope button.bonsai-preset-glass.bonsai-fresh-shot-chip:focus-visible {
          color: #eef7fd !important;
        }

        /*
          The "ran out of chips" edge cue. Left/Right already
          claims the move at both row edges without moving anything (presetRowNav.ts's
          onBlockedEdge, called only when the press was claimed-and-blocked, never when a pinned
          batch pulled a new entry in) so Steam's own idea of "past the end" -- the Quick Access
          rail -- never fires; the gap this closes is that the claimed-and-blocked press looked
          identical on screen to a stall. usePresetRowNav (MainTabPresetAnimatedChips.tsx) flags the
          one chip that claimed a blocked press with this class for
          PRESET_CHIP_BLOCKED_EDGE_FLASH_MS, then clears it. Same cyan family as the other
          focus-adjacent glows here and in pullModelsStylesheet.ts, so it is not a new colour.

          The cue is a lit bar along the chip's bottom edge: the bar flares brighter with a soft
          cyan glow under it, then settles back. All four effects are repeated in one list because
          box-shadow replaces rather than adds. No transform and no width change, so the chip's own
          box never grows. The long first arm is not decoration, and this rule must stay below the
          focus rules above: file header, point 3.

          A plain transition, not @keyframes: section-6.ts's base .bonsai-preset-glass rule sets
          its own box-shadow: ... !important, and an animation cannot out-rank a static !important
          declaration (only a transition can). It lives on this modifier rule alone, so removing the
          class removes the transition and cannot touch the carousel's own dimmed/undimmed fade.
        */
        .bonsai-scope .bonsai-preset-carousel-focus-root .bonsai-preset-carousel-slot button.bonsai-preset-glass.bonsai-preset-chip-blocked-edge,
        .bonsai-scope button.bonsai-preset-glass.bonsai-preset-chip-blocked-edge {
          transition: box-shadow ${Math.round(PRESET_CHIP_BLOCKED_EDGE_FLASH_MS * 0.45)}ms ease-out;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10), inset 0 -2px 0 rgba(150, 225, 255, 1), 0 3px 8px -2px rgba(56, 189, 248, 0.55), 0 2px 3px rgba(0, 0, 0, 0.4) !important;
        }
        /* Reduced motion: no ramp, just the same glow held for the same window and then removed
           by the JS timeout -- a state change, not movement. Same two arms as above, scoped to the
           flagged chip alone so it cannot silence any other control's transition. */
        @media (prefers-reduced-motion: reduce) {
          .bonsai-scope .bonsai-preset-carousel-focus-root .bonsai-preset-carousel-slot button.bonsai-preset-glass.bonsai-preset-chip-blocked-edge,
          .bonsai-scope button.bonsai-preset-glass.bonsai-preset-chip-blocked-edge {
            transition: none !important;
          }
        }
        `;
}
