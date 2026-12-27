/**
 * Title: Preset row focus container and D-pad graph
 *
 * Purpose: The two pieces every animation mode shares for moving the gamepad ring around the
 * suggestion chips: PresetRowFocusRoot, the focus container Steam treats as the row's own
 * navigation boundary, and usePresetRowNav, the D-pad graph (Left/Right/Up/Down handlers, the
 * "ran out of chips" edge cue) for whichever chips are showing.
 *
 * Used for: the plain-swap chip row (MainTabPresetAnimatedChips.tsx) and the decode chip row
 * (presetDecodeSlots.tsx).
 *
 * Solves: Left/Right move DOM focus between siblings of one container (safe with a plain
 * `focus()`); Down and Up hand the ring across a container boundary, which needs the registered
 * handover (`navFocusRegistry`) instead — one hook gives every animation mode both without
 * re-deriving which is which.
 *
 * Does not: Decide what the chips show or how a new one arrives — see presetChipButton.tsx and
 * the animation-mode components in MainTabPresetAnimatedChips.tsx.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Focusable } from "@decky/ui";
import { buildChipNavHandlers } from "./presetRowNav";
import { PRESET_CHIP_BLOCKED_EDGE_FLASH_MS } from "./presetRowLayout";
import { registerNavFocus, unregisterNavFocus, takeNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { takeWordsBeingRead } from "../answer/bubble/answerReadingPlace";
import { takeBottomOfTurns, takeSumUpNote } from "../../shared/dpad/chatTranscriptNavHelpers";
import { elementHasGamepadFocus } from "../../shared/dpad/uiDocument";
import { panelLacksFocus, plainHop } from "../../shared/dpad/lostFocusHop";

/**
 * The row's focus container, shared by every mode. Steam treats it as one navigation container;
 * the chips inside carry their own Left/Right/Up/Down handlers (`usePresetRowNav`), because the
 * `flow-children` hint on its own left Steam navigating the row as a column on device.
 *
 * `navRef` is what lets the Ask bar hand the ring up across that boundary. Steam populates it with
 * the container's nav node, which is the only supported way to move the gamepad ring between
 * containers — a plain `focus()` moves `activeElement` and leaves the ring where it was
 * (navFocusRegistry). Using `focus()` across that boundary left the ring on a chip while the D-pad
 * was really on the tab strip.
 */
export function PresetRowFocusRoot(props: {
  className: string;
  children: React.ReactNode;
  /** The nav node to come in on instead of the row's own, asked at each way in; null leaves the pick to Steam. */
  entryNode?: () => NavRefHolder["current"];
}) {
  const navRef = useRef<NavRefHolder["current"]>(null);
  const entryNode = useRef(props.entryNode);
  entryNode.current = props.entryNode;
  useEffect(() => {
    const row: NavRefHolder = {
      get current() {
        return entryNode.current?.() ?? navRef.current;
      },
    };
    registerNavFocus("preset-carousel", row);
    return () => unregisterNavFocus("preset-carousel", row);
  }, []);
  return (
    <Focusable
      /* `navRef` is a real Steam Focusable prop that Decky's types omit — same gap as `onMoveDown`,
         so it goes through the cast the repo already uses for those (SessionContextStrip). */
      {...({ navRef } as Record<string, unknown>)}
      flow-children="horizontal"
      className={`bonsai-preset-carousel-focus-root ${props.className}`}
    >
      {props.children}
    </Focusable>
  );
}

/**
 * The D-pad graph for the chips, the same shape as the Ask bar's buttons: each chip carries its own
 * Left/Right/Up/Down handlers, spread onto the Decky Button through the cast the repo uses for the
 * Steam props Decky's types omit. Steam treats a Focusable as a column unless told otherwise, and
 * the `flow-children="horizontal"` hint alone did not change that on the Deck: Left left
 * the plugin for the Quick Access rail and Down/Up walked between chips. Left/Right move DOM focus
 * between siblings of this one container, which is the one case a plain `focus()` is right for;
 * Down and Up hand the ring across a container boundary through the registered handovers.
 *
 * `maxCount` sizes the ref array once so the ref callbacks keep their identity across renders.
 */
