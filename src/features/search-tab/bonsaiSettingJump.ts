/**
 * Title: A on one of bonsAI's own settings in the Search tab: the jump there, and B back
 *
 * Purpose: What happens when the person presses A on a row of the "bonsAI settings" group (plan 96, lane N2):
 * the tab the setting lives on is shown (the shell's own tab switch), the folded section it sits in is opened,
 * and Steam's ring goes onto the setting's row, or onto its section's line when the row cannot take the ring.
 * B from there (useSearchShortcut.ts) comes back to the Search tab with the same word, game and match, the way
 * the Back line over a chat does. A Permissions entry arms the existing permission jump instead, which lands the
 * ring on the switch when the tab is drawn, with the Search tab as the tab to come back to.
 *
 * Used for: SearchTab.tsx (A on a row) and useSearchShortcut.ts (B, and the end of the jump).
 *
 * Solves: Nothing opened a given section and landed the ring on a given row: the only jump into one of
 * bonsAI's own rows was the permission jump. This is the same shape (remember where we are going, switch, then
 * take the ring once the tab has drawn, retried because Steam moves it as the tab settles), kept as a sibling
 * rather than folded into the permission registry so the permission jump's tests and device checks stay as
 * they were.
 *
 * Does not: Search, or draw anything. Does not move the ring across containers any other way than Steam's own
 * transfer onto a registered nav node (`takeHolderFocus`, `takeFoldLine`): no page search, no plain `focus()`.
 *
 * Gotchas:
 *   - The shell's tab switch closes every folded section, so the section is opened after the switch, never before.
 *   - A closed section does not draw its rows, so the row's nav node is not there until the section is open and
 *     drawn; the ring is tried at 100, 220, 420 and 700 ms after the press. The row is tried every time (so a
 *     claim Steam undid is made again); the section's line is the fallback, from the third try on, only when the
 *     row has never taken the ring.
 *   - The page is placed again at every look, not only when the ring lands. The shell's arrival code puts the page
 *     back at its top at 0, 16 and 80 ms counted from when the tab was drawn, not from the press, so its last look can
 *     come after the first landing; taking a ring the row already holds makes no focus event, so nothing scrolled
 *     again and the AI models button stayed below the panel (Deck 2026-12-15, workshop:test-evidence/
 *     plan111-P107-M2-AI-MODELS-01-pc.json). Later looks, up to 4 seconds, do the same for a row pushed down by
 *     lines drawn late, and hand the ring on to a row drawn late. They never take a
 *     section's line again, and they end for good once the person moves the ring, presses a section line, touches the
 *     tab, or anything else has scrolled the page since the look before (the right stick moves no ring).
 *   - A row's nav node is a module-level holder (bonsaiSettingRowNav.ts), the Back line's pattern: the row hands
 *     it to its `Focusable` as `navRef`, Steam fills it in on mount and empties it on unmount, so there is
 *     nothing to register or unregister.
 */
import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { uiGamepadFocusElement } from "../../shared/dpad/uiDocument";
import { findTabContentsScroll } from "../../shared/dpad/chatPanelScroll";
import { keepTabBodyStopInView } from "../../shared/dpad/useTabBodyFocusScroll";
import { openSection, personPressCount } from "../folded-tabs/foldedTabsStore";
import { takeFoldLine } from "../folded-tabs/FoldedSection";
import type { PermissionFocusTargetId } from "../permissions/permissionDeepLink";
import { armPermissionJump, consumePermissionJumpReturnTab } from "../permissions/permissionJumpRegistry";
import { bonsaiSectionIds, type BonsaiSettingEntry } from "./bonsaiSettingsIndex";
import { bonsaiSettingRowNav, clearBonsaiSettingRowNavs } from "./bonsaiSettingRowNav";
import { hasTabSwitch, returnToSearchTab, switchToTab } from "./searchJumpStore";

/** What the Search tab was showing when the row was pressed, so the way back finds the same place. */
export type BonsaiSettingJumpContext = { word: string; game: string | null; matchKey: string };

/** The waits, in ms after the press, at which the ring is tried. */
const RING_TRIES_MS = [100, 220, 420, 700];
/** From this try on (the third), a row that has never taken the ring is given up on and the section's line takes it. */
const LINE_FROM_TRY = 2;
/** The later waits, at which a ring still where the jump left it is kept in view while the tab goes on drawing. */
const LATER_LOOKS_MS = [1000, 1500, 2500, 4000];

