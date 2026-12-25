/**
 * Title: The icon row under the Ask box, and its dropdown menus
 *
 * Purpose: Styles the strip of icons along the bottom of the question box
 * (attach, the game tag, Ask mode, the mic, the X and the small Ask button
 * at its right end), the two dropdown menus that open from
 * that strip (choosing an Ask mode, and choosing what to attach), and the
 * small Ask button itself — including the brighter look it gets once there
 * is something to send, and the dimmed one while an answer is being written.
 *
 *     ┌─ Ask box ──────────────────────────────────────┐
 *     │  What should I upgrade first?                   │
 *     ├──────────────────────────────────────────────────┤
 *     │  [📎] (game)      [mode ▾] [mic] [x] [Ask →]    │  <- this file
 *     └────────┬───────────────────────────────────────┘
 *              ▼
 *         ┌─────────────┐
 *         │ Ask mode menu│  <- this file, opens upward from the row
 *         └─────────────┘
 *
 * Used for: Folded into the plugin's one combined stylesheet by
 * bonsaiScopeStylesheet.ts, alongside the other numbered section files.
 *
 * Does not: Style the typing field above the icon row — see section-5.ts
 * for that.
 */
import {
  ASK_LABEL_COLOR,
  ASK_LABEL_READY_COLOR,
  ASK_READY_STATE_TRANSITION_MS,
  UNIFIED_INPUT_CORNER_RING_ROOM_PX,
} from "../../shared/constants";
import { textPx } from "../textPx";

/**
 * In: nothing.
 * Out: a block of CSS text.
 * Can go wrong: nothing — this always returns the same fixed string, but
 * the comments inside it explain two things worth knowing before
 * touching it: while a menu is open, useAskBarMenuToggles.ts puts a plain
 * class on the plugin's root, and the rules hang on that class; and
 * stacking order (`z-index`) has to be set by hand in a couple of spots so an open dropdown paints above the Ask row rather than
 * being hidden behind it.
 */
