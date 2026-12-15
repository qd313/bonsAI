/**
 * Title: The screenshot just taken, offered in the suggestion chips' place
 *
 * Purpose: A player takes a screenshot with Steam's own button, opens bonsAI on the Main tab, and wants
 * to ask about it. Finding that picture used to take five presses and a wait through the paperclip's
 * menu. Now, for two minutes after the picture was saved, the row above the question box holds one
 * full-width chip instead of the two suggestion chips: the picture small at its left and the words
 * "Attach the screenshot you just took". Up from the question box reaches it and A attaches the
 * picture; the chips come back and the ring is on the question box, ready for the question. This is
 * option C on mock-up board 7, tab 6, the maintainer's pick for plan 108f.
 *
 * Used for: MainTabPresetRow.tsx, which draws `FreshScreenshotChip` as the row's third face (after the
 * help chip, before the suggestion chips) and decides what it shows with `useFreshShotHeldForRing`.
 * The offer itself comes from `useFreshScreenshotOffer` (src/features/media), mounted by the row.
 *
 * Solves: The chip is its own focus container, with Steam's nav node registered twice: as the offer's
 * own handle (freshShotChipNav.ts, so the box's Up names its place in the order) and as
 * "preset-carousel", the id the help chip and the chips use, so every way down into the row finds it.
 * Its moves: Up leaves the row upward exactly as the chips do (`chipRowExitUp()`), because nothing of
 * the slot above is drawn while the offer owns the row; Down goes to the AI's own suggestion chip when
 * it shows, else the question box (the row's own Down, handed in); Left is a dead end (two Lefts hold,
 * the third goes to Steam's menu, leftEdge.ts); Right holds.
 *
 * The row never changes under the ring by itself (`useFreshShotHeldForRing`):
 * 1. An offer that arrives while the ring is anywhere in the row (a suggestion chip, the Show details
 *    line, the AI's own chip) waits until the ring leaves the row, so the chip a person is standing on
 *    is not swapped for the offer under them. The offer arrives a moment after the panel opens.
 * 2. The clock never moves the ring: while the ring rests on the offer, the two minutes do not end it
 *    (the row hands the hook `ringOnOffer`); it stays, still attachable, and goes once the ring leaves
 *    the chip. The row is looked at again after every move of the ring while the chip shows.
 * 3. An offer that goes because the person did something else (an answer starts being written, the
 *    permission is switched off) while the ring is on it first hands the ring to the question box by
 *    Steam's transfer, then goes: a kept chip would show a picture the person just switched off. If
 *    Steam declines, the chip goes anyway and the ring is handed on again once the chip is gone, as
 *    the A press does. The dock does not scroll, so this hand-over moves no page.
 * 4. A on the chip attaches while the ring still rests on it, then hands the ring to the question box
 *    before the chip goes; `pressThenHandRingOn` hands it on again if the ring was left on nothing.
 * 5. The one exception (plan 111, board 10, tab 7, card B), only on the reopening that follows bonsAI's
 *    own "Close menu & take screenshot", only once, and only while nothing has been pressed since
 *    (ownCaptureReopening.ts): the offer takes the row at once and the ring is moved onto it by
 *    Steam's transfer. The chip under the ring is never taken away first: the offer is drawn over the
 *    chips (`overChips`), the ring is handed to it, and only then do the chips go. The transfer is tried
 *    for half a second (Steam fills in a new control's handle a moment late). If Steam refuses to the
 *    end, the ring goes to the question box, the chips go and the offer still shows; if the box is
 *    refused too, the ring is handed on again once the chips are gone, as in point 3. A press while it
 *    is still trying gives the chips back and point 1 holds. The ring is moved only from nothing or from
 *    bonsAI's own controls: if it is anywhere else (Quick Access open on another tab, bonsAI hidden), the
 *    offer is drawn, the ring stays where it is, and the exception is over.
 * Offers are compared by the picture's path, not by object: the store makes a new object on every
 * look, and a second look at the same picture has neither left nor arrived.
 *
 * Does not: Decide whether there is an offer (useFreshScreenshotOffer.ts and freshScreenshot.ts do,
 * and only with the permission on and the Kids lock off), build the attachment, or show a notice of its own: the hook's
 * `attachOffer` sets exactly what the picker sets and says "Screenshot attached".
 *
 * Gotchas: The chip look's stylesheet rule sets 8 px of padding on each side with `!important`
 * (presetChipLabel.ts), which an inline style cannot undo; the drawing has 3 px at the left, so the
 * picture is pulled 5 px into that padding. Under the ring the chips' pale blue fill applies as it is,
 * and the words brighten by one rule of their own in section-4.ts (the class `bonsai-fresh-shot-chip`
 * names this chip there). The small picture is the back end's preview; on the Deck,
 * with no image library there, it is the whole file as text, drawn at 34 by 21.
 */
