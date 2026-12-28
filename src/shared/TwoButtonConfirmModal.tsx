/**
 * Title: The shared two-button confirm box (the action on the left, Cancel on the right)
 *
 * Purpose: Every "are you sure?" box in the plugin (clear cache, clear all data, delete a chat, turn on
 * internet downloads, remove the knowledge base, remove a model, the AI models screen's Tier 2 and
 * large-model questions, the try-order reset) shows the same thing: a title, a line or two of words, and
 * exactly two buttons side by side. The action is on the left in the look of the Beta Notice's "Got it"
 * (Steam's own primary button: grey at rest, blue with the ring on it); Cancel (or the safe button's own
 * words) is on the right in the plugin's frosted glass, the same height (styles/confirmBoxButtons.ts), and
 * the ring starts on it, so an A pressed by habit changes nothing (one box opens on its action instead: the
 * quick-start box, whose two buttons both only close it; ringStartsOn). B is Cancel. Left and Right step between
 * the two and hold still at the ends. The rule: Cancel on the right in every box.
 * Cancel is glass, not Steam's plain button: that one turns solid white the moment the ring
 * lands on it, and the ring starts there, so every box would open with a white block beside a grey one, and the
 * two buttons would be different heights.
 * The words under the title have a fixed height they cannot pass (WORDS_MAX_PX) and scroll inside it, so the
 * title and the buttons always fit the Deck's own screen; Down and Up on either button scroll the words, and a
 * plain "More below" line shows under them while more is below. A caller can keep its first lines on screen while
 * the rest scrolls (CONFIRM_BOX_PINNED_STYLE: the download notice's site lines). A box taller than the screen
 * is the failure the limit prevents: Steam slides it up to show Cancel, its title goes under Steam's top bar,
 * and Up does nothing.
 *
 * Used for: SettingsTabDataSection.tsx (Clear cache, Clear all data), downloadNotice.tsx (every download box,
 * the starter set's included), KnowledgeBaseSection.tsx (Remove), KbLoweredNotesRow.tsx (Clear lowered notes),
 * PullModelsTryOrder.tsx, usePullModelDeleteConfirm.tsx, usePullModelSubmitSelected.tsx,
 * usePullModelTier2Confirm.tsx, usePullModelToggleSelection.tsx, ChatSlotDeleteModal.tsx (Delete chat),
 * useMdnsOllamaDiscovery.tsx (Find LAN), InstallAiBox.tsx (Install the AI on this Deck?, with a row to tick above
 * the buttons, `stopAbove`), useThinkingNoticeGate.tsx (Show thinking / Keep it off) and
 * PluginHelpModal.tsx (the quick-start box, "Using bonsAI"; Steam's own ConfirmModal has no height limit and
 * opens with its title under Steam's top bar), each through showModal.
 *
 * Solves: Steam's own ConfirmModal always draws a Cancel button beside its OK button, so a box built as
 * "safe choice first" ends with three buttons (Keep cache / Clear / Cancel; measured on the
 * Deck). Built on ModalRoot, the base a
 * ConfirmModal is made from, the buttons are ours, so there are exactly two. The ring cannot start on the
 * right-hand button by order alone (Steam starts a box on its first button, which is the action here), so
 * the box hands the ring to Cancel's nav node a moment after it mounts, the way the first-run popup does.
 *
 * For the first half second after the box is on screen its acting button swallows A, OK, Enter and a tap, because
 * Steam's first ring is on it until the box hands the ring to Cancel (useConfirmGap.ts).
 *
 * Does not: do anything itself, close itself, or move the ring after it closes. The caller passes onCancel
 * (Cancel and B) and onAction and closes the box from both, through the plugin's own close path
 * (onCompleteDeckyModalClose), which sends the ring back to the control that opened the box; that memory
 * lives in modalReturnFocusRegistry.ts, outside every component, because closing a Decky box rebuilds the
 * tab behind it. There is no red button: a removing action looks like every other action, and its words
 * (Remove, Clear all data, Delete) say what it does.
 *
 * Gotchas:
 * - The action stays first in the DOM and Cancel second; the row's flow-children="horizontal" walks them in
 *   that order, which is also the order on screen. Moving Cancel first and reversing the row would change
 *   what Steam's own Left and Right do, which nothing here has measured.
 * - Both buttons answer all four directions with a handler (Steam calls it), so nothing depends on Steam's
 *   own step: Left and Right hand the ring to the other button by its nav node, the ends hold still, and
 *   Up and Down scroll the words one step (WORDS_STEP_PX) through the box's own ref and keep the ring where it
 *   is. The words are no stop of their own, so the ring never leaves the two buttons; words that fit do not
 *   scroll, show no "More below" row, and there Up and Down hold still as they always did.
 * - A caller with a stop of its own above the buttons (`stopAbove`, the Install box's tick row) takes Up from the
 *   buttons for the ring, so its words get no height limit and never scroll: the caller keeps them short enough to
 *   fit (InstallAiBox.fit.test.tsx).
 * - The "More below" row stays, empty, once the words reach their end, so the buttons never jump under the ring.
 * - The words box scrolls, so a bottom margin on the caller's last block stays inside it and adds to the
 *   10-point gap above the buttons instead of merging with it: a caller's words end with no margin of their
 *   own (downloadNotice.tsx drops its last one for this).
 * - Each button is wired for A (onOKButton on its Focusable) and for a finger (onClick), so a guard makes
 *   sure one press acts once, and B after a press does nothing more.
 * - A box that stays open while its action works (Clear all data, Delete chat) passes actionBusyLabel: the action's
 *   words change at once and the button dims, but it stays enabled, in place and the same size, so the ring on it
 *   does not move. Cancel and B stay ignored after the press, as for every box; the new words say why. Before this
 *   such a box looked frozen for as long as the work took (minutes for a wipe that deletes models).
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Button, DialogButtonPrimary, Focusable, ModalRoot } from "@decky/ui";

import { BonsaiModalScope } from "./BonsaiModalScope";
import { panelScrollMax } from "./dpad/chatPanelScroll";
import { takeHolderFocus } from "./dpad/chatTranscriptNavHelpers";
import type { NavRefHolder } from "./dpad/navFocusRegistry";
import { CONFIRM_ACTION_BUTTON_STYLE, CONFIRM_SAFE_BUTTON_STYLE } from "../styles/confirmBoxButtons";
import { FOCUS_RING_BTN_CLASS } from "../styles/settingsGlassButton";
import { textPx } from "../styles/textPx";
import { useConfirmGap, type PressKind } from "./useConfirmGap";

export type TwoButtonConfirmModalProps = {
  title: string;
  /**
   * The words under the title. Passed through as given; the caller keeps its own text and colours. They scroll
   * once taller than WORDS_MAX_PX, so the last block carries no bottom margin of its own (see Gotchas).
   */
  body: ReactNode;
  /** The action button's label, e.g. "Clear" or "Download". */
  actionLabel: string;
  /**
   * For a box that stays open while its action works (Clear all data, Delete chat): the words the action button
   * shows from the moment it is pressed, so the box does not look frozen. Cancel and B stay ignored after the
   * press (the work cannot be undone half way); these words are what tells the person why. Left out, the box
   * does not change on the press. Keep it no longer than the action's own label, so it stays on one line.
   */
  actionBusyLabel?: string;
  /** The safe button's label when "Cancel" is not the word (the Thinking notice's "Keep it off"). */
  cancelLabel?: string;
  /** Cancel and B. */
  onCancel: () => void;
  /** The action button. */
  onAction: () => void;
  /**
   * Where the ring opens: on Cancel (left out), or on the action for a box whose two buttons both only close it
   * (the quick-start box's Got it).
   */
  ringStartsOn?: "cancel" | "action";
  /**
   * A stop of the caller's own above the two buttons (the Install box's tick row, in `body`): Up from either button
   * moves the ring to `nav`, and the box fills `actionNav` with the action button's node so the stop's Down can come
   * back to it. With it the words never scroll.
   */
  stopAbove?: { nav: NavRefHolder; actionNav: NavRefHolder };
};

