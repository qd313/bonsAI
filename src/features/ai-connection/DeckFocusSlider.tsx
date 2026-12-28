/**
 * Title: Deck focus slider
 *
 * Purpose: The slider control drawn on several rows in Settings and the
 * AI tab — how long to keep the model warm, how long to wait
 * for a reply before giving up, how detailed replies should be. It draws a
 * horizontal track with a fill bar and, sometimes, tick marks, plus one
 * round thumb: drag it with a finger or mouse, or grab it with the D-pad and
 * step it left and right. This file is the one place that owns the track
 * math, the thumb's look, and how D-pad stepping works, so every slider row
 * in the plugin drags and steps the same way.
 *
 * Used for: Settings and Ollama sliders (keep-alive, reply
 * verbosity, connection timeout) — any row that needs a drag-or-step number
 * picker.
 *
 * Solves: Shared track math, thumb visuals, and horizontal D-pad stepping,
 * so a new slider row does not have to reinvent any of it.
 *
 * Does not: Join the vertical focus graph on its own. Whatever screen uses
 * this slider still has to pass `onMoveUp` / `onMoveDown` (and a
 * `thumbHostRef`, so the stops above and below can hop onto the knob) — see
 * the repo's decky-ui-focus policy — or D-pad Up/Down here will not lead
 * where the screen means it to.
 *
 * How it works:
 * 1. `DeckFocusSlider()` draws the track shell, the rail, the fill bar, and
 *    any tick marks, then renders one `DeckFocusSliderThumb()` positioned by
 *    `thumbPct`.
 * 2. A pointer drag on the track itself (`onTrackPointerDown`/`onTrackPointerMove`)
 *    calls `onSelectClientX`, so tapping or dragging anywhere on the track
 *    jumps the thumb straight there.
 * 3. The thumb's D-pad handlers are built once by `buildDeckThumbNavHandlers()`,
 *    which turns `onStepLeft`/`onStepRight` into Left/Right presses that
 *    claim the move, and passes `onMoveUp`/`onMoveDown` straight
 *    through so a parent section can bridge the slider into its own
 *    vertical flow. A Left that steps the value never counts towards
 *    leaving; at the first stop (`onStepLeft` says false) Left is a dead
 *    end, so the third Left in a row there goes to Steam's menu
 *    (leftEdge.ts).
 * 4. `DeckFocusSliderThumb()` wraps the visible dot in its own Focusable,
 *    tracks whether it is focused, dragging, or being edited, and forwards
 *    pointer drags on the dot itself back through `onPointerSelect` — the
 *    same callback the track uses, so dragging the dot and dragging the
 *    track do the same thing.
 * 5. An optional "edit" mode: when `editToggle` is set, pressing A on the
 *    thumb flips a local editing flag, which the caller can use to show
 *    something like a numeric readout while it is true.
 * 6. Visual state (focused / dragging / editing) is handed to the caller's
 *    own `getThumbDotStyle`, so every slider can look slightly different
 *    while sharing this file's math and behavior.
 */
import React, { useCallback, useMemo, useRef, useState } from "react";
import { Focusable } from "@decky/ui";
import { highlightCalls } from "../../shared/dpad/highlightCalls";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { textPx } from "../../styles/textPx";
import { leftActedInPlace, leftAtEdge } from "../../shared/dpad/leftEdge";

export type DeckSliderThumbVisualState = {
  focused: boolean;
  editing: boolean;
  dragging: boolean;
};

export type DeckFocusSliderThumbNavProps = {
  /** Handed Steam's press when Steam passes one (leftEdge.ts reads its repeat mark). */
  onMoveLeft: (evt?: unknown) => boolean | void;
  onMoveRight: () => boolean | void;
  onMoveUp?: () => boolean | void;
  onMoveDown?: () => boolean | void;
};

