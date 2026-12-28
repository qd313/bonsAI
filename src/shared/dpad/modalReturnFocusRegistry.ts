/**
 * Title: Where to put the D-pad after a popup closes
 *
 * Purpose: When a person opens a full-screen popup — the character picker,
 * the models hub, and so on — and then closes it, this is what sends the
 * D-pad's focus ring back to the exact button that opened it, instead of
 * leaving it wherever Steam happens to land.
 *
 * Used for: Every popup opened from the plugin's main screen: help,
 * save-to-desktop, the character picker, the models hub, chat rename, the
 * tab bar, and the two Settings data-clearing confirmations.
 *
 * Solves: Without it, closing a popup puts a person back on the right tab but
 * not on the button they had pressed, so they have to walk the whole panel
 * again with the D-pad to find where they were.
 *
 * Does not: Decide which tab is showing — useBonsaiPluginShell owns that.
 * This only owns the one button focus lands on once a tab is showing.
 *
 * A button has to register itself here while it is on screen, rather than
 * this file going looking for it, because searching the page directly for
 * "whatever is focused" is unreliable on the Deck and can land focus
 * somewhere wrong (see the Decky focus-graph rule in AGENTS.md). If the
 * button that opened a popup is not on screen by the time the popup
 * closes, focus is simply left where it is — nothing else happens.
 */
import { isCancelDeckButtonEvent, isOkDeckButtonEvent, isPressDeckEvent } from "./focusNavigation";
import { elementHasGamepadFocus, getUiDocument } from "./uiDocument";

/** The A or B that closed the box may still be arriving at the panel this soon after; any other press is the person's. */
const CLOSING_PRESS_MS = 150;

/**
 * Listens, while a return is still trying, for the person pressing something: their press always wins.
 * Only a press counts. Steam moves the ring by itself for a moment after a box closes, so where the ring
 * stands says nothing, and every press that moves it is heard at the panel's document.
 */
function watchForThePerson() {
  const doc = getUiDocument();
  const armedAt = Date.now();
  const types = ["vgp_onbuttondown", "keydown", "pointerdown"];
  let pressed = false;
  const heard = (evt: Event) => {
    if (evt.type === "vgp_onbuttondown") {
      if (!isPressDeckEvent(evt)) return;
      if (Date.now() - armedAt < CLOSING_PRESS_MS && (isOkDeckButtonEvent(evt) || isCancelDeckButtonEvent(evt))) return;
    }
    pressed = true;
  };
  types.forEach((type) => doc.addEventListener(type, heard, true));
  return {
    pressed: (): boolean => pressed,
    stop(): void {
      types.forEach((type) => doc.removeEventListener(type, heard, true));
    },
  };
}

/** One id per control that can open a modal. Two entry points to the same modal need two ids. */
export type ModalReturnFocusId =
  | "plugin-help"
  | "desktop-note-save"
  | "character-picker-settings"
  /**
   * The AI tab's one "AI models" button (OllamaModelsButton.tsx), in its first section, "AI and models".
   * It is the box's only opener, so it has the one id. On the Deck an opener that remembered nothing
   * left the ring on Steam's Quick Access rail after B, outside the plugin altogether.
   */
  | "ollama-models-hub"
  /**
   * AI and models' "Update the AI" / "Install Ollama" button, whose box is the download
   * notice. On the Deck the ring went to the AI tab bar once that box closed.
   */
  | "ollama-local-setup"
  /**
   * The AI tab's Find LAN button, for its ask-first box. Without an id, B on the box put the ring on the
   * tab bar while the other boxes gave it back to their opener.
   */
  | "ollama-find-lan"
  /**
   * The Knowledge base section's two buttons whose boxes rebuild the tab on close:
   * the Download / Update button (its "Choose download location" box; also where the ring goes once
   * Remove has removed the library, since the Remove button is gone by then) and Remove itself.
   * On the Deck the ring went to the AI tab bar without them.
   */
  | "kb-download"
  | "kb-remove"
  /** The library's "Pull nomic-embed-text" button, for its download notice's box. */
  | "kb-nomic-pull"
  /**
   * The Voice input section's install button, and the card's Cancel once the install runs: its
   * download notice's box ("Turn on internet downloads?", or the once-per-site notice) rebuilds the tab on close.
   */
  | "voice-install"
  /** The library's "Lowered notes" row's Clear button, for its "Clear lowered notes?" box. */
  | "kb-lowered-clear"
  | "chat-slot-rename"
  /** The tab bar: where a picker's return lands when its opener is gone. */
  | "tab-bar"
  /** Settings -> Data's two confirm-modal openers. */
  | "settings-clear-cache"
  | "settings-clear-all-data"
  /** About's Answer language row, for Steam's own list of languages (languageRowReturn.ts). */
  | "settings-answer-language"
  /** The Session context strip's own Clear button. */
  | "session-context-clear"
  /**
   * The Session tab's own Clear button, inside a turn's Show details panel — a distinct id from
   * "session-context-clear" above (the standalone strip) so the two do not fight over one registry
   * entry while both can be on screen at once.
   */
  | "session-tab-clear"
  /** AI tab's two "Set ... model try order..." openers. */
  | "ollama-text-try-order"
  | "ollama-vision-try-order"
  /** The Developer tab's Thinking row, whose first turning on opens the thinking notice. */
  | "developer-tune-thinking";

