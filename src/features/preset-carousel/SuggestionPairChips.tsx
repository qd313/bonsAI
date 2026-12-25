/**
 * Title: Two buttons of another feature's, in place of the suggestion chips
 *
 * Purpose: The row above the question box can hold two buttons that ask or offer something about the newest answer
 *          instead of its suggestions. Both always show, whether the row shows two suggestions, one or none.
 *
 *     [ I beat Soul Master ] [ Still stuck ]
 *     [ the question box ...               ]
 *
 * Used for: MainTabPresetRow.tsx, for its `pair`.
 *
 * Solves: The pair looks and walks exactly as two suggestions do (the row's own container, D-pad graph, widening chip
 *         and scrolling words), and the ring is never left on nothing when the pair goes: a press takes its own two
 *         buttons away, and so does a new answer or another chat. Steam then has nothing holding the ring, so once
 *         the pair is off the screen, and only if nothing else has taken the ring, it is handed on (`handRingOn`).
 *
 * Does not: Decide when a pair shows or what its buttons do (the caller), or wait for the ring to leave the row before
 *           it comes (MainTabPresetRow.tsx does that).
 */
import { useEffect, useLayoutEffect, useRef } from "react";
import { Button } from "@decky/ui";

import { pressThenHandRingOn } from "../../shared/dpad/handRingOnWhenGone";
import { uiGamepadFocusElement } from "../../shared/dpad/uiDocument";
import { textPx } from "../../styles/textPx";
import { PresetChipText } from "./presetChipButton";
import { prefersReducedMotion } from "./presetChipShared";
import { PresetRowFocusRoot, usePresetRowNav } from "./presetRowFocusNav";
import { PRESET_CHIP_HEIGHT_PX } from "./presetRowLayout";
import { usePresetChipWiden } from "./usePresetChipWiden";

type PairButton = { label: string; onPress: () => void };

/** Two buttons to show in place of the suggestions. `onShown` runs once they are on screen: a pair may have to wait first. */
export type SuggestionPair = { left: PairButton; right: PairButton; onShown?: () => void };

/**
 * In: the pair, the row's own way down, and where the ring goes when the pair leaves the screen from under it.
 * Out: the two buttons, sharing the row as two suggestions do.
 */
export function SuggestionPairChips(props: { pair: SuggestionPair; onExitDown: () => boolean; handRingOn: () => void }) {
  const buttons = [props.pair.left, props.pair.right];
  const nav = usePresetRowNav(buttons.length, props.onExitDown);
  const widen = usePresetChipWiden(buttons.map((b) => b.label), buttons.length);
  const rowRef = useRef<HTMLDivElement | null>(null);
  const handOnRef = useRef(props.handRingOn);
  handOnRef.current = props.handRingOn;
  const { onShown } = props.pair;
  useEffect(() => onShown?.(), [onShown]);
  /* Runs as the pair is taken down, while its buttons are still in the page: the last moment to see the ring on one. */
  useLayoutEffect(() => {
    const row = rowRef.current;
    return () => {
      const ring = uiGamepadFocusElement();
      if (ring && row?.contains(ring)) pressThenHandRingOn(ring, () => {}, () => handOnRef.current());
    };
  }, []);

  return (
    <div ref={rowRef} style={{ minWidth: 0 }}>
      <PresetRowFocusRoot className="bonsai-preset-across">
        {buttons.map((b, i) => (
          <div
            key={i === 0 ? "left" : "right"}
            className="bonsai-preset-carousel-slot"
            data-bonsai-preset-visible="true"
            ref={widen.slotRef(i)}
            style={widen.slotStyle(i)}
          >
            <Button
              className={"bonsai-preset-glass" + (nav.isBlockedEdge(i) ? " bonsai-preset-chip-blocked-edge" : "")}
              ref={nav.setButtonRef[i]}
              {...nav.handlersFor(i, buttons.length)}
              {...widen.ringHandlers(i)}
              focusable
              onClick={b.onPress}
              aria-label={b.label}
              style={{ width: "100%", minHeight: PRESET_CHIP_HEIGHT_PX, fontSize: textPx(11), color: "#c4d3e2" }}
            >
              <span className="bonsai-preset-chip-label">
                <PresetChipText
                  text={b.label}
                  scroll={!prefersReducedMotion()}
                  onNeed={widen.reportNeed(i)}
                  stub={widen.stubFor(i)}
                />
              </span>
            </Button>
          </div>
        ))}
      </PresetRowFocusRoot>
    </div>
  );
}
