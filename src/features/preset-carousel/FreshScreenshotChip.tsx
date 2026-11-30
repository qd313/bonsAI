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
import { textPx } from "../../styles/textPx";
import { chipRowExitUp } from "./presetRowFocusNav";
import { PRESET_CHIP_HEIGHT_PX } from "./presetRowLayout";
import { registerFreshShotChipNav, unregisterFreshShotChipNav } from "./freshShotChipNav";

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

/** Whether Steam's ring is on `el` or inside it. */
function ringInside(el: HTMLElement | null): boolean {
  const ring = uiGamepadFocusElement();
  return Boolean(ring && el?.contains(ring));
}

/** The same picture, whatever the object: the store makes a new one on every look. */
function samePicture(a: ScreenshotItem | null, b: ScreenshotItem | null): boolean {
  return (a?.path ?? null) === (b?.path ?? null);
}

/**
 * In: the row's host (where the ring counts as "on the row"), the chip's own container, the newest
 * offer from the hook, and the hand-over to the question box. Out: the offer the row should draw now.
 * Can go wrong: if Steam declines the hand-over, the offer still goes, and the ring is handed on once
 * more after the chip is gone; nothing waits on the ring for ever.
 */
export function useFreshShotHeldForRing(
  rowRef: RefObject<HTMLElement | null>,
  chipRef: RefObject<HTMLElement | null>,
  newest: ScreenshotItem | null,
  handRingToBox: () => boolean,
): ScreenshotItem | null {
  const drawn = useRef<ScreenshotItem | null>(null);
  const handedOver = useRef(false);
  const [, redraw] = useReducer((n: number) => n + 1, 0);

  if (samePicture(drawn.current, newest)) {
    drawn.current = newest;
  } else {
    const ringOnOffer = drawn.current !== null && !handedOver.current && ringInside(chipRef.current);
    const arrivalWaits = newest !== null && ringInside(rowRef.current);
    if (!ringOnOffer) drawn.current = arrivalWaits ? null : newest;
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

  return drawn.current;
}

/** The chip's own focus container: the help chip's twin, with the offer's handle as well (see the header). */
function FreshShotChipRoot(props: {
  rootRef: RefObject<HTMLDivElement | null>;
  leaveDown: () => boolean;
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
 * Steam's transfer; `onAttach` is the hook's `attachOffer`.
 */
export function FreshScreenshotChip(props: {
  offer: ScreenshotItem;
  rootRef: RefObject<HTMLDivElement | null>;
  leaveDown: () => boolean;
  focusQuestionBox: () => boolean;
  onAttach: () => void;
}) {
  const { offer, rootRef, leaveDown, focusQuestionBox, onAttach } = props;
  return (
    <FreshShotChipRoot rootRef={rootRef} leaveDown={leaveDown}>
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