/**
 * Steam's own transfer onto a return target that sits in another Steam container, where a plain
 * `focus()` does not move the ring: the chat's name in Decky's title bar. Returns
 * whether Steam took it; whether the ring really landed is still read off the element.
 *
 * `drawnNow` is for a target that closing a box draws anew, later than the box's close: it gives the
 * element drawn at the moment of the check (null while there is none), in place of the one registered as
 * the box opened, which is gone by then. Such a return is also tried for longer.
 */
export type ModalReturnTransfer = (() => boolean) & { drawnNow?: () => HTMLElement | null };

/* Such a target is drawn when the new screen is: soon as a rule, a second or two later when a list has to be
   read first (the three short tries had all passed by then on the Deck, and the ring stayed on Quick Access's
   own heading). So for 2.7 seconds: every twentieth of a second at first, then every tenth. */
const DRAWN_LATE_DELAYS_MS = [0, ...Array<number>(20).fill(50), ...Array<number>(17).fill(100)];

/** After such a return, how often and how many times to look whether Steam moved the ring off again. */
const HOLD_CHECK_MS = 100;
const HOLD_CHECKS = 10;
/** A ring that will not stay is not fought over for ever. */
const HOLD_MAX_TAKES = 3;

const owners = new Map<ModalReturnFocusId, HTMLElement>();
const transfers = new Map<ModalReturnFocusId, ModalReturnTransfer>();
let pendingReturn: ModalReturnFocusId | null = null;

/**
 * In: an id naming which button this is, the button's own element (or
 * null, which is how a ref callback reports "this unmounted"), and, for a
 * button outside the plugin's own box, Steam's transfer onto it.
 * Out: nothing — it just remembers or forgets the button.
 * Can go wrong: nothing — a button registering itself twice just replaces
 * the earlier entry, transfer included.
 */
export function registerModalReturnFocusOwner(
  id: ModalReturnFocusId,
  el: HTMLElement | null,
  transfer?: ModalReturnTransfer,
): void {
  if (el) owners.set(id, el);
  else owners.delete(id);
  if (el && transfer) transfers.set(id, transfer);
  else transfers.delete(id);
}

/**
 * In: which button is about to open a popup.
 * Out: nothing — remembers the id for whichever restore call happens once
 * the popup closes.
 * Can go wrong: nothing. Called by the button's own tap handler, so which
 * button opened the popup is always known for certain rather than guessed.
 */
export function rememberModalReturnFocus(id: ModalReturnFocusId): void {
  pendingReturn = id;
}

/**
 * In: nothing.
 * Out: nothing — forgets whichever button was remembered.
 * Can go wrong: nothing.
 */
export function clearModalReturnFocus(): void {
  pendingReturn = null;
}

/**
 * In: nothing.
 * Out: the remembered button's id, or null if none is remembered.
 * Can go wrong: nothing — read-only, does not consume the value.
 */
export function peekModalReturnFocus(): ModalReturnFocusId | null {
  return pendingReturn;
}

/**
 * In: nothing — reads whichever button was remembered.
 * Out: true if the D-pad ring actually landed on that button, false if
 * there was nothing remembered or the button is not on screen right now.
 * Can go wrong: the remembered id is cleared either way, on success or
 * failure — a close that cannot restore focus must not leave the id
 * armed for some later, unrelated popup close to pick up by accident.
 */
export function restoreModalReturnFocus(): boolean {
  const id = pendingReturn;
  pendingReturn = null;
  if (!id) return false;
  return focusOwnerById(id);
}

/**
 * In: the target a return has just landed on, and the watch for the person's own presses.
 * Out: nothing. For a second the ring is put back on the target whenever it has left it with no press heard:
 * Steam still places the ring on the freshly built tab heading a third of a second after a box closes, which
 * can be later than a quick return.
 * Can go wrong: nothing. It ends at the first press, when another box opens, and with Quick Access closed.
 */
function keepTheRingThere(id: ModalReturnFocusId, person: ReturnType<typeof watchForThePerson>): void {
  let checksLeft = HOLD_CHECKS;
  let takes = 0;
  const check = () => {
    const transfer = transfers.get(id);
    checksLeft -= 1;
    if (checksLeft < 0 || takes >= HOLD_MAX_TAKES || person.pressed() || pendingReturn || !transfer?.drawnNow) {
      return person.stop();
    }
    const el = transfer.drawnNow();
    if (el && getUiDocument().visibilityState === "visible" && !elementHasGamepadFocus(el)) {
      takes += 1;
      transfer();
    }
    window.setTimeout(check, HOLD_CHECK_MS);
  };
  window.setTimeout(check, HOLD_CHECK_MS);
}