import React, { useEffect, useReducer, useRef, type CSSProperties, type RefObject } from "react";
import { Button, Focusable } from "@decky/ui";

import type { ScreenshotItem } from "../../types/bonsaiUi";
import { registerNavFocus, unregisterNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { leftAtEdge } from "../../shared/dpad/leftEdge";
import { pressThenHandRingOn } from "../../shared/dpad/handRingOnWhenGone";
import { elementHasGamepadFocus, uiGamepadFocusElement } from "../../shared/dpad/uiDocument";
import { DECK_MENU_PANEL_BG } from "../../shared/constants";
import { textPx } from "../../styles/textPx";
import { chipRowExitUp } from "./presetRowFocusNav";
import { PRESET_CHIP_HEIGHT_PX } from "./presetRowLayout";
import {
  endOwnCaptureReopening,
  ownShotMayTakeRing,
  subscribeOwnCaptureReopening,
} from "../media/ownCaptureReopening";
import { registerFreshShotChipNav, takeFreshShotChipFocus, unregisterFreshShotChipNav } from "./freshShotChipNav";

/** The words on the chip and its spoken name (the plan's wording, drawn on board 7). */
const FRESH_SHOT_OFFER_WORDS = "Attach the screenshot you just took";

/** The drawing's small picture: 34 by 21, 2 px corners, cropped to fill (68-share.css, `.b7t6-thumb`). */
const PICTURE_STYLE: CSSProperties = {
  flex: "none",
  width: 34,
  height: 21,
  borderRadius: 2,
  objectFit: "cover",
  display: "block",
  marginLeft: -5,
};

/** Over the chips while the ring is handed across (header, point 5): solid, so the chips' words do not show through. */
const OVER_CHIPS_STYLE: CSSProperties = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  zIndex: 2,
  background: DECK_MENU_PANEL_BG,
};

/** How often, and how many times, the ring is offered to the chip after bonsAI's own capture. */
const TAKE_RING_MS = 50;
const TAKE_RING_TRIES = 10;

/** Whether Steam's ring is on `el` or inside it. */
function ringInside(el: HTMLElement | null): boolean {
  const ring = uiGamepadFocusElement();
  return Boolean(ring && el?.contains(ring));
}

/** The ring is on a control that is not bonsAI's: neither in its box nor in its title view (askBarRingWatch.ts's test). */
function ringOutsidePlugin(ring: HTMLElement, row: HTMLElement | null): boolean {
  // focus-patterns-allow: asking whose control has the ring, not finding a target to focus.
  return ring.closest(".bonsai-chat-title") === null && row?.closest(".bonsai-scope")?.contains(ring) !== true;
}

/** The same picture, whatever the object: the store makes a new one on every look. */
function samePicture(a: ScreenshotItem | null, b: ScreenshotItem | null): boolean {
  return (a?.path ?? null) === (b?.path ?? null);
}

/**
 * In: the row's host (where the ring counts as "on the row"), the chip's own container, the newest
 * offer from the hook, the hand-over to the question box, and whether the row is the help chip's (then
 * nothing is drawn, so the ring is left alone). Out: the offer the row should draw now, and whether the
 * chips must stay under it because the ring has not left them yet (header, point 5).
 * Can go wrong: if Steam declines the hand-over, the offer still goes, and the ring is handed on once
 * more after the chip is gone; nothing waits on the ring for ever.
 */
