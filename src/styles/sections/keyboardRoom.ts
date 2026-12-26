/**
 * Title: Room for a tall question box above Steam's keyboard, on the Deck's own screen
 *
 * Purpose: With Steam's keyboard open there, the page is 254 points and the pane 203. A question box at its
 * full height (200) and the chips above it do not both fit, so the dock is held to the pane's height and
 * fills from the bottom: the chips go out at the top and the box stays whole. The download bar (56) steps
 * aside too, since nothing on it can be pressed while the keyboard has the buttons. It is back when that closes.
 *
 * Used for: Folded into the plugin's one stylesheet by bonsaiScopeStylesheet.ts.
 *
 * Does not: Apply without the keyboard. The page is 454 there otherwise, 566 with the keyboard on a monitor,
 * and 1 while Quick Access is closed. The limit is 430 and not 254 because the page may pass through every
 * height between: under 368 (424 with the bar), Steam's 116 points and a full-height box (200) no longer fit
 * in the pane, and bringing the box into view on the way moved the answer 41 points. What keeps the panel
 * above the keyboard is src/shared/pageFit.ts.
 */
export function buildKeyboardRoomSection(): string {
  return `
        @media (min-height: 100px) and (max-height: 430px) {
          .bonsai-scope .bonsai-main-tab-dock {
            max-height: var(--bonsai-tab-body-fit, none);
            justify-content: flex-end;
          }
          .bonsai-scope .bonsai-main-tab-dock > * {
            flex-shrink: 0;
          }
          /* Steam keeps 116 points clear at the pane's top. In 203 points that leaves no room for a tall
             box, and bringing the box into view would move the answer behind it. */
          .bonsai-scope .bonsai-decky-tabs-root [class*="TabContentsScroll"]:has(.bonsai-main-tab-dock:focus-within) {
            scroll-padding-top: 0 !important;
          }
          .bonsai-scope .bonsai-decky-tabs-root > .bonsai-job-bar {
            display: none !important;
          }
          .bonsai-scope.bonsai-qam-height-locked .bonsai-decky-tabs-root:has(> .bonsai-job-bar) [class*="TabContentsScroll"] {
            height: var(--bonsai-tab-body-height, auto) !important;
            max-height: var(--bonsai-tab-body-fit, 100%) !important;
          }
        }
`;
}
