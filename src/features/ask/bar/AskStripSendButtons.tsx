/**
 * Title: The small ASK button and the X in the question box's strip
 *
 * Purpose: The right end of the question box's bottom strip: the small ASK button with its send arrow and, only
 * while the box has words, the X that empties the box, just left of ASK.
 *
 *     ... [mode] [mic or Stop] [X] [Ask ->]      <- the strip's right-hand group
 *
 * Used for: MainTabUnifiedAskBar.tsx, inside the strip's right-hand group, after the mic (or Stop).
 *
 * Solves: A big ASK row under the box would cost 39 points of the panel's 454. This is a small button in the
 * strip: it asks, it rests (dimmed, not pressable) while an answer is being written, and it keeps the strip's right
 * end with or without words, so a thumb and the D-pad find it in one place.
 *
 * Does not: Decide what a press does: the caller hands in handleAskPress (useAskBarPressHandlers.ts) and its
 * own clear. Does not wire Up, or Down from the box onto ASK: Up sits on the strip's right-hand group in
 * MainTabUnifiedAskBar.tsx (a Decky Button does not forward Up or Down), and the box's Down is
 * useMainTabAskBarFocus.ts's. The whole route map: docs/focus-graph.md.
 *
 * How it works:
 * 1. The X, drawn only while the box has words: Left goes to the mic or Stop; Right goes to ASK, or holds
 *    still while ASK rests. A or a tap runs the caller's clear, which empties the box and hands the ring to
 *    it (the X is gone once the box is empty).
 * 2. ASK: Left goes to the X when it shows, else to the mic or Stop; Right holds still, it is the strip's
 *    right end. A or a tap asks. While an answer is being written it is disabled and dimmed, and A on it
 *    does nothing.
 * 3. focusOwnRef is the in-row hop onto the X: Steam's transfer onto the X's own nav node first, then a plain
 *    focus() on its own element (never a class lookup). A plain focus() between siblings of one Steam row is
 *    safe only while the panel's page has the browser's focus; without it the ring stays put
 *    (workshop:test-evidence/plan97-P97-B-FREEZE-2.json), so the plain hop then declines
 *    the press and Steam walks the row itself (lostFocusHop.ts).
 * 4. ASK and the X each sit in a Focusable of their own whose nav node is registered (`StripNavStop`, ids
 *    "ask-primary" and "ask-strip-clear"; the strip's paperclip and mode button use it too), the way Helpful
 *    has one (replyStopNavRef): Down from the box and the hops onto them
 *    go through Steam's transfer. Without that node, Steam's own Down from the box, the move it makes when a
 *    hop declines, would pick the paperclip at the strip's other end.
 * 5. Down from any strip stop while the download bar shows lands on the bar's Cancel, and Up comes back to
 *    the same stop (`StripNavStop`); with no bar, Down is Steam's own.
 */
import React, { useEffect, useRef } from "react";
import { Button, Focusable } from "@decky/ui";

import { ClearIcon } from "../../../shared/icons/icons";
import { takeJobBar } from "../../downloads/JobBar";
import { plainDockHop, transferHop } from "../../../shared/dpad/lostFocusHop";
import {
  registerNavFocus,
  unregisterNavFocus,
  type NavFocusId,
  type NavRefHolder,
} from "../../../shared/dpad/navFocusRegistry";

/** A ref this file can focus through: a button's own element, filled in by Decky's Button. */
type ElementRef = React.RefObject<HTMLElement | null>;

/** The nav node each strip ref's button sits in, filled in as AskStripSendButtons draws them. */
const stripNavIds = new WeakMap<object, NavFocusId>();

/**
 * In: a button's own ref.
 * Out: true when the ring reached the button; false when it is not drawn (the X with an empty box), or when
 *     the panel's page has lost focus and the plain hop could not move the ring (the press is then Steam's).
 * Can go wrong: a caller that turns the false into true makes the press dead while the page lacks focus.
 */
export function focusOwnRef(ref: ElementRef): boolean {
  const el = ref.current;
  if (!el) return false;
  const id = stripNavIds.get(ref);
  if (id && transferHop(id, "strip-own-ref", () => ref.current)) return true;
  return plainDockHop(el, "strip-own-ref");
}

/** A nav node registered under `id` while the caller is drawn: the holder Steam fills through `navRef`. */
export function useStripNavNode(id: NavFocusId): NavRefHolder {
  const holder = useRef<NavRefHolder["current"]>(null);
  useEffect(() => {
    registerNavFocus(id, holder);
    return () => unregisterNavFocus(id, holder);
  }, [id]);
  return holder;
}

/** The wrapper that carries a strip button's own nav node; laid out as the button alone would be. */
const NAV_WRAP_STYLE: React.CSSProperties = { display: "flex", flexShrink: 0 };

/**
 * One strip button inside a Focusable of its own whose nav node is registered under `id` while it is drawn,
 * so a hop onto the button can be Steam's transfer (`transferHop(id, ...)`). Used for ASK and the X here, and
 * for the paperclip, the mode button and the mic (or Stop) in MainTabUnifiedAskBar.tsx and the game's name in
 * AskStripGameTag.tsx (outside the strip's right-hand group, so it hands in its own `moves`): Left and Right from
 * the question box cross out of the box's own container onto them, and with the panel's page out of the
 * browser's focus a plain focus() there left the ring behind; the declined Left then took Steam's own way out
 * to the side column (workshop:test-evidence/plan97-P97-L14-FREEZE.json).
 *
 * Down: while the download bar shows under the panel, Down lands on
 * its Cancel by Steam's transfer (`takeJobBar`), and Up or B there comes back to this stop by its own node; a
 * stop that rests by then (`resting`, the plugin's own state, since a greyed button still takes the ring) sends
 * the ring to the question box instead. The handler is on this Focusable, not the button: a Decky Button does
 * not forward Down. With no bar, or with `downToBar` false (a menu of the strip open, or an attached
 * screenshot's row between the strip and the bar), Down is declined and stays Steam's own.
 * That row is a StripNavStop too (`row`, its own look in `style`): Down from it reaches the bar the same way,
 * and Steam's transfer back onto it lands on its first button.
 */
