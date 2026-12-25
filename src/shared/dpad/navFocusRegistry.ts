/**
 * Title: Sending the controller's highlight to a different part of the screen
 *
 * Purpose: The Steam Deck's controller does not click on things — it moves a highlight ("focus")
 * from one control to the next, and Steam itself, not the plugin, decides which element that
 * highlight sits on. Most of the screen is one connected area, so the highlight moves normally
 * with the D-pad. A few places on the Main tab — the strip that shows what game is running, the
 * tab bar above the chat, and the permission-hint rows shown under the transcript — sit in their own
 * separate areas, and moving the highlight into one of those from the reply row needs a
 * different trick than an ordinary D-pad move. This file is that trick: each of those areas
 * registers itself here while it is on screen, and this file's `takeNavFocus()` is the one
 * approved way to move the controller's highlight into one of them.
 *
 * Used for: the handful of places in the Main tab's focus map (`liveTurnFocusGraph`) that jump
 * out of the reply row into one of those separate areas.
 *
 * Solves: the obvious way to move focus in the browser — calling `.focus()` on an element —
 * changes what the browser itself thinks is focused, but does not move Steam's own highlight.
 * The two can end up disagreeing: the browser says one control is focused while Steam's ring is
 * showing on a different one, or showing nowhere at all. When that happens, the highlight looks
 * stuck (or vanishes) while the player's D-pad presses are actually landing somewhere else that
 * never moved.
 *
 *   This has been measured on the Deck twice, in two different spots, not guessed at:
 *   - Moving into the game-context strip with a plain `.focus()` changed the
 *     browser's own idea of what was focused, but Steam's ring stayed on the Retry button for a
 *     moment and then disappeared entirely. Three D-pad presses afterward all still went to the
 *     reply row, and each one was logged as a successful move.
 *   - The same mistake in a different row — the
 *     troubleshooting permission-hint row below the transcript used a plain `.focus()` call
 *     (`focusDeckOwner`) instead of this file, and hit a second problem at the same time: on
 *     a real Deck, none of these rows carry the `tabindex` attribute Steam is supposed to look
 *     for, so `focusDeckOwner`'s safety check — "add `tabindex="-1"` if the row does not already
 *     have one" — stamped it onto the wrong element and removed that whole row from Steam's list
 *     of things the controller can reach at all.
 *
 *   The one call that actually moves Steam's own highlight is `navRef.current.TakeFocus()`
 *   (Steam calls this `BTakeFocus` internally), and that is what this file's `takeNavFocus()`
 *   calls. A plain `.focus()` is not a smaller or simpler version of the same thing — it moves
 *   something Steam does not see.
 *
 * Does not: replace `.focus()` for moves that stay inside one of these areas. Those already
 * work, because the highlight only needs this special handling when it crosses from one separate
 * area into another — the spoiler-text hiding feature is one example of a move that does not
 * need this file.
 *
 * Gotchas:
 *   - Removing a registration has to check that the thing being removed is still the thing that
 *     was registered, not just delete whatever is there (`unregisterNavFocus`). Two copies of the
 *     same screen element can briefly both be alive — reopening a panel, switching tabs, a
 *     development-only double-render — and if a newer copy registers first and an older copy's
 *     cleanup then deletes unconditionally, the newer, still-visible copy loses its registration
 *     and nothing can move the highlight to it any more. When that happened, the code that hit it
 *     fell back to a plain `.focus()` to cross into a different area, the same failure described
 *     above: the press is reported as handled, but
 *     nothing visibly moves.
 */

import { uiWindowMissingFocus } from "./uiDocument";

