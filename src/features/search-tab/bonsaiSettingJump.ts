/**
 * Title: A jump to one of bonsAI's own settings, from the Search tab or a "turn this on" link, and B back
 *
 * Purpose: What happens when the person presses A on a row of the "bonsAI settings" group:
 * the tab the setting lives on is shown (the shell's own tab switch), the folded section it sits in is opened,
 * and Steam's ring goes onto the setting's row, or onto its section's line when the row cannot take the ring.
 * B from there (useSearchShortcut.ts) comes back to the Search tab with the same word, game and match, the way
 * the Back line over a chat does. A link to a permission inside Settings makes the same jump (`startSettingJump`)
 * with its own way back (permissionLinks.ts). While the permissions are still a tab of their own, an entry there arms
 * the older permission jump instead, which lands the ring on the switch when that tab is drawn.
 *
 * Used for: SearchTab.tsx (A on a row), usePermissionJump.ts and permissionLinks.ts (a link, and the way back to it)
 * and useSearchShortcut.ts (B, and the end of the jump).
 *
 * Solves: Opening a given section and landing the ring on a given row. It has the same shape as the permission
 * jump (remember where we are going, switch, then take the ring once the tab has drawn, retried because Steam
 * moves it as the tab settles), and is kept as a sibling rather than folded into the permission registry.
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
 *     again and the AI models button would stay below the panel (seen on the Deck). Later looks, up to 4 seconds, do the same for a row pushed down by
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
import { isSectionOpen, openSection, personPressCount, setOpenSections } from "../folded-tabs/foldedTabsStore";
import { takeFoldLine } from "../folded-tabs/FoldedSection";
import type { PermissionFocusTargetId } from "../permissions/permissionDeepLink";
import { armPermissionJump, consumePermissionJumpReturnTab } from "../permissions/permissionJumpRegistry";
import { bonsaiSectionIds, type BonsaiSettingEntry, type BonsaiSettingTab } from "./bonsaiSettingsIndex";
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

/** A place in one of the tabs: a row in the index, or a permission's switch. */
export type SettingPlace = Pick<BonsaiSettingEntry, "tab" | "section" | "row">;

/** How a jump comes back: where it started, what B does, and Search's match when it was Search's. */
type JumpStart = { from: string; goBack: () => boolean; matchKey?: string };

type LiveJump = { to: SettingPlace } & JumpStart;

let live: LiveJump | null = null;
let timers: number[] = [];

function cancelRingTries(): void {
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
}

/** Where the ring goes: the tab and section, for the section's line, and Steam's transfer onto the row itself. */
type RingPlace = { tab: string; section: string | null; takeRow: () => boolean };

/**
 * Try the ring at each wait and keep the control it landed on in view (the header's Gotchas); a newer call takes over.
 * The old Permissions tab takes its own ring (`tabTakesRing`), so there only the view is kept.
 */
export function ringOnto({ tab, section, takeRow }: RingPlace, tabTakesRing = false): void {
  cancelRingTries();
  const startedAt = performance.now();
  const presses = personPressCount();
  let taken: "row" | "line" | "by the tab" | null = tabTakesRing ? "by the tab" : null;
  /** A transfer has just been made and Steam marks the control a moment later: the ring is read at the next look. */
  let unread = false;
  /** The control the jump left the ring on. */
  let landed: HTMLElement | null = null;
  /** Where the page stood after the first later look; the looks after it end if something else has moved it. */
  let leftAt: number | null = null;
  const pageAt = () => findTabContentsScroll(landed)?.scrollTop ?? 0;
  const personMovedOn = () =>
    personPressCount() !== presses ||
    (!unread && uiGamepadFocusElement() !== landed) ||
    (leftAt !== null && Math.abs(pageAt() - leftAt) >= 1);

  const take = (i: number): "row" | "line" | null => {
    const trying = i < RING_TRIES_MS.length;
    if (tabTakesRing || (!trying && taken === "row")) return null;
    if (takeRow()) return "row";
    return trying && taken !== "row" && i >= LINE_FROM_TRY && section !== null && takeFoldLine(tab, section) ? "line" : null;
  };
  const look = (i: number) => {
    const trying = i < RING_TRIES_MS.length;
    if (!trying && personMovedOn()) return cancelRingTries();
    if (taken !== null && (trying || unread)) landed = uiGamepadFocusElement();
    const now = take(i);
    unread = now !== null && now !== taken;
    taken = now ?? taken;
    /* Not while unread: `landed` is then the control the ring has just left. */
    if (landed && !unread && !keepTabBodyStopInView(landed, startedAt) && !trying) return cancelRingTries();
    if (!trying) leftAt = pageAt();
  };
  [...RING_TRIES_MS, ...LATER_LOOKS_MS].forEach((ms, i) => timers.push(window.setTimeout(() => look(i), ms)));
}

/**
 * Show a tab with a section of it open. A real switch closes the tab's sections first, so only this one is open;
 * coming `from` the same tab, whatever is open stays open, or the page would jump under the person.
 */
export function showPlace({ tab, section }: { tab: string; section: string | null }, from: string): void {
  switchToTab(tab);
  if (section === null) return;
  if (from !== tab) return openSection(tab, [], section);
  const ids = bonsaiSectionIds(tab as BonsaiSettingTab);
  setOpenSections(tab, ids, new Set([...ids.filter((id) => isSectionOpen(tab, ids, id)), section]));
}

/** The jump that is live (the setting's tab and the match that started it), or null. */
export function liveBonsaiSettingJump(): { tab: string; matchKey?: string } | null {
  return live ? { tab: live.to.tab, matchKey: live.matchKey } : null;
}

/** The jump is over (B, or the person went to another tab): stop trying the ring and forget it. */
export function endBonsaiSettingJump(): void {
  if (!live) return;
  const wasPermission = live.to.tab === "permissions";
  live = null;
  cancelRingTries();
  if (wasPermission) consumePermissionJumpReturnTab();
}

/**
 * Show a setting's tab, open its section, take the ring, and remember what B does. False when the plugin root has not
 * handed in the tab switch (nothing is armed then). A jump already live is replaced.
 */
export function startSettingJump(to: SettingPlace, start: JumpStart): boolean {
  if (!hasTabSwitch()) return false;
  endBonsaiSettingJump();
  live = { to, ...start };
  const onOldTab = to.tab === "permissions";
  /* The Permissions tab lands the ring itself when it draws (PermissionsTab's mount effect), from what is armed here. */
  if (onOldTab) armPermissionJump("search", to.row as PermissionFocusTargetId);
  showPlace(to, start.from);
  ringOnto({ tab: to.tab, section: to.section, takeRow: () => takeHolderFocus(bonsaiSettingRowNav(to.row)) }, onOldTab);
  return true;
}

/** A on a bonsAI setting in the Search tab. */
export function startBonsaiSettingJump(entry: BonsaiSettingEntry, context: BonsaiSettingJumpContext): boolean {
  return startSettingJump(entry, { from: "search", goBack: () => returnToSearchTab(context), matchKey: context.matchKey });
}

/** B from the setting's tab: end the jump and go back to where it started. False when no jump is live. */
export function backFromBonsaiSettingJump(): boolean {
  const jump = live;
  if (!jump) return false;
  endBonsaiSettingJump();
  return jump.goBack();
}

/** Back to a fresh state, and the row holders emptied; for the tests. */
export function resetBonsaiSettingJump(): void {
  live = null;
  cancelRingTries();
  clearBonsaiSettingRowNavs();
}
