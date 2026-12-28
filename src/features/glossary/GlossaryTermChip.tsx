/**
 * Title: Glossary term chip
 *
 * Purpose: One underlined word inside an AI reply, for a term the game does
 * not explain well on its own (like "kiting" in Deep Rock Galactic: Survivor).
 * Tapping or pressing A on it opens a small floating definition — a short
 * one-line peek first, then the full explanation — with a button to ask the
 * AI to explain further. It closes itself again after a few seconds, or
 * when dismissed.
 *
 * Used for: Drawn by MainTabBonsaiAiMarkdownChunk wherever it finds one of
 * these known terms inside a reply.
 *
 * Solves: The game's own glossary leaves some terms undefined; this lets a
 * player look one up without derailing the conversation to ask about it.
 *
 * Does not: Decide which words count as glossary terms, or find them inside
 * the reply text — the words come from the knowledge library (glossaryStore.ts)
 * and glossaryTermMatch.ts finds them. This file only draws one term that
 * has already been matched.
 *
 * Gotchas:
 * - Touch and the D-pad behave differently on purpose. A tap shows the
 *   short peek first and dismisses itself on a timer; pressing A instead
 *   goes straight to the full definition, and a second A asks the AI to
 *   explain further. See the note on the touch path below for why they are
 *   split this way.
 * - A is `onOKButton`, never `onActivate`: Steam calls `onActivate` for a finger's tap too, so one
 *   tap ran the tap step and then A's, which opened the full box at once, and a second tap asked the AI
 *   (workshop:test-evidence/plan118-T2-WORDS.json). By finger only "Explain further" asks.
 * - A finger's click may never reach the word. The tap gives the word the page's focus, Steam then
 *   jumps the page so the word stands clear of its edges, and only after that is the click handed out:
 *   to whatever is under the finger by then. So the short peek's clock starts when the highlight
 *   arrives under a finger, not at the click (3 of 3 peeks stayed for good,
 *   workshop:test-evidence/plan118-T4-WORDS.json).
 * - Closing the popup with B has to use `onCancelButton`, not the ordinary
 *   button handler — a plain handler let the press close the popup and
 *   still back the D-pad out of the whole reply at the same time.
 *   `onCancelButton` is the one that actually stops there (measured on the
 *   Deck).
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Focusable } from "@decky/ui";

import { getUiDocument } from "../../shared/dpad/uiDocument";

import type { DrgGlossaryTerm } from "./glossaryStore";
import {
  isCancelDeckButtonEvent,
  isDeckDirectionDownEvent,
  isDeckDirectionLeftEvent,
  isDeckDirectionRightEvent,
  isDeckDirectionUpEvent,
  isOkDeckButtonEvent,
} from "../../shared/dpad/focusNavigation";
import { registerDrgGlossaryTermChip } from "../../shared/dpad/glossaryTermRegistry";
import { registerRowNav } from "../../shared/dpad/focusPerTurnRow";
import { highlightCalls } from "../../shared/dpad/highlightCalls";
import { takeNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { findTabContentsScroll, readableBottomOf } from "../../shared/dpad/chatPanelScroll";
import {
  placeGlossaryTooltip,
  type GlossaryTooltipPlacement,
} from "./glossaryTooltipPlacement";
import { textPx } from "../../styles/textPx";

/** Per-mount counter for chip ids; only needs to be unique among mounted chips. */
let termChipSeq = 0;

export type DrgGlossaryTermChipProps = {
  term: DrgGlossaryTerm;
  /** The exact substring matched in the reply (may differ in case/tense from `term.term`). */
  matchedText: string;
  onExplainFurther?: (term: DrgGlossaryTerm) => void;
};

type ChipState = "idle" | "peek" | "full";

/** Re-checks after an open, for moves that raise no scroll event we hear. */
const TOOLTIP_SETTLE_PASS_DELAYS_MS = [100, 300, 900];

/*
 * A tap-opened popup dismisses itself; a gamepad-opened one does not. Touch has no B button and no
 * blur to lean on (tapping empty QAM space moves no focus), so without a timer a tapped popup
 * could sit over the reply forever. The peek is one short sentence — 4s covers reading it twice;
 * the full definition gets long enough to read it and still reach the Explain further button.
 */