export type NavFocusId = "preset-carousel" | "unified-input"
  | "tab-bar"
  /** The small Ask button and the X beside it, at the question box strip's right end (AskStripSendButtons.tsx).
   *  Down from the box and the strip's own hops onto them are Steam's transfer, which still moves the ring
   *  while the panel's page has lost the browser's focus; a plain focus() then does not. */
  | "ask-primary" | "ask-strip-clear"
  /** The paperclip and the mode button in the same strip: Left and Right from the question box. */
  | "ask-paperclip" | "ask-mode"
  /** The running game's name in the same strip, while it is a button (AskStripGameTag.tsx): the strip's own Left and
   *  Right, and the way back from the list of missing achievements. */
  | "ask-game"
  /** The mic, or Stop in its place, in the same strip: the way back Up from the download bar's Cancel. */
  | "ask-mic"
  /** An attached screenshot's row under the box: the stop between the strip and the download bar. */
  | "ask-attachment-row"
  /** The card at the end of the chat (ChatEndSlot.tsx), in the place of an old hint about troubleshooting — see
   *  MainTabChatTranscript.tsx's `focusChatPermissionHintRow`. */
  | "chat-perm-hint-troubleshoot"
  /** The same row's node while it holds the button under a refusal (ChatTranscriptHintRows.tsx): "Ask anyway" under
   *  the low-memory warning, or "Open the Ollama tab" under "The AI is not set up". The question box's Up asks for
   *  it before the chips, so that button is one press away. */
  | "answer-row-button"
  /** "Show the rest" and "Show less" at the foot of a long answer (answer/fold/answerFoldButton.ts). Not in the
   *  question box's own Up: the suggestion chips are nearer. */
  | "answer-fold"
  /** The mic hint row under the question box (MainTabMicPermissionHintRow.tsx): Open Permissions and
   *  Dismiss side by side; Up and Dismiss hand the ring to the question box. */
  | "chat-perm-hint-mic"
  /** The recent-screenshots picker (MainTabScreenshotBrowser.tsx): the whole box, whose first stop is its Back
   *  button, and the grid of pictures, whose first stop is the newest one. Opening the picker hands the ring to
   *  the grid once pictures are listed, else to the box. */
  | "screenshot-browser" | "screenshot-grid"
  /** One per Permissions-tab capability row — see permissionJumpRegistry.ts's `focusOwnerById`.
   *  A plain `.focus()` on a registered element it climbed to made the jump land on "Back to Main"
   *  instead of the armed toggle: the same cross-container failure this whole file exists for. */
  | "permissions-row-game-context-read" | "permissions-row-filesystem-write"
  | "permissions-row-microphone-access"
  | "permissions-row-internet-downloads"
  /** The Session tab's "What the AI remembers" card: where the ring goes when Sum up finishes
   *  (a plain focus() there left Steam's ring on the button). */
  | "session-summary-card"
  /** The Show details line while it stands in the chip's place above the question box (DetailsSlot.tsx). */
  | "details-slot-line"
  /** The first-time setup's card on the empty chat, its Stop or Start again (FirstRunSetupCard.tsx). */
  | "first-run-setup-card"
  /** The bar at the bottom of the panel while a download's card is out of sight: its Cancel, and its "2 jobs" chip
   *  (downloads/JobBar.tsx). Outside Steam's pane, so every way onto them is a transfer. */
  | "job-bar" | "job-bar-more"
  /** The newest question's row while it is closed: the chips' Up lands here, the stop right
   *  above them, registered by useLiveTurnHeaderRingRestore.ts. */
  | "newest-closed-question"
  /** "The chat is summed up", the note at the chat's end while it stands (ChatSumUpEnd.tsx): the last stop of the
   *  turns, over the hint row and the slot above the question box. */
  | "sum-up-note"
  /** The chat's name in Decky's title bar (ChatTitleView.tsx): outside bonsAI's box, so
   *  every way onto it is a transfer. Registered by chatNameNav.ts. */
  | "chat-name"
  /** The + and the delete icon at the two ends of the chat's name row: same view, same rule.
   *  Registered by chatRowIconNav.ts. */
  | "chat-name-new" | "chat-name-delete"
  /** One per tab body except Main (TabBodyFocusRoot): the collapsing bar's Down hands the ring here. */
  | `tab-body:${string}`
  /** The About tab's block of link buttons and QR code (AboutLinks.tsx): Down from the Reply language row hands the
   *  ring here, and Steam's transfer onto a container lands on its first stop, GitHub. Without it Steam's own step
   *  from the language dropdown, which sits on the right of its row, would pick the QR code beside the buttons. */
  | "about-links"
  /** The Default button of the Settings tab's "How much to hide" row (SettingsTabSpoilerTierRow.tsx): Down from the
   *  "Hide spoilers until I tap" switch hands the ring here, so the row is always entered on its middle button. */
  | "spoiler-tier-default"
  /** A folded tab's section lines and its floating Open all button (src/features/folded-tabs). */
  | `fold-line:${string}` | `fold-all:${string}`;