export function usePresetRowNav(
  maxCount: number,
  exitDown?: () => boolean | void,
  options?: {
    /** An answer is being written; `rowHeld` reports it (MainTabPresetAnimatedChipsProps.holdStill). */
    holdStill?: boolean;
  },
) {
  const buttonRefs = useRef<(HTMLElement | null)[]>(Array.from({ length: maxCount }, () => null));
  const setButtonRef = useMemo(
    () =>
      Array.from({ length: maxCount }, (_, i) => (el: HTMLElement | null) => {
        buttonRefs.current[i] = el;
      }),
    [maxCount],
  );
  const holdStillRef = useRef(options?.holdStill);
  holdStillRef.current = options?.holdStill;
  const focusChip = useCallback(
    (i: number): boolean => {
      const el = buttonRefs.current[i];
      if (!el) return false;
      /* Siblings of one container; still a plain focus() Steam does not see while the page lacks focus. */
      return plainHop(el, "chip");
    },
    [],
  );
  /*
   * Which chip, if any, should show the "ran out of chips" edge cue right now.
   * `buildChipNavHandlers`' `onBlockedEdge` fires only on a Left/Right press
   * that was claimed *without moving anything*, a case that would otherwise look identical to a
   * stall. A timeout clears it after PRESET_CHIP_BLOCKED_EDGE_FLASH_MS so a
   * second press at the same edge always restarts the cue rather than extending one already
   * running out.
   */
  const [blockedEdgeChip, setBlockedEdgeChip] = useState<{ index: number; token: number } | null>(null);
  const blockedEdgeTimeoutRef = useRef<number | null>(null);
  const flagBlockedEdge = useCallback((index: number) => {
    if (blockedEdgeTimeoutRef.current !== null) window.clearTimeout(blockedEdgeTimeoutRef.current);
    setBlockedEdgeChip((prev) => ({ index, token: (prev?.token ?? 0) + 1 }));
    blockedEdgeTimeoutRef.current = window.setTimeout(() => {
      setBlockedEdgeChip(null);
      blockedEdgeTimeoutRef.current = null;
    }, PRESET_CHIP_BLOCKED_EDGE_FLASH_MS);
  }, []);
  useEffect(
    () => () => {
      if (blockedEdgeTimeoutRef.current !== null) window.clearTimeout(blockedEdgeTimeoutRef.current);
    },
    [],
  );
  const handlersFor = useCallback(
    (index: number, count: number): Record<string, unknown> =>
      buildChipNavHandlers({
        index,
        count,
        focusChip,
        exitDown: () => exitDown?.() === true,
        // The lowest stop of the newest reply is what sits above the dock whenever a reply is on
        // screen; with no reply at all (an empty chat), fall back to the stop above the chat
        // (`takeAboveTheChat`) rather than let Steam's own navigation take over. Leaving Up
        // unclaimed makes Steam's multi-step fallback walk one chip to the left per press, four
        // wasted presses before it reaches the stop above the chat. Trying the stops in order
        // (`chipRowExitUp`) claims the move on the first press instead.
        //
        // The two permission rows sit between the reply and the chips when they show, lowest
        // first; Up has to stop on them, not skip past both to Show details.
        exitUp: chipRowExitUp,
        onBlockedEdge: () => flagBlockedEdge(index),
        lostFocus: panelLacksFocus,
      }) as unknown as Record<string, unknown>,
    [focusChip, exitDown, flagBlockedEdge],
  );
  /** True for the one chip that should carry the edge-cue class right now. */
  const isBlockedEdge = useCallback((index: number) => blockedEdgeChip?.index === index, [blockedEdgeChip]);
  /*
   * The row may not start a new chip change right now: an answer is being written, or Steam's ring
   * sits on one of its chips. A chip that changed under the ring took the press meant for the words
   * the person had just read, and a fading chip
   * stops being a focus stop, so Steam dropped the ring. The whole
   * row holds, not only the ringed chip, and every style asks this at each cycle boundary -- never
   * as an effect dependency, because restarting a style's effect resets and re-animates the row.
   * Steam's ring, not DOM focus: on device the two disagree (elementHasGamepadFocus).
   */
  const rowHeld = useCallback(
    () => Boolean(holdStillRef.current) || buttonRefs.current.some((el) => elementHasGamepadFocus(el)),
    [],
  );
  return { setButtonRef, handlersFor, focusChip, isBlockedEdge, rowHeld };
}

/**
 * Up out of the suggestion chips: the stop just above the dock, tried in the order the comment in
 * usePresetRowNav's `handlersFor` explains. Its own named function so the Show details line, when it
 * takes the chip's place above the question box (DetailsSlot.tsx), leaves by exactly the same way.
 * The first-time setup's card (FirstRunSetupCard.tsx) is tried first: it only shows on an empty chat.
 *
 * Then the words being read, while the page stands in the middle of an answer (answerReadingPlace.ts). They come before
 * whatever stands at the chat's end, which is off the screen then: Up went there and the reader's place was lost. With
 * the chat's end on screen that step says false, and what stands there is met first.
 *
 * With the newest question closed (an older one open) its row is the stop right above, and
 * nothing of the newest reply is drawn: the reply's Show details is found by name, not by turn, so
 * without the "newest-closed-question" step Up would land on the open OLDER question's Show details,
 * skipping the day lines and the newest question that Down visits one by one. The note a finished "Sum up this
 * chat" leaves at the chat's end stands over both, so it comes before them.
 */
export function chipRowExitUp(): boolean {
  return (
    takeNavFocus("first-run-setup-card") ||
    takeWordsBeingRead() ||
    takeNavFocus("chat-end-card-from-below") ||
    takeSumUpNote() ||
    takeBottomOfTurns()
  );
}