export const TAP_PEEK_DISMISS_MS = 4000;
export const TAP_FULL_DISMISS_MS = 10000;

/** A highlight that arrives this soon after a finger went down on the word was brought by that finger (a tap is far shorter). */
const FINGER_BRINGS_HIGHLIGHT_MS = 1000;

function isAnyDirectionEvent(evt: unknown): boolean {
  return (
    isDeckDirectionUpEvent(evt) ||
    isDeckDirectionDownEvent(evt) ||
    isDeckDirectionLeftEvent(evt) ||
    isDeckDirectionRightEvent(evt)
  );
}

/**
 * The chip itself: the underlined word, plus its popup while open.
 *
 * In: the glossary term to show, the exact text matched in the reply
 * (which may differ in case or tense from the term's own name), and a
 * callback for when someone asks to explain it further.
 * Out: the underlined span, plus — while open — a small floating popup
 * portalled to the very top of the page, so it can escape the reply
 * bubble's own clipping and blur effects.
 *
 * What can go wrong: the word moves after the popup opens (Steam scrolls it
 * into view), so the popup re-places itself on every scroll — see reposition. Nothing here calls the
 * backend; the only side effect is onExplainFurther, which starts a new Ask
 * elsewhere.
 *
 * 1. Track state as one of idle / peek / full.
 * 2. Register this chip's DOM node under a per-mount id, so other code
 *    (the reply stack) can find and clear it without a page-wide search.
 * 3. On the D-pad: A calls activate(), which opens straight to full and,
 *    from full, calls onExplainFurther, closes and hands the ring to the
 *    question box (handRingOnAfterSend); the full box says so in a
 *    hint line (a separate D-pad stop inside the box, a portal to the page
 *    body, took Steam's ring but no A or B reached it on the Deck:
 *    workshop:test-evidence/plan96-P96-F6-EXPLAIN.json). B or any direction
 *    press closes the popup.
 * 4. On touch: a tap calls onTermTap(), which steps
 *    idle → peek → full → idle one stage at a time, with peek and full
 *    each dismissing themselves on a timer.
 * 5. When open, the popup is drawn through a portal to the page body
 *    rather than inside the chip, placed from the word's current box,
 *    above the dock, and placed again after every scroll.
 */
