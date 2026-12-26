/**
 * Title: Where each "turn this on" link stands, and the way back to it
 *
 * Purpose: A link to a permission opens Settings on the right switch, and B then goes back to the link. This file
 * holds the one table of where the links are (the tab, the folded section, and what to put the highlight on there) and
 * makes the way back out of it.
 *
 * Used for: usePermissionJump.ts, for every link at once: a link itself only names its permission.
 *
 * Solves: A tab is thrown away when another one shows, so the link's own button cannot be remembered across the jump.
 * What can be is the stop registered for that place, and the tab and the permission say which one it is. A link in
 * Settings itself is still on the page, so there the very control that was pressed takes the highlight back. When it
 * has been drawn anew meanwhile ("Open sections as you walk" shuts its section), or the page lacks the browser's focus,
 * a link that names itself (`data-bonsai-link`) is found again by the node kept under that name.
 *
 * Does not: Go to the switch or hear B (bonsaiSettingJump.ts and useSearchShortcut.ts do).
 *
 * Gotchas: The microphone message, the screenshot list's message and the save box's link show under the Kids lock only:
 * otherwise a small card asks on the spot (pressedAllow.ts). A link goes away once its permission is on. The highlight then lands on the nearest stop that is still
 * there: the row under it, else the section's line; on the main screen the question box. With the page's focus lost a
 * plain focus() moves no highlight, so a link in Settings then counts as gone too, and its row's own node is used.
 */
import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { panelLacksFocus } from "../../shared/dpad/lostFocusHop";
import { takeNavFocus, type NavFocusId } from "../../shared/dpad/navFocusRegistry";
import { uiGamepadFocusElement } from "../../shared/dpad/uiDocument";
import { focusInTabBody } from "../../shared/dpad/useTabBodyFocusScroll";
import { ringOnto, showPlace } from "../search-tab/bonsaiSettingJump";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";
import { PERMISSIONS_PLACE, type BonsaiCapabilityKey } from "./permissionDeepLink";

type LinkPlace = { section: string | null; takeRow: () => boolean };

/** On the main screen: the first of these stops that is there, else the question box. */
const onMain = (...stops: NavFocusId[]): LinkPlace => ({
  section: null,
  takeRow: () => [...stops, "unified-input" as const].some((stop) => takeNavFocus(stop)),
});
/** In a folded section: this row's own node. */
const inSection = (section: string, row: string): LinkPlace => ({ section, takeRow: () => takeHolderFocus(bonsaiSettingRowNav(row)) });

const LINKS: Readonly<Record<string, Partial<Record<BonsaiCapabilityKey, LinkPlace>>>> = {
  main: {
    microphone_access: onMain("chat-perm-hint-mic"),
    media_library_access: onMain("screenshot-grid", "screenshot-browser"),
    /* The save box's opener, "Save to Desktop note" in the chats menu, gives the highlight to the chat's name. */
    filesystem_write: onMain("chat-name"),
    steam_logs_read: onMain("chat-perm-hint-troubleshoot"),
  },
  settings: {
    microphone_access: inSection("voiceinput", "stt-model"),
    media_library_access: inSection("screenshot", "screenshot-notice"),
  },
  developer: { filesystem_write: inSection("logging", "dev-open-permissions") },
};

/** The way back to the link that was just pressed on `tab` about `capability`: for B, once the person is on the switch. */
export function wayBackToLink(tab: string, capability: BonsaiCapabilityKey): () => boolean {
  const { section, takeRow } = LINKS[tab]?.[capability] ?? onMain();
  const pressed = tab === PERMISSIONS_PLACE.tab ? uiGamepadFocusElement() : null;
  const name = pressed?.closest("[data-bonsai-link]")?.getAttribute("data-bonsai-link");
  return () => {
    showPlace({ tab, section }, PERMISSIONS_PLACE.tab);
    ringOnto({
      tab,
      section,
      takeRow: () => {
        if (!pressed?.isConnected || panelLacksFocus()) {
          return (name ? takeHolderFocus(bonsaiSettingRowNav(name)) : false) || takeRow();
        }
        focusInTabBody(pressed);
        return true;
      },
    });
    return true;
  };
}