/** Merge internal thumb wrapper ref with an optional external host ref. */
function assignDeckSliderThumbHostRef(
  el: HTMLDivElement | null,
  internalRef: React.MutableRefObject<HTMLDivElement | null>,
  externalRef?: React.Ref<HTMLDivElement>,
): void {
  internalRef.current = el;
  if (!externalRef) return;
  if (typeof externalRef === "function") externalRef(el);
  else if (typeof externalRef === "object" && "current" in externalRef) {
    (externalRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }
}

/**
 * Left/Right must claim the move on `onMoveLeft`/`onMoveRight` themselves rather than step the
 * value from inside `onButtonDown`. Measured on the Deck: stepping
 * from `onButtonDown` still lets Steam's own navigation carry that same press out of the container,
 * because `onButtonDown`'s return value does not consume a direction the way a `Focusable` move
 * handler does -- so Left stepped the value once and then the ring left the plugin for the Quick
 * Access rail. Defaulting to `true` claims the move even when the callback returns void, the same
 * choice `buildChipNavHandlers` (preset-carousel/presetRowNav.ts) makes at the ends of the chip row.
 */
export function buildDeckThumbNavHandlers(nav: DeckFocusSliderThumbNavProps): Record<string, unknown> {
  return {
    onMoveUp: () => nav.onMoveUp?.() ?? false,
    onMoveDown: () => nav.onMoveDown?.() ?? false,
    onMoveLeft: (evt?: unknown) => nav.onMoveLeft(evt) ?? true,
    onMoveRight: () => nav.onMoveRight() ?? true,
  };
}

export type DeckFocusSliderThumbProps = {
  pct: number;
  focused: boolean;
  editing: boolean;
  onFocus: () => void;
  /** Gets the page's blur, or nothing when it is Steam that says the highlight has left. */
  onBlur: (ev?: React.FocusEvent) => void;
  onActivate?: () => void;
  nav: DeckFocusSliderThumbNavProps;
  /** Filled with the knob's Steam node, for a transfer onto it. */
  navRef?: NavRefHolder;
  onPointerSelect: (clientX: number) => void;
  getDotStyle: (state: DeckSliderThumbVisualState) => React.CSSProperties;
  hostRef?: React.Ref<HTMLDivElement>;
  hostProps?: React.HTMLAttributes<HTMLDivElement> & Record<string, unknown>;
  wrapRef: React.MutableRefObject<HTMLDivElement | null>;
};

/** Width of the box around the knob; the knob is about 22 px, so this is the touch target. */
const THUMB_BOX_W = 32;

/**
 * The white ring while the thumb has focus, drawn by the knob itself. Steam's own ring is switched
 * off on the thumb (`noFocusRing`) because Steam places it once, when the thumb takes focus, and does
 * not re-measure when the knob steps: on the Deck the frame sat
 * one step behind the knob, and it was drawn around the whole 42 px box. An outline on the dot cannot
 * lag or be wider than the dot. Same white as the plugin's other controls' ring.
 */
const THUMB_FOCUS_RING: React.CSSProperties = {
  outline: "2px solid rgba(255, 255, 255, 0.88)",
  outlineOffset: 1,
};

/** One focusable thumb on a Deck slider track (single- or dual-thumb layouts). */
export function DeckFocusSliderThumb(props: DeckFocusSliderThumbProps) {
  const {
    pct,
    focused,
    editing,
    onFocus,
    onBlur,
    onActivate,
    nav,
    navRef,
    onPointerSelect,
    getDotStyle,
    hostRef,
    hostProps,
    wrapRef,
  } = props;

  const [dragging, setDragging] = useState(false);

  const setWrapEl = useCallback(
    (el: HTMLDivElement | null) => {
      assignDeckSliderThumbHostRef(el, wrapRef, hostRef);
    },
    [hostRef, wrapRef],
  );

  const thumbNav = useMemo(() => buildDeckThumbNavHandlers(nav), [nav]);

  const thumbPointer = useMemo(
    () => ({
      onPointerDown: (ev: React.PointerEvent<HTMLDivElement>) => {
        onFocus();
        setDragging(true);
        ev.currentTarget.setPointerCapture(ev.pointerId);
        ev.stopPropagation();
        onPointerSelect(ev.clientX);
      },
      onPointerMove: (ev: React.PointerEvent<HTMLDivElement>) => {
        if (!ev.currentTarget.hasPointerCapture(ev.pointerId)) return;
        onPointerSelect(ev.clientX);
      },
      onPointerUp: (ev: React.PointerEvent<HTMLDivElement>) => {
        if (ev.currentTarget.hasPointerCapture(ev.pointerId)) {
          ev.currentTarget.releasePointerCapture(ev.pointerId);
        }
        setDragging(false);
      },
      onPointerCancel: (ev: React.PointerEvent<HTMLDivElement>) => {
        if (ev.currentTarget.hasPointerCapture(ev.pointerId)) {
          ev.currentTarget.releasePointerCapture(ev.pointerId);
        }
        setDragging(false);
      },
    }),
    [onFocus, onPointerSelect],
  );

  const dotStyle = getDotStyle({ focused, editing, dragging });

  return (
    <div
      ref={setWrapEl}
      {...hostProps}
      style={{
        position: "absolute",
        left: `calc(${pct}% - ${THUMB_BOX_W / 2}px)`,
        top: 0,
        width: THUMB_BOX_W,
        height: 40,
        zIndex: 2,
        ...hostProps?.style,
      }}
    >
      <Focusable
        flow-children="vertical"
        noFocusRing
        {...thumbNav}
        {...(navRef ? ({ navRef } as Record<string, unknown>) : null)}
        onActivate={onActivate}
        /* The knob draws its own frame, so it has to hear of the highlight also when the page's focus is lost. */
        {...highlightCalls(() => wrapRef.current, onFocus, onBlur)}
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
          paddingTop: 4,
          boxSizing: "border-box",
        }}
      >
        <div
          {...thumbPointer}
          style={{
            width: 18,
            height: 18,
            marginTop: 2,
            borderRadius: 999,
            flexShrink: 0,
            touchAction: "none",
            ...dotStyle,
            ...(focused ? THUMB_FOCUS_RING : null),
          }}
        />
      </Focusable>
    </div>
  );
}