export function DrgGlossaryTermChip(props: DrgGlossaryTermChipProps) {
  const { term, matchedText, onExplainFurther } = props;
  const [state, setState] = useState<ChipState>("idle");

  // Stable per-mount id so this chip can be registered and de-registered without a DOM lookup.
  const idRef = useRef<string>("");
  if (!idRef.current) {
    termChipSeq += 1;
    idRef.current = `drg-glossary-${termChipSeq}`;
  }
  useEffect(() => () => registerDrgGlossaryTermChip(idRef.current, null), []);

  /** The chip's own DOM node, for anchoring the portal tooltip to its on-screen position. */
  const chipElRef = useRef<HTMLElement | null>(null);

  /* The word's own Steam nav node: the walk's only way onto it while the panel's page lacks the browser's focus. */
  const navRef = useRef<NavRefHolder["current"]>(null);

  /** One Explain further per open box: Steam's A and a synthetic click must not send two questions. */
  const explainFiredRef = useRef(false);

  /** The tooltip's own node and where it was last placed (null until the first measurement). */
  const tooltipElRef = useRef<HTMLSpanElement | null>(null);
  const [box, setBox] = useState<GlossaryTooltipPlacement | null>(null);

  /*
   * Place the tooltip from the word's box RIGHT NOW. Placing it once, from where the word stood at
   * the press, would leave it behind when Steam scrolls the word into view, and a word that had
   * been under the dock would end up under its own definition (glossaryTooltipPlacement.ts has
   * the Deck measurement). So this runs after the render AND after every scroll. The bottom
   * edge is the dock's top as the page reports it (readableBottomOf), never a number.
   */
  const reposition = () => {
    const wordEl = chipElRef.current;
    const tipEl = tooltipElRef.current;
    const scope = wordEl?.closest(".bonsai-scope")?.getBoundingClientRect();
    if (!wordEl || !tipEl || !scope) return;
    const pane = findTabContentsScroll(wordEl);
    const viewH = getUiDocument().documentElement?.clientHeight || 0;
    let bottomLimit = pane ? readableBottomOf(pane) : viewH || Number.POSITIVE_INFINITY;
    if (viewH > 0) bottomLimit = Math.min(bottomLimit, viewH);
    const next = placeGlossaryTooltip({
      word: wordEl.getBoundingClientRect(),
      scope,
      topLimit: Math.max(0, pane?.getBoundingClientRect().top ?? 0),
      bottomLimit,
      // scrollHeight is the text's own height even while capped; +2 is the border.
      height: tipEl.scrollHeight + 2,
    });
    setBox((prev) =>
      prev &&
      prev.left === next.left &&
      prev.top === next.top &&
      prev.width === next.width &&
      prev.maxHeight === next.maxHeight
        ? prev
        : next,
    );
  };
  const repositionRef = useRef(reposition);
  repositionRef.current = reposition;

  useLayoutEffect(() => {
    if (state === "idle") {
      setBox(null);
      return undefined;
    }
    repositionRef.current();
    const doc = getUiDocument();
    const again = () => repositionRef.current();
    // Capture: scroll events do not bubble.
    doc.addEventListener("scroll", again, true);
    window.addEventListener("resize", again);
    const timers = TOOLTIP_SETTLE_PASS_DELAYS_MS.map((ms) => window.setTimeout(again, ms));
    return () => {
      doc.removeEventListener("scroll", again, true);
      window.removeEventListener("resize", again);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [state]);

  const dismissTimerRef = useRef<number | null>(null);
  const clearDismissTimer = () => {
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
  };
  useEffect(() => clearDismissTimer, []);

  /** Every state change funnels through here so no path can leave a stale auto-dismiss pending. */
  const setChipState = (next: ChipState, autoDismissMs?: number) => {
    clearDismissTimer();
    // A box opening to full by any path (A, or a second tap) gets one fresh Explain further.
    if (next === "full") explainFiredRef.current = false;
    setState(next);
    if (autoDismissMs && next !== "idle") {
      dismissTimerRef.current = window.setTimeout(() => {
        dismissTimerRef.current = null;
        setState("idle");
      }, autoDismissMs);
    }
  };

  /*
   * A opens the full definition; a second A (from full) triggers explain-further and closes.
   * Mirrors BonsaiSpoilerFence's single-Focusable A/direction split: a real button is click-only,
   * the Focusable owns A and D-pad (`AGENTS.md (Decky focus graph)`).
   */
  const activate = () => {
    if (state === "full") {
      // Steam can call both onButtonDown and onOKButton for one A: only the call that sent hands the ring on.
      const sends = !explainFiredRef.current && Boolean(onExplainFurther);
      explainFurther();
      if (sends) handRingOnAfterSend();
    } else {
      explainFiredRef.current = false;
      setChipState("full");
    }
  };

  const explainFurther = () => {
    if (explainFiredRef.current) return;
    explainFiredRef.current = true;
    onExplainFurther?.(term);
    setChipState("idle");
  };

  /*
   * After A sends the question, the ring goes to the question box, the way the Ask button's own send does
   * (useAskBarPressHandlers). The send moves this answer into the earlier turns, which draws it again, so this
   * word leaves the page with the ring on it and nothing held the ring until the next press (seen on the Deck:
   * workshop:test-evidence/plan96-P96-F6-EXPLAIN-try2.json). The box is another container, so only Steam's transfer can reach it; if
   * that is refused the word keeps the ring (focusing itself, never crossing a container).
   */
  const handRingOnAfterSend = () => {
    if (!takeNavFocus("unified-input")) chipElRef.current?.focus();
  };

  /*
   * The touch path, distinct from `activate` on purpose. A tap wants the short plain-language
   * peek first (the maintainer asked for it), self-dismissing; a second tap while it shows
   * escalates to the full definition. A third tap dismisses rather than firing explain-further —
   * on a touchscreen an accidental triple-tap must not cost an Ask, so only the explicit
   * Explain further button sends one from this path.
   *
   * `tapStateRef` snapshots the state at pointerdown because on the Deck the tap itself moves
   * gamepad focus, so onFocus fires (idle → peek) *before* onClick — deciding from the live state
   * would make every first tap read "peek" and jump straight to full.
   */
  const tapStateRef = useRef<ChipState | null>(null);
  /** When a finger last went down on the word; null once the highlight has left it. */
  const fingerDownAtRef = useRef<number | null>(null);
  const onTermTap = () => {
    const from = tapStateRef.current ?? state;
    tapStateRef.current = null;
    if (from === "idle") setChipState("peek", TAP_PEEK_DISMISS_MS);
    else if (from === "peek") setChipState("full", TAP_FULL_DISMISS_MS);
    else setChipState("idle");
  };

  return (
    <Focusable
      className={`bonsai-drg-glossary-term${state !== "idle" ? " bonsai-drg-glossary-term--open" : ""}`}
      ref={(el: HTMLElement | null) => {
        chipElRef.current = el;
        registerDrgGlossaryTermChip(idRef.current, el);
        registerRowNav(el, navRef);
      }}
      {...({ navRef, onOKButton: activate } as Record<string, unknown>)}
      /* Steam's call and the page's event are one arrival: the page is silent without its focus, and a second
         arrival after a tap would stop the timer that closes the tap's hint. */
      {...highlightCalls(
        () => chipElRef.current,
        () => {
          const fingerDownAt = fingerDownAtRef.current;
          if (fingerDownAt !== null && Date.now() - fingerDownAt < FINGER_BRINGS_HIGHLIGHT_MS) {
            /* The tap's own peek, clock and all: its click may land beside the word (see the Gotchas). */
            if (state === "idle") setChipState("peek", TAP_PEEK_DISMISS_MS);
            return;
          }
          // Gamepad arrival takes over any tap-opened popup: kill its timer, keep what is showing.
          clearDismissTimer();
          setState((s) => (s === "idle" ? "peek" : s));
        },
        () => {
          fingerDownAtRef.current = null;
          setChipState("idle");
        },
      )}
      {...(state !== "idle"
        ? ({
            /*
             * B closes the popup without leaving the reply — and only `onCancelButton` can deliver
             * that. Instrumented on the Deck: `onButtonDown` receives the B press (button
             * 2) and returning true does NOT stop Steam from also backing the ring out of the
             * pane, while `onCancelButton` + preventDefault genuinely consumes it. The handler is
             * attached only while the popup is open, and that too is measured, not styling: its
             * mere presence suppresses Steam's back-out even when the handler does nothing, so an
             * always-on handler would leave B dead on an idle chip. Wired conditionally, the flow
             * is: first B closes the popup (ring stays on the term), second B — handler gone —
             * backs out of the pane as Steam intends. `onCancel` never fired on device; this is
             * the one that does.
             */
            onCancelButton: (e: unknown) => {
              setChipState("idle");
              (e as { preventDefault?: () => void })?.preventDefault?.();
            },
          } as Record<string, unknown>)
        : {})}
      onButtonDown={(evt: unknown) => {
        if (isOkDeckButtonEvent(evt)) {
          activate();
          return true;
        }
        /*
         * Dismiss via B or any D-pad direction. B is fully consumed — the
         * ring stays on the term, idle. A direction only closes the popup and then falls through
         * (`return false`) so the press still does its normal job of moving focus on, the same
         * "let non-A propagate" shape the spoiler fence uses for the same reason.
         */
        if (isCancelDeckButtonEvent(evt)) {
          setChipState("idle");
          return true;
        }
        if (isAnyDirectionEvent(evt)) {
          setChipState("idle");
          return false;
        }
        return false;
      }}
      style={{ position: "relative", display: "inline-block" }}
    >
      <span
        className="bonsai-drg-glossary-term-text"
        onPointerDown={() => {
          tapStateRef.current = state;
          fingerDownAtRef.current = Date.now();
        }}
        onClick={onTermTap}
        style={{
          textDecoration: "underline dotted rgba(156, 231, 255, 0.75)",
          textUnderlineOffset: 2,
          /*
           * Chrome's default skip-ink breaks the underline around descenders, and in "kiting" the
           * g's descender eats the whole last letter — on device the underline visibly stopped at
           * the n. Underline every letter instead.
           */
          textDecorationSkipInk: "none",
          cursor: "pointer",
        }}
      >
        {matchedText}
      </span>
      {state !== "idle" && (
        /*
         * Portal to the document body, positioned fixed — both halves load-bearing, measured on
         * the Deck. Rendered inside the chip, the popup inherited the chip's ~33px width
         * (an absolutely-positioned box resolves width against its containing block) and every
         * ancestor from the response stack up clips overflow, so all that survived on screen was
         * a one-word-per-line sliver over the reply text. `position: fixed` alone cannot escape
         * either: the bubble's backdrop-filter makes it a containing block for fixed descendants.
         * Only leaving the subtree entirely does — hence the portal. Placed beside the chip
         * (above, else below, never on it), clamped to the plugin column; see reposition.
         */
        createPortal(
          <span
            className="bonsai-drg-glossary-tooltip"
            role="tooltip"
            ref={tooltipElRef}
            style={{
              position: "fixed",
              left: box?.left ?? 0,
              top: box?.top ?? 0,
              width: box?.width ?? 240,
              // Set only when neither side fits the whole text: it scrolls instead of reaching the word.
              ...(box?.maxHeight !== undefined ? { maxHeight: box.maxHeight, overflowY: "auto" as const } : {}),
              zIndex: 9000,
              boxSizing: "border-box",
              padding: "8px 10px",
              borderRadius: 8,
              border: "1px solid rgba(150, 187, 223, 0.45)",
              background: "rgba(24, 40, 58, 0.95)",
              boxShadow: "0 4px 14px rgba(0, 0, 0, 0.45)",
              fontSize: textPx(11),
              lineHeight: 1.4,
              color: "rgba(220, 232, 245, 0.92)",
              whiteSpace: "normal",
            }}
          >
          {state === "peek" ? (
            term.peek
          ) : (
            <>
              <div>{term.full}</div>
              {/*
               * Not a D-pad stop: a Focusable here (the box is a portal to the page body) took Steam's ring
               * but no A or B ever reached it on the Deck and the ring was stuck until a reload
               * (workshop:test-evidence/plan96-P96-F6-EXPLAIN.json). A on the word asks instead, and the hint line says so.
               */}
              {/*
               * The button and its line stay at the box's lower edge: in a box too short for its words the
               * button was scrolled out of sight (the Deck: "Charms"). The negative margin and the padding
               * cancel, so the box's own height, which places it, is the same as without them. A press here must
               * not take the focus off the word, or the box shuts before the click arrives.
               */}
              <span
                className="bonsai-drg-glossary-foot"
                onMouseDown={(e) => e.preventDefault()}
                style={{
                  display: "block",
                  position: "sticky",
                  bottom: -8,
                  marginBottom: -8,
                  paddingBottom: 8,
                  paddingTop: 8,
                  background: "rgb(24, 40, 58)",
                }}
              >
              <span className="bonsai-drg-glossary-explain-stop" style={{ display: "inline-block" }}
              >
                <button
                  type="button"
                  className="bonsai-drg-glossary-explain-further"
                  onClick={(e) => {
                    e.stopPropagation();
                    explainFurther();
                  }}
                  style={{
                    background: "none",
                    border: "1px solid rgba(150, 187, 223, 0.45)",
                    borderRadius: 4,
                    padding: "4px 8px",
                    color: "rgba(156, 231, 255, 0.95)",
                    fontWeight: 600,
                    fontSize: textPx(11),
                    cursor: "pointer",
                    font: "inherit",
                  }}
                >
                  Explain further
                </button>
              </span>
              <div className="bonsai-drg-glossary-hint" style={{ marginTop: 6, fontSize: textPx(9.5), color: "rgba(180, 200, 220, 0.75)" }}>
                A again: ask the AI to explain further. B: close.
              </div>
              </span>
            </>
          )}
          </span>,
          getUiDocument().body,
        )
      )}
    </Focusable>
  );
}