export function useFreshShotHeldForRing(
  rowRef: RefObject<HTMLElement | null>,
  chipRef: RefObject<HTMLElement | null>,
  newest: ScreenshotItem | null,
  handRingToBox: () => boolean,
  helpChipShown: boolean,
): { offer: ScreenshotItem | null; overChips: boolean } {
  const drawn = useRef<ScreenshotItem | null>(null);
  const handedOver = useRef(false);
  const overChips = useRef(false);
  const [, redraw] = useReducer((n: number) => n + 1, 0);

  /* Point 5: bonsAI's own picture, on the reopening that follows, with nothing pressed since. */
  const ownArrival = newest !== null && !helpChipShown && ownShotMayTakeRing(newest.name);
  if (overChips.current && !ownArrival) {
    /* A press (or the offer going) before the ring was handed over: the chips are back, point 1 holds. */
    overChips.current = false;
    drawn.current = null;
  }

  if (samePicture(drawn.current, newest)) {
    drawn.current = newest;
  } else {
    const ringOnOffer = drawn.current !== null && !handedOver.current && ringInside(chipRef.current);
    const arrivalWaits = newest !== null && ringInside(rowRef.current);
    if (!ringOnOffer) {
      drawn.current = arrivalWaits && !ownArrival ? null : newest;
      overChips.current = arrivalWaits && ownArrival;
    }
  }
  if (samePicture(drawn.current, newest)) handedOver.current = false;

  /* Point 3 of the header: the offer under the ring is going; the ring leaves it first, by Steam's transfer. */
  const ringMustMove = drawn.current !== null && !samePicture(drawn.current, newest);
  useEffect(() => {
    if (!ringMustMove) return;
    handedOver.current = true;
    const chip = chipRef.current;
    if (handRingToBox()) {
      redraw();
      return;
    }
    /* Steam declined: the chip goes anyway, and the ring is handed on again once it is gone. */
    pressThenHandRingOn(chip, redraw, () => void handRingToBox());
  }, [ringMustMove, handRingToBox, chipRef]);

  useEffect(() => subscribeOwnCaptureReopening(redraw), []);
  const toBox = useRef(handRingToBox);
  toBox.current = handRingToBox;
  const takesRing = ownArrival && samePicture(drawn.current, newest);
  const ownName = newest?.name ?? "";
  useEffect(() => {
    if (!takesRing) return undefined;
    let tries = 0;
    let timer = 0;
    const chipsMayGo = () => {
      overChips.current = false;
      endOwnCaptureReopening();
      redraw();
    };
    const tryToTake = () => {
      /* Asked again at every try: a press since the last one ends it, before the screen has caught up. */
      if (!ownShotMayTakeRing(ownName)) return redraw();
      tries += 1;
      const ring = uiGamepadFocusElement();
      const ringOnNothing = !ring || ring === ring.ownerDocument.body;
      if (!ringOnNothing && ringOutsidePlugin(ring, rowRef.current)) return chipsMayGo();
      const lastTry = tries >= TAKE_RING_TRIES;
      /* With the ring on nothing, Steam is still opening the panel: it places its ring first. */
      const taken = (!ringOnNothing || lastTry) && takeFreshShotChipFocus();
      if (!taken && !lastTry) {
        timer = window.setTimeout(tryToTake, TAKE_RING_MS);
        return;
      }
      const inRow = ringInside(rowRef.current);
      if (!taken && (ringOnNothing || inRow)) toBox.current();
      /* The chips go now. Were the ring still on one of them, it is handed on once that chip is gone. */
      pressThenHandRingOn(inRow ? ring : null, chipsMayGo, () => void (takeFreshShotChipFocus() || toBox.current()));
    };
    tryToTake();
    return () => window.clearTimeout(timer);
  }, [takesRing, ownName, rowRef]);

  /* Points 1 and 2: an offer waiting for the ring to leave the row, and one kept for the ring past its two
     minutes, both change only when the ring moves, so the row is looked at again after every move. */
  const watchRing = drawn.current !== null || !samePicture(drawn.current, newest);
  useEffect(() => {
    if (!watchRing) return undefined;
    const page = rowRef.current?.ownerDocument ?? document;
    let later = 0;
    /* Read once the move is over: while focus leaves, the page names no element yet. */
    const afterRingMoves = () => {
      window.clearTimeout(later);
      later = window.setTimeout(redraw, 0);
    };
    page.addEventListener("focusin", afterRingMoves, true);
    page.addEventListener("focusout", afterRingMoves, true);
    return () => {
      window.clearTimeout(later);
      page.removeEventListener("focusin", afterRingMoves, true);
      page.removeEventListener("focusout", afterRingMoves, true);
    };
  }, [watchRing, rowRef]);

  return { offer: drawn.current, overChips: overChips.current };
}

