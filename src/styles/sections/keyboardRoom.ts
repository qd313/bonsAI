/**
 * Title: Room for a tall question box above Steam's keyboard, on the Deck's own screen
 *
 * Purpose: With Steam's keyboard open there, the page is 254 points and the pane 203. A question box at its
 * full height (200) and the chips above it do not both fit, so the dock is held to the pane's height and
 * fills from the bottom: the chips go out at the top and the box stays whole.
 *
 * Used for: Folded into the plugin's one stylesheet by bonsaiScopeStylesheet.ts.
 *
 * Does not: Apply without the keyboard. The page is 454 there otherwise, 566 with the keyboard on a monitor,
 * and 1 while Quick Access is closed. What keeps the panel above the keyboard is src/shared/pageFit.ts.
 */
export function buildKeyboardRoomSection(): string {
  return `
        @media (min-height: 100px) and (max-height: 320px) {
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
        }
`;
}