export function StripNavStop(props: {
  id: NavFocusId;
  children: React.ReactNode;
  downToBar?: boolean;
  resting?: boolean;
  /** Moves for a stop that keeps them here and not on its button. A Down given here takes the place of the bar's. */
  moves?: Partial<Record<"onMoveUp" | "onMoveDown" | "onMoveLeft" | "onMoveRight", () => boolean>>;
  /** A row of buttons in place of one button: Steam walks its children left and right. */
  row?: boolean;
  style?: React.CSSProperties;
}): React.ReactElement {
  const nav = useStripNavNode(props.id);
  const resting = useRef(false);
  resting.current = props.resting === true;
  const { id, downToBar, moves, row, style } = props;
  const onMoveDown = () => downToBar === true && takeJobBar(id, () => !resting.current);
  const flow = row ? { "flow-children": "horizontal" } : {};
  return (
    <Focusable style={style ?? NAV_WRAP_STYLE} {...({ navRef: nav, onMoveDown, ...moves, ...flow } as Record<string, unknown>)}>
      {props.children}
    </Focusable>
  );
}

export type AskStripSendButtonsProps = {
  /** True while an answer is being written (or Sum up runs): ASK rests. */
  isAsking: boolean;
  /** Words in the box and nothing being asked: ASK takes its brighter, ready look. */
  askLooksReady: boolean;
  /** The X shows only while the box has words (the caller's showSearchClearButton). */
  showClear: boolean;
  onAskPress: () => void;
  onClearPress: () => void;
  /** ASK's own element; useMainTabAskBarFocus.ts's focusAskPrimary focuses it (Down from the box). */
  askRef: React.Ref<HTMLDivElement>;
  /** The X's own element, for the hops into it from the mic or Stop and from ASK. */
  clearRef: React.RefObject<HTMLDivElement | null>;
  /** Left from the X, and from ASK with no X: the mic, or Stop in its place. */
  focusMicOrStop: () => boolean;
  /** Right from the X: ASK, which reports false while it rests. */
  focusAskPrimary: () => boolean;
  /** Down from the X and ASK may go to the download bar's Cancel while it shows (`StripNavStop`). */
  downToBar: boolean;
};

/** The send arrow, drawn in the label's own colour. */
function SendArrow() {
  return (
    <svg
      width={11}
      height={11}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flex: "none" }}
    >
      <path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5" />
    </svg>
  );
}

/**
 * In: AskStripSendButtonsProps.
 * Out: the X (only with words) and the small ASK, as siblings for the strip's right-hand group to hold.
 * Can go wrong: a press on ASK while it rests is refused twice over, by `disabled` and by the A handler's
 *     own check, so a press Steam delivers anyway asks nothing.
 */
export function AskStripSendButtons(props: AskStripSendButtonsProps) {
  const { isAsking, askLooksReady, showClear, onAskPress, onClearPress, askRef, clearRef, focusMicOrStop, focusAskPrimary, downToBar } = props;
  stripNavIds.set(clearRef, "ask-strip-clear");
  return (
    <>
      {showClear ? (
        <StripNavStop id="ask-strip-clear" downToBar={downToBar}>
        <Button
          ref={clearRef}
          className="bonsai-askbar-target bonsai-ask-strip-clear"
          {...({
            onMoveLeft: () => focusMicOrStop(),
            /* ASK, or hold still while it rests: past the X there is nothing a press could do. A hop that
               declined (the page lost focus, lostFocusHop.ts) stays declined, so Steam moves the ring. */
            onMoveRight: () => focusAskPrimary() || isAsking,
          } as Record<string, unknown>)}
          onClick={onClearPress}
          aria-label="Clear"
          style={{
            minWidth: 20,
            width: 20,
            minHeight: 20,
            padding: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "none",
            background: "transparent",
            color: "#dbe6f3",
            flexShrink: 0,
          }}
        >
          <span className="bonsai-askbar-corner-icon">
            <ClearIcon size={16} />
          </span>
        </Button>
        </StripNavStop>
      ) : null}
      <StripNavStop id="ask-primary" downToBar={downToBar} resting={isAsking}>
      <Button
        ref={askRef}
        className={
          "bonsai-askbar-target bonsai-ask-primary bonsai-ask-pill" +
          (askLooksReady ? " bonsai-ask-primary--ready" : "") +
          (isAsking ? " bonsai-ask-pill--resting" : "")
        }
        {...({
          onMoveLeft: () => focusOwnRef(clearRef as ElementRef) || focusMicOrStop(),
          /* The strip's right end: hold still, or Steam would hand the ring out past the panel's edge. */
          onMoveRight: () => true,
          onOKButton: (evt: { stopPropagation: () => void }) => {
            if (isAsking) return;
            evt.stopPropagation();
            onAskPress();
          },
        } as Record<string, unknown>)}
        onClick={onAskPress}
        disabled={isAsking}
        aria-label="Ask"
        style={{ flexShrink: 0 }}
      >
        <span className="bonsai-ask-pill__label">Ask</span>
        <SendArrow />
      </Button>
      </StripNavStop>
    </>
  );
}