/** How many frames the box waits, after its first two, for the starting button's nav node before giving up. */
const RING_WAIT_FRAMES = 8;

/** Each button fills half the row; the Focusable is the stop, the button inside it the look. */
const CHOICE_CELL_STYLE: CSSProperties = { flex: "1 1 0", minWidth: 0 };

/**
 * The tallest the words (with the "More below" line, when they scroll) may be: fixed points, never a share of the
 * screen (the Deck's own screen and a monitor differ). The Deck's own screen is 800 pixels tall at 1.5 pixels per
 * point, 534 points; Steam's top and bottom bars leave y 40 to 492, its popup layer keeps 24 and 24.5 of that
 * clear above and below the box, and the box's own frame takes 26 above and 26 below,
 * which leaves 351.5 points for what this box draws. The
 * 16-point title at 1.45 (23.2; 26.7 on Large text, the largest, twice that if it wraps), the 10-point gaps under
 * the title and the words, and the 32-point buttons (their height is fixed; only their words grow) leave 276 on
 * Normal and 246 for a two-line title on Large. 240 fits every case. TwoButtonConfirmModal.fit.test.tsx works it
 * out again from the drawn box's own styles.
 */
const WORDS_MAX_PX = 240;

/** The "More below" line's row, part of the 240: it stays while the words scroll, so the buttons never move. */
const MORE_ROW_PX = 18;