type LiveJump = { entry: BonsaiSettingEntry; context: BonsaiSettingJumpContext };

let live: LiveJump | null = null;
let timers: number[] = [];

function cancelRingTries(): void {
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
}

/**
 * Try the ring at each wait, for `jump`, and keep the control it landed on in view (the header's Gotchas); a jump that
 * has ended or been replaced stops. The Permissions tab takes its own ring, so there only the view is kept.
 */
function scheduleRing(jump: LiveJump): void {
  cancelRingTries();
  const { entry } = jump;
  const holder = bonsaiSettingRowNav(entry.row);
  const startedAt = performance.now();
  const presses = personPressCount();
  let claimed = false;
  /** The control the jump left the ring on. */
  let landed: HTMLElement | null = null;
  /** Where the page stood after the first later look; the looks after it end if something else has moved it. */
  let leftAt: number | null = null;
  const pageAt = () => findTabContentsScroll(landed)?.scrollTop ?? 0;
  const personMovedOn = () =>
    personPressCount() !== presses || uiGamepadFocusElement() !== landed || (leftAt !== null && Math.abs(pageAt() - leftAt) >= 1);

  const takeRow = (): boolean => {
    const took = takeHolderFocus(holder);
    claimed = claimed || took;
    return took;
  };
  const take = (i: number): boolean => {
    if (takeRow()) return true;
    return !claimed && i >= LINE_FROM_TRY && entry.section !== null && takeFoldLine(entry.tab, entry.section);
  };
  const look = (i: number) => {
    if (live !== jump) return;
    const trying = i < RING_TRIES_MS.length;
    if (!trying && personMovedOn()) return cancelRingTries();
    if (entry.tab === "permissions") {
      if (trying) landed = uiGamepadFocusElement();
    } else if (trying ? take(i) : !claimed && takeRow()) {
      landed = uiGamepadFocusElement();
    }
    if (landed && !keepTabBodyStopInView(landed, startedAt) && !trying) return cancelRingTries();
    if (!trying) leftAt = pageAt();
  };
  [...RING_TRIES_MS, ...LATER_LOOKS_MS].forEach((ms, i) => timers.push(window.setTimeout(() => look(i), ms)));
}

/** The jump that is live (the setting's tab and the match that started it), or null. */
export function liveBonsaiSettingJump(): { tab: string; matchKey: string } | null {
  return live ? { tab: live.entry.tab, matchKey: live.context.matchKey } : null;
}

/** The jump is over (B, or the person went to another tab): stop trying the ring and forget it. */
export function endBonsaiSettingJump(): void {
  if (!live) return;
  const wasPermission = live.entry.tab === "permissions";
  live = null;
  cancelRingTries();
  if (wasPermission) consumePermissionJumpReturnTab();
}

/**
 * A on a bonsAI setting: show its tab, open its section, take the ring. False when the plugin root has not
 * handed in the tab switch (nothing is armed then). A jump already live is replaced.
 */
export function startBonsaiSettingJump(entry: BonsaiSettingEntry, context: BonsaiSettingJumpContext): boolean {
  if (!hasTabSwitch()) return false;
  endBonsaiSettingJump();
  const jump: LiveJump = { entry, context };
  live = jump;
  if (entry.tab === "permissions") {
    /* The Permissions tab lands the ring itself when it draws (PermissionsTab's mount effect), from what is armed here. */
    armPermissionJump("search", entry.row as PermissionFocusTargetId);
  }
  switchToTab(entry.tab);
  if (entry.tab !== "permissions") {
    if (entry.section) openSection(entry.tab, bonsaiSectionIds(entry.tab), entry.section);
  }
  scheduleRing(jump);
  return true;
}

/** B from the setting's tab: end the jump and go back to the Search tab, on the same word, game and match. False when no jump is live. */
export function backFromBonsaiSettingJump(): boolean {
  const jump = live;
  if (!jump) return false;
  endBonsaiSettingJump();
  return returnToSearchTab(jump.context);
}

/** Back to a fresh state, and the row holders emptied; for the tests. */
export function resetBonsaiSettingJump(): void {
  live = null;
  cancelRingTries();
  clearBonsaiSettingRowNavs();
}