/** The chip's own focus container: the help chip's twin, with the offer's handle as well (see the header). */
function FreshShotChipRoot(props: {
  rootRef: RefObject<HTMLDivElement | null>;
  leaveDown: () => boolean;
  overChips: boolean;
  children: React.ReactNode;
}) {
  const navRef = useRef<NavRefHolder["current"]>(null);
  useEffect(() => {
    registerFreshShotChipNav(navRef);
    registerNavFocus("preset-carousel", navRef);
    return () => {
      unregisterFreshShotChipNav(navRef);
      unregisterNavFocus("preset-carousel", navRef);
    };
  }, []);
  return (
    <Focusable
      ref={props.rootRef}
      style={props.overChips ? OVER_CHIPS_STYLE : undefined}
      {...({
        navRef,
        onMoveUp: () => chipRowExitUp(),
        onMoveDown: () => props.leaveDown() === true,
        onMoveLeft: (evt: unknown) => leftAtEdge("fresh-shot-chip", evt),
        onMoveRight: () => true,
      } as Record<string, unknown>)}
    >
      {props.children}
    </Focusable>
  );
}

/**
 * The one chip, as drawn on board 7 (card C): 26 tall and the row's whole width, in the suggestion
 * chips' look, the picture 34 by 21 at its left, a 7 px gap, then the words, cut with "…" if they do
 * not fit. `leaveDown` is the row's Down; `focusQuestionBox` hands the ring to the question box by
 * Steam's transfer; `onAttach` is the hook's `attachOffer`; `overChips` lays it over the chips for the
 * moment the ring is still on one of them (header, point 5).
 */
export function FreshScreenshotChip(props: {
  offer: ScreenshotItem;
  rootRef: RefObject<HTMLDivElement | null>;
  leaveDown: () => boolean;
  focusQuestionBox: () => boolean;
  onAttach: () => void;
  overChips: boolean;
}) {
  const { offer, rootRef, leaveDown, focusQuestionBox, onAttach, overChips } = props;
  return (
    <FreshShotChipRoot rootRef={rootRef} leaveDown={leaveDown} overChips={overChips}>
      <Button
        className="bonsai-preset-glass bonsai-fresh-shot-chip"
        onClick={(e: MouseEvent) => {
          const pressed = e.currentTarget as HTMLElement | null;
          pressThenHandRingOn(
            pressed,
            () => {
              /* Attach while the ring still rests on the chip (a chip kept past its two minutes is still
                 attachable then), then the ring leaves it before the chip goes (header, point 4). */
              onAttach();
              if (elementHasGamepadFocus(pressed)) focusQuestionBox();
            },
            () => void focusQuestionBox(),
          );
        }}
        style={{
          width: "100%",
          minHeight: PRESET_CHIP_HEIGHT_PX,
          gap: 7,
          fontSize: textPx(11),
          color: "#c4d3e2",
        }}
        aria-label={FRESH_SHOT_OFFER_WORDS}
      >
        {offer.preview_data_uri ? (
          <img src={offer.preview_data_uri} alt="" style={PICTURE_STYLE} />
        ) : (
          <span aria-hidden style={{ ...PICTURE_STYLE, background: "rgba(255, 255, 255, 0.06)" }} />
        )}
        <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textAlign: "left" }}>
          {FRESH_SHOT_OFFER_WORDS}
        </span>
      </Button>
    </FreshShotChipRoot>
  );
}