/**
 * One Up or Down moves the words this far: under four lines. It must stay shorter than what shows of the words, or
 * a press would skip lines: under the download notice's pinned site lines that is 94 points on Normal and 78 on
 * Large (the fresh-install starter box: 222 less 128 or 144).
 */
const WORDS_STEP_PX = 64;

/** The plain sign under scrolling words while more of them is below. */
const MORE_BELOW = "▾ More below (press Down)";

/** Whether the words fit (no scrolling, no sign), or scroll with more below, or scroll and show their end. */
type WordsView = "fits" | "below" | "end";

/** The words' box: the height limit, scrolling inside it, and the gap above the buttons (under the sign when it shows). */
function wordsStyle(view: WordsView): CSSProperties {
  const fits = view === "fits";
  return {
    maxHeight: fits ? WORDS_MAX_PX : WORDS_MAX_PX - MORE_ROW_PX,
    marginBottom: fits ? 10 : 0,
    overflowY: "auto",
    overflowX: "hidden",
  };
}

const MORE_ROW_STYLE: CSSProperties = {
  height: MORE_ROW_PX,
  lineHeight: `${MORE_ROW_PX}px`,
  marginBottom: 10,
  fontSize: textPx(11),
  color: "#8fa8c4",
  textAlign: "center",
  whiteSpace: "nowrap",
  overflow: "hidden",
};

/**
 * For words that must stay on screen while the rest scroll under them (the download notice's "bonsAI will connect
 * to ..." lines): they stick to the top of the words' box over Steam's own box colour, rgb(14, 20, 27), read off
 * the Deck's pictures, so nothing shows
 * through. The gap under them is the caller's padding, so the colour covers it too. With words that fit it
 * changes nothing on screen.
 */
export const CONFIRM_BOX_PINNED_STYLE: CSSProperties = { position: "sticky", top: 0, zIndex: 1, background: "rgb(14, 20, 27)" };

/**
 * The words' box and what Up and Down do to it. `read` sets the view from the box itself: at the first layout,
 * after every step, and on every scroll (a finger on the touch screen scrolls it too). Up (-1) or Down (1) moves the
 * words one step, no further than they go; the ring stays on its button, so the press is always taken.
 */
function useScrollingWords() {
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<WordsView>("fits");
  const shown = useRef<WordsView>("fits");
  const read = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = panelScrollMax(el);
    const next: WordsView = max <= 1 ? "fits" : el.scrollTop < max - 1 ? "below" : "end";
    if (next === shown.current) return;
    shown.current = next;
    setView(next);
  }, []);
  useLayoutEffect(() => {
    const el = ref.current;
    read();
    el?.addEventListener("scroll", read);
    return () => el?.removeEventListener("scroll", read);
  }, [read]);
  const step = (dir: -1 | 1) => () => {
    const el = ref.current;
    if (el) el.scrollTop = Math.max(0, Math.min(panelScrollMax(el), el.scrollTop + dir * WORDS_STEP_PX));
    read();
    return true;
  };
  return { ref, view, up: step(-1), down: step(1) };
}

type Hands = {
  onMoveLeft: () => boolean;
  onMoveRight: () => boolean;
  onMoveUp: () => boolean;
  onMoveDown: () => boolean;
};

const Choice: React.FC<{
  primary?: boolean;
  /** Draw the button dimmer (the action while its work runs); nothing else about it changes. */
  dim?: boolean;
  onChoose: (kind: PressKind, press?: unknown) => void;
  /** A press going down (pointer, mouse, touch, Enter), for the acting button's half second; Cancel leaves it out. */
  onPressDown?: (repeat?: boolean) => void;
  navRef: NavRefHolder;
  hands: Hands;
  children: ReactNode;
}> = ({ primary = false, dim = false, onChoose, onPressDown, navRef, hands, children }) => {
  const Look = primary ? DialogButtonPrimary : Button;
  return (
    <Focusable
      style={CHOICE_CELL_STYLE}
      onOKButton={(press?: unknown) => onChoose("ok", press)}
      {...({ navRef, ...hands } as Record<string, unknown>)}
    >
      <Look
        className={FOCUS_RING_BTN_CLASS}
        onClick={() => onChoose("click")}
        {...(onPressDown
          ? {
              onPointerDown: () => onPressDown(),
              onMouseDown: () => onPressDown(),
              onTouchStart: () => onPressDown(),
              onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key === "Enter" || e.key === " ") onPressDown(e.repeat);
              },
            }
          : null)}
        style={{ ...(primary ? CONFIRM_ACTION_BUTTON_STYLE : CONFIRM_SAFE_BUTTON_STYLE), ...(dim ? { opacity: 0.6 } : null) }}
      >
        {children}
      </Look>
    </Focusable>
  );
};