export function buildSection8Section(): string {
  return `
/* ==========================================================================
           8. ASKBAR INTERACTIONS & ICONS
           Handles focus states, layout of bottom action icons, and opacity.
           ========================================================================== */
        .bonsai-scope .bonsai-unified-input-host { border-radius: 8px; overflow: hidden; }
        /*
         * While the ask-mode dropdown is open: overflow visible for the menu, and raise stacking.
         * Later rows in the dock paint on top of this host by default, and the menu extends over them.
         */
        .bonsai-scope .bonsai-unified-input-host.bonsai-ask-mode-menu-open,
        .bonsai-scope .bonsai-unified-input-host.bonsai-attach-menu-open {
          /*
            !important required: with an AI character active the host also carries
            .bonsai-unified-input--ai-character which sets overflow: hidden !important (sec. earlier),
            and that beat this rule — the open menu was clipped to the host box (probe log:
            hostOverflow "hidden" while open; only the EXPERT row inside the host painted).
            This rule is later in source, so equal-specificity !important resolves to visible.
          */
          overflow: visible !important;
          position: relative;
          z-index: 50;
        }
        /* Dropdown opens upward from the bottom icon strip — keep field layer + icon row from clipping it. */
        .bonsai-scope .bonsai-unified-input-host.bonsai-ask-mode-menu-open .bonsai-unified-input-bottom-actions,
        .bonsai-scope .bonsai-unified-input-host.bonsai-ask-mode-menu-open .bonsai-unified-input-actions-right,
        .bonsai-scope .bonsai-unified-input-host.bonsai-attach-menu-open .bonsai-unified-input-bottom-actions,
        .bonsai-scope .bonsai-unified-input-host.bonsai-attach-menu-open .bonsai-unified-input-actions-right {
          overflow: visible !important;
        }
        /*
          Tab scroll clips absolutely positioned menus that extend outside the input host.
          useAskBarMenuToggles.ts puts this class on the plugin's root while a menu is open.
        */
        .bonsai-scope.bonsai-ask-menu-open-scope [class*="TabContentsScroll"] {
          overflow: visible !important;
        }
        .bonsai-scope.bonsai-ask-menu-open-scope [class*="TabContentsScroll"] > div {
          overflow: visible !important;
        }
        /* Anything after the input host in the tab flow must paint under the open menu. */
        .bonsai-scope.bonsai-ask-menu-open-scope .bonsai-unified-input-host.bonsai-ask-mode-menu-open,
        .bonsai-scope.bonsai-ask-menu-open-scope .bonsai-unified-input-host.bonsai-attach-menu-open {
          z-index: 60 !important;
        }

        .bonsai-scope .bonsai-attach-menu-floater {
          opacity: 1 !important;
          filter: none !important;
          backdrop-filter: none !important;
        }
        .bonsai-scope .bonsai-attach-menu-surface,
        .bonsai-scope .bonsai-attach-menu-surface > .Panel.Focusable {
          background-color: rgb(28, 36, 44) !important;
          opacity: 1 !important;
        }
        .bonsai-scope .bonsai-attach-menu-surface .Panel.Focusable {
          opacity: 1 !important;
        }
        .bonsai-scope .bonsai-attach-menu-surface .bonsai-attach-menu-item {
          background-color: rgb(28, 36, 44) !important;
          opacity: 1 !important;
          mix-blend-mode: normal !important;
        }
        .bonsai-scope .bonsai-attach-menu-surface .bonsai-attach-menu-item,
        .bonsai-scope .bonsai-attach-menu-surface .bonsai-attach-menu-item.Panel.Focusable {
          border-top: none !important;
          border-bottom: none !important;
        }
        .bonsai-scope .bonsai-attach-menu-surface .bonsai-attach-menu-item:focus,
        .bonsai-scope .bonsai-attach-menu-surface .bonsai-attach-menu-item:focus-visible {
          outline: 2px solid rgba(255, 255, 255, 0.38) !important;
          outline-offset: -2px !important;
        }

        /* Ask mode menu: solid stack (Decky sometimes composites menus semi-transparent over glass). */
        .bonsai-scope .bonsai-ask-mode-menu-floater {
          opacity: 1 !important;
          filter: none !important;
          backdrop-filter: none !important;
        }
        .bonsai-scope .bonsai-ask-mode-menu-surface,
        .bonsai-scope .bonsai-ask-mode-menu-surface > .Panel.Focusable {
          background-color: rgb(28, 36, 44) !important;
          opacity: 1 !important;
        }
        .bonsai-scope .bonsai-ask-mode-menu-surface .Panel.Focusable {
          opacity: 1 !important;
        }
        .bonsai-scope .bonsai-ask-mode-menu-surface .bonsai-ask-mode-menu-item {
          background-color: rgb(28, 36, 44) !important;
          opacity: 1 !important;
          mix-blend-mode: normal !important;
        }
        .bonsai-scope .bonsai-ask-mode-menu-surface .bonsai-ask-mode-menu-item--selected {
          background-color: rgb(40, 50, 62) !important;
        }
        .bonsai-scope .bonsai-ask-mode-menu-surface .bonsai-ask-mode-menu-item,
        .bonsai-scope .bonsai-ask-mode-menu-surface .bonsai-ask-mode-menu-item.Panel.Focusable {
          border-top: none !important;
          border-bottom: none !important;
        }
        /* Keep gamepad/pointer focus ring inside the row so it does not extend past the panel edge. */
        .bonsai-scope .bonsai-ask-mode-menu-surface .bonsai-ask-mode-menu-item:focus,
        .bonsai-scope .bonsai-ask-mode-menu-surface .bonsai-ask-mode-menu-item:focus-visible {
          outline: 2px solid rgba(255, 255, 255, 0.38) !important;
          outline-offset: -2px !important;
        }

        /*
         * Reset nested Panel.Focusable under the unified input host. Keep selector specificity LOW: adding :not()
         * on menu classes raised specificity above .bonsai-unified-input-bottom-actions / .bonsai-unified-input-actions-right,
         * so flex-direction:column here won the cascade and stacked the paperclip above the mode chip + mic row.
         */
        .bonsai-scope .bonsai-unified-input-host .Panel.Focusable:not(.bonsai-ask-mode-menu-list):not(.bonsai-attach-menu-list) {
          padding: 0 !important; margin: 0 !important; min-width: 0 !important;
          display: flex !important; flex-direction: column !important;
          align-items: stretch !important; justify-content: flex-start !important;
        }
        /* Stronger chain beats the rule above so ask-mode menu rows keep horizontal padding (vars from MainTabAskModeMenuPopover surface). */
        .bonsai-scope .bonsai-unified-input-host .bonsai-ask-mode-menu-floater .bonsai-ask-mode-menu-surface > .bonsai-ask-mode-menu-list.Panel.Focusable {
          padding-top: var(--bonsai-ask-mode-menu-list-pad-y, 0px) !important;
          padding-bottom: var(--bonsai-ask-mode-menu-list-pad-y, 0px) !important;
          padding-left: 0 !important;
          padding-right: 0 !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-ask-mode-menu-floater .bonsai-ask-mode-menu-surface .bonsai-ask-mode-menu-item.Panel.Focusable {
          padding: var(--bonsai-ask-mode-menu-pad-y, 10px) var(--bonsai-ask-mode-menu-pad-x, 13px) !important;
          flex-direction: row !important;
          align-items: center !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-ask-mode-menu-floater .bonsai-ask-mode-menu-surface > .bonsai-ask-mode-menu-list.Panel.Focusable {
          flex-direction: column !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-ask-mode-menu-floater .bonsai-ask-mode-menu-list .DialogButton.bonsai-ask-mode-menu-item-btn {
          flex: 0 0 auto !important;
          align-self: stretch !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-attach-menu-floater .bonsai-attach-menu-surface > .bonsai-attach-menu-list.Panel.Focusable {
          padding-top: var(--bonsai-attach-menu-list-pad-y, 0px) !important;
          padding-bottom: var(--bonsai-attach-menu-list-pad-y, 0px) !important;
          padding-left: 0 !important;
          padding-right: 0 !important;
          flex-direction: column !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-attach-menu-floater .bonsai-attach-menu-surface .bonsai-attach-menu-item.Panel.Focusable {
          padding: var(--bonsai-attach-menu-pad-y, 10px) var(--bonsai-attach-menu-pad-x, 13px) !important;
          flex-direction: row !important;
          align-items: center !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-attach-menu-floater .bonsai-attach-menu-list .DialogButton.bonsai-attach-menu-item-btn {
          flex: 0 0 auto !important;
          align-self: stretch !important;
        }

        /* Bottom icon strip: hug left/right corners (independent of ai-character text indent), with
           room on both sides and underneath for the focus ring the question box would clip. */
        .bonsai-scope .bonsai-unified-input-bottom-actions {
          padding-left: ${UNIFIED_INPUT_CORNER_RING_ROOM_PX}px !important;
          padding-right: ${UNIFIED_INPUT_CORNER_RING_ROOM_PX}px !important;
          padding-bottom: ${UNIFIED_INPUT_CORNER_RING_ROOM_PX}px !important;
          box-sizing: border-box !important;
        }

        /* Only the outer actions row is full-width; nested Focusable (mode + mic) stays end-aligned.
         * Must include .bonsai-unified-input-host — the section-8 column reset on
         * .bonsai-unified-input-host .Panel.Focusable:not(.bonsai-ask-mode-menu-list):not(.bonsai-attach-menu-list) has higher
         * specificity than .bonsai-unified-input-bottom-actions alone and was stacking paperclip /
         * mode / mic vertically. Items sit on the row's centre line,
         * so the game tag's words line up with the icons. */
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions > .Panel.Focusable,
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions > .Panel.Focusable.bonsai-unified-input-actions-row {
          width: 100% !important; min-height: 100% !important;
          flex-direction: row !important; justify-content: flex-start !important;
          align-items: center !important; flex-wrap: nowrap !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-unified-input-actions-left.Panel.Focusable {
          width: auto !important;
          min-width: 0 !important;
          flex: 0 0 auto !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: flex-start !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-unified-input-actions-right.Panel.Focusable {
          width: auto !important;
          min-width: 0 !important;
          flex: 0 0 auto !important;
          margin-left: auto !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: flex-end !important;
        }

        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-askbar-target.DialogButton,
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-askbar-target:not(.bonsai-ask-mode-trigger) {
          padding: 0 !important; margin: 0 !important;
          min-width: 20px !important; min-height: 20px !important; border-radius: 0 !important;
        }
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target {
          min-width: unset !important;
          position: relative !important;
        }
        /* Mode chip tint via ::before so it can be nudged independently of Decky inner wrappers. */
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target::before {
          content: "" !important;
          position: absolute !important;
          z-index: 0 !important;
          pointer-events: none !important;
          left: -1px !important;
          top: 1px !important;
          right: 1px !important;
          bottom: -1px !important;
          background-color: var(--bonsai-ask-mode-fill) !important;
          border-radius: 5px !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target,
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target > div,
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target > span {
          background-color: transparent !important;
          background-image: none !important;
          border: none !important;
          box-shadow: none !important;
          overflow: visible !important;
          color: color-mix(in srgb, var(--bonsai-ask-mode-accent) 62%, #8fa8c4) !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target > div,
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target > span {
          position: relative !important;
          z-index: 1 !important;
        }
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target:focus-visible,
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target.gpfocus {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
          outline: none !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target:focus-visible::before,
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target.gpfocus::before {
          background-color: color-mix(in srgb, var(--bonsai-ask-mode-fill) 55%, rgba(160, 189, 220, 0.2)) !important;
          box-shadow: inset 0 0 0 1px rgba(200, 223, 245, 0.8) !important;
        }
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target:focus-visible > div,
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target.gpfocus > div,
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target:focus-visible > span,
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-ask-mode-trigger.bonsai-askbar-target.gpfocus > span {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
          outline: none !important;
          color: color-mix(in srgb, var(--bonsai-ask-mode-accent) 78%, #b8c8d8) !important;
        }
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-askbar-target > span { padding: 0 !important; margin: 0 !important; }

        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-askbar-corner-icon {
          opacity: 0.5 !important;
        }
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-askbar-corner-icon:focus-within,
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-askbar-target:focus-visible .bonsai-askbar-corner-icon,
        .bonsai-scope .bonsai-unified-input-bottom-actions .bonsai-askbar-target.gpfocus .bonsai-askbar-corner-icon {
          opacity: 0.92 !important;
        }

        .bonsai-scope .bonsai-unified-input-icon { display: inline-flex; align-items: center; justify-content: center; opacity: 0.15 !important; }
        .bonsai-scope .bonsai-unified-input-icon svg { opacity: 1; }

        .bonsai-scope .bonsai-askbar-corner-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          opacity: 0.5 !important;
          transition: opacity ${ASK_READY_STATE_TRANSITION_MS}ms ease !important;
        }
        /*
          The small Ask button at the strip's right end (AskStripSendButtons.tsx): a
          22-point pill with a faint fill and edge, the word in small capitals and a send arrow. Five
          classes deep on purpose: the strip's button reset above squares off every other strip button
          and strips its padding, and section 7 clears every Ask-bar target's background.
        */
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-askbar-target.bonsai-ask-pill {
          position: relative !important;
          height: 22px !important;
          min-height: 22px !important;
          /* Never narrower than its own word and arrow: the Deck measured the content 5 px wider than the
             pill (56 in 51; letter-spacing after the last letter). */
          min-width: max-content !important;
          padding: 0 8px !important;
          margin: 0 0 0 3px !important;
          border: 1px solid rgba(255, 255, 255, 0.18) !important;
          border-radius: 4px !important;
          background: rgba(255, 255, 255, 0.1) !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 3px !important;
          box-sizing: border-box !important;
          font-size: ${textPx(12)} !important;
          font-weight: 800 !important;
          font-variant: small-caps !important;
          letter-spacing: 0.04em !important;
          line-height: 1 !important;
          color: ${ASK_LABEL_COLOR} !important;
          transition:
            color ${ASK_READY_STATE_TRANSITION_MS}ms ease,
            background-color ${ASK_READY_STATE_TRANSITION_MS}ms ease,
            opacity ${ASK_READY_STATE_TRANSITION_MS}ms ease !important;
        }
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-askbar-target.bonsai-ask-pill > span {
          color: inherit !important;
        }
        /* Words in the box: the brighter, ready look. */
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-askbar-target.bonsai-ask-pill.bonsai-ask-primary--ready {
          color: ${ASK_LABEL_READY_COLOR} !important;
          background: rgba(255, 255, 255, 0.14) !important;
        }
        /* While an answer is being written it rests: dimmed, and it cannot be pressed (disabled). */
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-askbar-target.bonsai-ask-pill.bonsai-ask-pill--resting {
          opacity: 0.38 !important;
        }
        /*
          Room for a thumb past the pill: the tap area reaches a few points further on every side,
          into the strip's ring room, so the target is about 31 by 61 points while the pill keeps its own size.
          A ::before, because the mode button already shows Decky's button leaves that one free.
        */
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-askbar-target.bonsai-ask-pill::before {
          content: "" !important;
          position: absolute !important;
          top: -4px !important;
          right: -5px !important;
          bottom: -5px !important;
          left: -4px !important;
          background: transparent !important;
        }
        /*
          The running game's name while it is a button (AskStripGameTag.tsx): 22 points high, a dark blue fill and
          edge. It may shrink to its icon in a full strip; the name inside is cut with "...".
        */
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-askbar-target.bonsai-ask-strip-game--button {
          height: 22px !important; min-height: 22px !important; max-width: 100% !important;
          padding: 0 7px !important; margin: 0 6px 0 7px !important;
          border: 1px solid rgba(120, 155, 198, 0.4) !important;
          border-radius: 4px !important;
          background: #1a2531 !important;
          display: inline-flex !important; align-items: center !important; justify-content: flex-start !important;
          gap: 5px !important; box-sizing: border-box !important; overflow: hidden !important;
          font-size: ${textPx(10)} !important; font-weight: 400 !important; font-style: italic !important;
          line-height: 1.2 !important; white-space: nowrap !important;
          color: #e4ecf4 !important;
        }
        /* While an answer is being written it rests: the plain name's look in the same room, so nothing moves. */
        .bonsai-scope .bonsai-unified-input-host .bonsai-unified-input-bottom-actions .bonsai-askbar-target.bonsai-ask-strip-game--resting {
          border-color: transparent !important;
          background: transparent !important;
          color: #8fa8c4 !important;
          opacity: 1 !important;
        }
        .bonsai-scope .bonsai-askbar-target { transition: background-color 120ms ease, box-shadow 120ms ease; border: none !important; }
        .bonsai-scope .bonsai-askbar-target:focus-visible {
          background: rgba(160, 189, 220, 0.16) !important; box-shadow: inset 0 0 0 1px rgba(200, 223, 245, 0.8);
        }
        .bonsai-scope .bonsai-attachment-preview-target:focus-visible,
        .bonsai-scope .bonsai-attachment-preview-target :focus-visible {
          background: rgba(176, 205, 235, 0.14) !important; box-shadow: inset 0 0 0 1px rgba(206, 229, 249, 0.9);
        }
        .bonsai-scope .bonsai-attachment-remove-target:focus-visible,
        .bonsai-scope .bonsai-attachment-remove-target :focus-visible {
          background: rgba(176, 205, 235, 0.22) !important; box-shadow: inset 0 0 0 1px rgba(206, 229, 249, 0.95); border-radius: 6px;
        }

        .bonsai-scope .bonsai-settings-inline-menu-host.bonsai-settings-accent-menu-open {
          overflow: visible;
          position: relative;
          z-index: 50;
        }
        .bonsai-scope .bonsai-settings-inline-menu-host .bonsai-accent-intensity-menu-floater {
          opacity: 1 !important;
          filter: none !important;
          backdrop-filter: none !important;
        }
        .bonsai-scope .bonsai-settings-inline-menu-host .bonsai-accent-intensity-menu-surface,
        .bonsai-scope .bonsai-settings-inline-menu-host .bonsai-accent-intensity-menu-surface > .Panel.Focusable {
          background-color: rgb(28, 36, 44) !important;
          opacity: 1 !important;
        }
        .bonsai-scope .bonsai-settings-inline-menu-host .bonsai-accent-intensity-menu-surface .bonsai-accent-intensity-menu-item {
          background-color: rgb(28, 36, 44) !important;
          opacity: 1 !important;
          mix-blend-mode: normal !important;
        }
        .bonsai-scope .bonsai-settings-inline-menu-host .bonsai-accent-intensity-menu-item--selected {
          background-color: rgb(40, 50, 62) !important;
        }

        `;
}