/**
 * In: an optional callback to report what happened, and the delays (in
 * milliseconds) to wait between tries — three tries by default.
 * Out: nothing directly; the callback, if given, is told whether focus
 * landed and how many tries it took.
 * Can go wrong: if the button never mounts within the given tries, focus
 * is left wherever it is and the callback is told it failed. The same, at
 * once and for good, when the person presses something before a later try.
 *
 * Retries the restore across a few frames before giving up, rather than
 * trying once. On a real Deck a single try failed for the save-to-desktop button's
 * opener because the button had not registered itself
 * yet — after the plugin's screen is rebuilt, its tabs mount on their own
 * schedule, and a single attempt right after switching tabs can run before
 * the button exists. Each try is cheap, so a button that is just slow to
 * mount still gets its focus back on a later try.
 */
export function restoreModalReturnFocusWithRetry(
  onResult?: (claimed: boolean, attempts: number) => void,
  delaysMs: number[] = [0, 120, 320],
): void {
  const id = pendingReturn;
  if (!id) {
    onResult?.(false, 0);
    return;
  }
  const delays = transfers.get(id)?.drawnNow ? DRAWN_LATE_DELAYS_MS : delaysMs;
  const person = watchForThePerson();
  let index = 0;
  const done = (claimed: boolean, attempts: number) => {
    pendingReturn = null;
    if (claimed && transfers.get(id)?.drawnNow) keepTheRingThere(id, person);
    else person.stop();
    onResult?.(claimed, attempts);
  };
  const attempt = () => {
    if (pendingReturn !== id) return person.stop(); // something else armed or cleared it meanwhile
    if (index > 0 && person.pressed()) return done(false, index);
    // Keep trying while the ring has not actually moved, not just while the control is unmounted:
    // stopping the moment the owner appears in the map would end at the first try.
    if (owners.has(id) && focusOwnerById(id)) return done(true, index + 1);
    index += 1;
    if (index >= delays.length) return done(false, index);
    window.setTimeout(attempt, delays[index]);
  };
  window.setTimeout(attempt, delays[0]);
}

/**
 * In: the id of the button to focus.
 * Out: true only if Steam's own focus ring actually moved onto it, not
 * merely if the browser's idea of focus moved.
 * Can go wrong: a button that is not currently registered (unmounted, or
 * never registered) reports false immediately.
 *
 * Two rules shape this function:
 *
 * 1. **Never write `tabindex` onto a target.** Decky sets `tabindex="0"` on the nodes it navigates;
 *    replacing it removes them from Steam's graph, so a modal close that stamped `tabindex="-1"` would
 *    quietly take its own opener out of the nav graph (the strongest explanation for the models-hub and
 *    desktop-note openers landing focus on the tab strip).
 * 2. **"Claimed" means Steam's ring is on the target.** A plain `focus()` sets `activeElement` while
 *    `gpfocus` stays behind, so the check is `elementHasGamepadFocus`, not the DOM's idea of focus.
 *
 * A plain `focus()` is the mechanism, and that is allowed: the rule bans it for crossing navigation
 * containers, and permits it within one. Where it is not enough, the sanctioned fix is a `navRef` +
 * `TakeFocus(true)` per navFocusRegistry.ts, but that needs each opener to expose a nav node, so it wants
 * its own measurement first. One case has that measurement: the chat's name in Decky's title bar, where the
 * plain `focus()` left Steam's ring on Decky's back arrow. An owner registered with a transfer gets that
 * transfer instead, and never the plain `focus()`.
 */
function focusOwnerById(id: ModalReturnFocusId): boolean {
  const el = owners.get(id);
  if (!el) return false;

  const transfer = transfers.get(id);
  if (transfer) {
    transfer();
    return elementHasGamepadFocus(transfer.drawnNow ? transfer.drawnNow() : el);
  }

  // Same target ladder as replyStopRegistry: Decky's focusable Panel wrapper first, then the
  // native button, then the registered element itself.
  const panel = (
    el.matches?.(".Panel.Focusable") ? el : el.closest?.(".Panel.Focusable")
  ) as HTMLElement | null;
  const button = el.matches?.("button") ? el : (el.querySelector?.("button") as HTMLElement | null);
  const targets = [panel, button, el].filter(Boolean) as HTMLElement[];
  for (const target of targets) {
    try {
      target.focus({ preventScroll: true });
    } catch {
      try {
        target.focus();
      } catch {
        /* ignore */
      }
    }
    if (elementHasGamepadFocus(target)) return true;
  }
  return false;
}

/**
 * In: nothing.
 * Out: nothing — clears every registered button and any remembered id.
 * Can go wrong: nothing. Test-only reset, not called by the plugin itself.
 */
export function resetModalReturnFocusRegistry(): void {
  owners.clear();
  transfers.clear();
  pendingReturn = null;
}