/**
 * In: the title, the words under it, the action's label, the safe button's label when it is not "Cancel",
 * what each button does (onCancel is also B), and where the ring opens when it is not Cancel.
 * Out: the box, built on ModalRoot inside the plugin's popup scope, with the ring handed to the safe
 * button (or the action, when asked) a moment after it opens.
 * Can go wrong: if Steam never fills that button's nav node, the ring stays where Steam put it (the
 * action) after RING_WAIT_FRAMES; both buttons still work.
 */
export function TwoButtonConfirmModal({
  title,
  body,
  actionLabel,
  actionBusyLabel,
  cancelLabel = "Cancel",
  onCancel,
  onAction,
  ringStartsOn = "cancel",
  stopAbove,
}: TwoButtonConfirmModalProps) {
  const done = useRef(false);
  const [working, setWorking] = useState(false);
  const once = (act: () => void) => () => {
    if (done.current) return;
    done.current = true;
    act();
  };
  // Only the words (and a dimmer look) change: the button stays enabled and in place, so the ring on it is not moved.
  const gap = useConfirmGap();
  const doAction = (kind: PressKind, press?: unknown) => {
    if (done.current || !gap.allows(kind, press)) return;
    if (actionBusyLabel !== undefined) setWorking(true);
    once(onAction)();
  };
  const ownActionNav = useRef<NavRefHolder["current"]>(null);
  const actionNav = stopAbove?.actionNav ?? ownActionNav;
  const cancelNav = useRef<NavRefHolder["current"]>(null);
  const startNav = useRef(ringStartsOn === "action" ? actionNav : cancelNav);
  const words = useScrollingWords();
  const { down } = words;
  // Up goes to the caller's own stop when it has one; else it scrolls the words.
  const up = stopAbove ? () => takeHolderFocus(stopAbove.nav) || true : words.up;

  // The ring starts on Cancel (or the action, when asked). Two frames: the box mounts, then Steam finishes its
  // own first focus pass (which lands on the action, the first button); then the starting button's nav node is
  // taken, waiting a few more frames if Steam has not filled it yet. Mount only: running again would pull the
  // ring back.
  useEffect(() => {
    const frame = (run: () => void): number => window.requestAnimationFrame(run);
    let id = 0;
    let waited = 0;
    const take = () => {
      if (takeHolderFocus(startNav.current) || ++waited >= RING_WAIT_FRAMES) return;
      id = frame(take);
    };
    id = frame(() => {
      id = frame(take);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <ModalRoot onCancel={once(onCancel)}>
      {/* The plugin's stylesheet and Text size reach the box only through this wrapper: a Steam popup is
          drawn outside the plugin's own box, so without it Cancel's ring rule never applied. */}
      <BonsaiModalScope>
        <div className="bonsai-prose" style={{ fontSize: textPx(12), lineHeight: 1.45, color: "#cdd9e6", textAlign: "left" }}>
          <div style={{ fontSize: textPx(16), fontWeight: 700, color: "#ffffff", marginBottom: 10 }}>{title}</div>
          {/* The title above and the buttons below stay put; only the words scroll, from their top when it opens. */}
          <div ref={words.ref} style={stopAbove ? { marginBottom: 10 } : wordsStyle(words.view)}>
            {body}
          </div>
          {words.view === "fits" ? null : <div style={MORE_ROW_STYLE}>{words.view === "below" ? MORE_BELOW : null}</div>}
          <Focusable flow-children="horizontal" style={{ display: "flex", flexDirection: "row", gap: 8 }}>
            <Choice
              primary
              onChoose={doAction}
              onPressDown={gap.begin}
              dim={working}
              navRef={actionNav}
              hands={{ onMoveLeft: () => true, onMoveRight: () => takeHolderFocus(cancelNav) || true, onMoveUp: up, onMoveDown: down }}
            >
              {working && actionBusyLabel !== undefined ? actionBusyLabel : actionLabel}
            </Choice>
            <Choice
              onChoose={once(onCancel)}
              navRef={cancelNav}
              hands={{ onMoveLeft: () => takeHolderFocus(actionNav) || true, onMoveRight: () => true, onMoveUp: up, onMoveDown: down }}
            >
              {cancelLabel}
            </Choice>
          </Focusable>
        </div>
      </BonsaiModalScope>
    </ModalRoot>
  );
}