export type DeckFocusSliderProps = {
  className?: string;
  header: React.ReactNode;
  thumbPct: number;
  fillPct?: number;
  tickPcts?: number[];
  trackRef?: React.MutableRefObject<HTMLDivElement | null>;
  thumbHostRef?: React.Ref<HTMLDivElement>;
  thumbHostProps?: React.HTMLAttributes<HTMLDivElement> & Record<string, unknown>;
  onSelectClientX: (clientX: number) => void;
  /** One stop left; false when the knob is already at its first stop and nothing moved. */
  onStepLeft: () => boolean | void;
  onStepRight: () => void;
  onMoveUp?: () => boolean;
  onMoveDown?: () => boolean;
  /** Filled with the knob's Steam node, for a transfer onto it. */
  thumbNavRef?: NavRefHolder;
  editToggle?: boolean;
  getThumbDotStyle: (state: DeckSliderThumbVisualState) => React.CSSProperties;
  belowTrack?: React.ReactNode;
  description?: React.ReactNode;
};

/**
 * The card around a slider's track. The knob's middle sits on the track's end, so at the first and last
 * place half the knob and its white ring (14 from the middle) stick out past the track. The side padding
 * is that reach plus 2 to spare; with less, the ring was drawn across the card's border.
 */
export const TRACK_SHELL_STYLE: React.CSSProperties = {
  width: "100%",
  minWidth: 0,
  borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.16)",
  background: "rgba(255,255,255,0.04)",
  padding: "14px 16px 10px 16px",
  boxSizing: "border-box",
};

const TRACK_STYLE: React.CSSProperties = {
  position: "relative",
  width: "100%",
  height: 34,
  touchAction: "none",
  cursor: "pointer",
};

const RAIL_STYLE: React.CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  top: 14,
  height: 6,
  borderRadius: 999,
  background: "rgba(255,255,255,0.2)",
};