/** The object Steam assigns to a `navRef`: a thin wrapper over the nav node. */
type SteamNavNode = { TakeFocus?: (gamepad?: boolean) => unknown };

/** What a caller passes in — a React ref object Steam populates. */
export type NavRefHolder = { current: SteamNavNode | null | undefined };

const navRefs = new Map<NavFocusId, NavRefHolder>();

/**
 * Register a `navRef` holder for a focus target.
 *
 * Pass the same object to the component's `navRef` prop. Steam fills in `.current` once the node is
 * mounted and navigable; until then `takeNavFocus` simply reports false and the caller falls back.
 * Pair every call with `unregisterNavFocus(id, thatSameHolder)` in the effect's cleanup — never a
 * bare delete, for the reason written on that function.
 */
export function registerNavFocus(id: NavFocusId, holder: NavRefHolder): void {
  navRefs.set(id, holder);
}

/**
 * Drop a registration on unmount — but ONLY if this holder is still the one registered.
 *
 * The identity check is the whole point, and it is not defensive coding. Every caller registers in
 * a `useEffect` and unregisters in its cleanup, and React does not promise that an old instance's
 * cleanup runs before a new instance's setup. Whenever two instances of the same component are
 * briefly alive at once — a panel reopen, a tab switch, a remount under a new key, StrictMode's
 * double-invoke — the order can be: new instance registers, THEN old instance's cleanup runs. With
 * an unconditional `delete`, that cleanup would wipe the live instance's entry, and the id would be left
 * with no registration at all while its component sat on screen.
 *
 * What that cost a user, measured as a symptom rather than a cause: `takeNavFocus` then returns
 * false, the caller falls through to its next option — which for several of these hops is a plain
 * `focus()` across a container boundary — and a plain `focus()` moves `document.activeElement`
 * without moving Steam's ring, while the handler still reports the press as handled. The press
 * arrives, nothing visibly moves, and Steam's ring and the page's own focus end up on different
 * elements. That is the exact signature recorded for the "Down stops half way and the Ask button
 * cannot be reached" bug, including why reopening the panel does not clear it (the same racing
 * order happens again) and why restarting the loader does (the module, and this Map, are new).
 */
export function unregisterNavFocus(id: NavFocusId, holder: NavRefHolder): void {
  if (navRefs.get(id) === holder) navRefs.delete(id);
}

/**
 * Ask the panel's own window for the browser's focus, but only while the panel is on screen
 * without it. Returns true when it asked. With the focus already there — every ordinary case — it
 * reads two values and does nothing else.
 *
 * Measured on the Deck with a game running: after Quick Access reopened without
 * that focus, each plain `focus()` hop moved the page's focus while Steam's ring stayed behind, and
 * nothing short of closing the game put them back together for good. Why a plain hop splits there:
 * see
 * `uiWindowMissingFocus`. Asking the window, never Steam, is deliberate — no Steam object is
 * touched. A window that refuses is ignored; the caller goes on exactly as it did before.
 */
export function refocusPanelWindowIfLost(): boolean {
  const win = uiWindowMissingFocus();
  if (!win) return false;
  try {
    win.focus();
  } catch {
    /* refused: nothing changes, which is where every caller already was */
  }
  return true;
}

/**
 * Hand gamepad focus to a registered target. Returns false when the target is not mounted, when
 * Decky did not populate the ref, or when Steam declines the move — in every one of those cases the
 * caller should fall through to its next option rather than treat the press as handled.
 *
 * A transfer is the plugin putting Steam's ring inside the panel, so the panel's page should hold
 * the browser's focus when it lands; `refocusPanelWindowIfLost` asks for it first when it is
 * missing. That is also what lets a panel already caught in the split state heal on its
 * next transfer, rather than only until the next plain hop.
 */
export function takeNavFocus(id: NavFocusId): boolean {
  const node = navRefs.get(id)?.current;
  if (!node || typeof node.TakeFocus !== "function") return false;
  refocusPanelWindowIfLost();
  try {
    // `true` marks this as a gamepad-sourced move, which is what a D-pad press is.
    return node.TakeFocus(true) !== false;
  } catch {
    return false;
  }
}

/** Test-only reset. */
export function resetNavFocusRegistry(): void {
  navRefs.clear();
}