/** Single-thumb Deck focus slider with shared track, pointer, and D-pad behavior. */
export function DeckFocusSlider(props: DeckFocusSliderProps) {
  const {
    className,
    header,
    thumbPct,
    fillPct = thumbPct,
    tickPcts,
    trackRef: externalTrackRef,
    thumbHostRef,
    thumbHostProps,
    onSelectClientX,
    onStepLeft,
    onStepRight,
    onMoveUp,
    onMoveDown,
    thumbNavRef,
    editToggle = false,
    getThumbDotStyle,
    belowTrack,
    description,
  } = props;

  const internalTrackRef = useRef<HTMLDivElement | null>(null);
  const thumbWrapRef = useRef<HTMLDivElement | null>(null);

  const setTrackEl = useCallback(
    (el: HTMLDivElement | null) => {
      internalTrackRef.current = el;
      if (externalTrackRef) externalTrackRef.current = el;
    },
    [externalTrackRef],
  );
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState(false);
  const [editing, setEditing] = useState(false);

  const onTrackPointerDown = useCallback(
    (ev: React.PointerEvent<HTMLDivElement>) => {
      setDragging(true);
      ev.currentTarget.setPointerCapture(ev.pointerId);
      onSelectClientX(ev.clientX);
    },
    [onSelectClientX],
  );

  const onTrackPointerMove = useCallback(
    (ev: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging) return;
      onSelectClientX(ev.clientX);
    },
    [dragging, onSelectClientX],
  );

  const onTrackPointerUp = useCallback(
    (ev: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging) return;
      if (ev.currentTarget.hasPointerCapture(ev.pointerId)) {
        ev.currentTarget.releasePointerCapture(ev.pointerId);
      }
      setDragging(false);
    },
    [dragging],
  );

  const onThumbBlur = useCallback((ev?: React.FocusEvent) => {
    const rt = ev?.relatedTarget as Node | null;
    if (ev && (!rt || thumbWrapRef.current?.contains(rt))) return;
    setFocused(false);
    setEditing(false);
  }, []);

  const thumbNav = useMemo(
    (): DeckFocusSliderThumbNavProps => ({
      onMoveLeft: (evt?: unknown) => {
        if (onStepLeft() === false) return leftAtEdge("slider", evt);
        leftActedInPlace();
        return true;
      },
      onMoveRight: () => {
        onStepRight();
        return true;
      },
      onMoveUp,
      onMoveDown,
    }),
    [onMoveDown, onMoveUp, onStepLeft, onStepRight],
  );

  return (
    <div
      className={className}
      style={{
        width: "100%",
        minWidth: 0,
        maxWidth: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        overflowWrap: "anywhere",
        wordBreak: "break-word",
      }}
    >
      <div
        className="bonsai-prose"
        style={{
          fontSize: textPx(13),
          color: "#cdd9e6",
          lineHeight: 1.35,
          paddingLeft: 2,
          minWidth: 0,
          maxWidth: "100%",
          overflowWrap: "anywhere",
          wordBreak: "break-word",
        }}
      >
        {header}
      </div>
      <div style={TRACK_SHELL_STYLE}>
        <div
          ref={setTrackEl}
          onPointerDown={onTrackPointerDown}
          onPointerMove={onTrackPointerMove}
          onPointerUp={onTrackPointerUp}
          onPointerCancel={onTrackPointerUp}
          style={TRACK_STYLE}
        >
          <div style={RAIL_STYLE} />
          {tickPcts?.map((tickPct, i) => (
            <div
              key={i}
              aria-hidden
              style={{
                position: "absolute",
                left: `${tickPct}%`,
                top: 10,
                width: 2,
                height: 14,
                marginLeft: -1,
                background: "rgba(255,255,255,0.35)",
                pointerEvents: "none",
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              left: 0,
              width: `${fillPct}%`,
              top: 14,
              height: 6,
              borderRadius: 999,
              background: "rgba(124, 214, 255, 0.45)",
              pointerEvents: "none",
            }}
          />
          <DeckFocusSliderThumb
            pct={thumbPct}
            focused={focused}
            editing={editing}
            onFocus={() => setFocused(true)}
            onBlur={onThumbBlur}
            onActivate={
              editToggle
                ? () => {
                    setEditing((prev) => !prev);
                  }
                : undefined
            }
            nav={thumbNav}
            navRef={thumbNavRef}
            onPointerSelect={onSelectClientX}
            getDotStyle={getThumbDotStyle}
            hostRef={thumbHostRef}
            hostProps={thumbHostProps}
            wrapRef={thumbWrapRef}
          />
        </div>
        {belowTrack}
      </div>
      {description ? (
        <div className="bonsai-prose" style={{ fontSize: textPx(11), color: "#9fb7d5", lineHeight: 1.35 }}>
          {description}
        </div>
      ) : null}
    </div>
  );
}
