/**
 * Title: Main tab Ask bar focus helpers
 *
 * Purpose: A set of "jump the ring to this control" functions for the parts
 * around the Ask bar: the question box, the paperclip, the character picture,
 * the row of suggestion chips, the Ask button, the mic, and the Ask-mode
 * button. Each one moves the D-pad's highlight to the named control and
 * reports back whether it actually landed there.
 *
 *     preset chip row
 *            ▲
 *            │ Up
 *            │
 *     avatar ─Right─► question box ─Right─► Ask-mode button
 *       │                  │
 *       │ Down             │ Down
 *       ▼                  ▼
 *     paperclip        the small Ask button at the right end of the box's own
 *       ▲              strip, or Stop in the mic's place while an
 *       │ Left         answer is being written
 *       │
 *     question box
 *
 * (The mic button's jump function also serves the strip's own Left and Right,
 * which MainTabUnifiedAskBar.tsx wires; the whole strip is written down in
 * docs/focus-graph.md.)
 *
 * Used for: MainTab's D-pad wiring, and cross-row navigation elsewhere in the
 * chat screen.
 *
 * Solves: Gives every caller one shared, tested way to find these controls,
 * instead of each one writing its own search through the page for them.
 *
 * Does not: Wire up the D-pad's own move handlers on each control — callers
 * take these functions and connect them to their own onMoveUp/onMoveDown/etc.
 */
import React, { useCallback, useMemo, useRef } from "react";

import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { takeDetailsSlotLineFocus } from "../../answer/details/detailsSlotStore";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { takeInjectChipFocus } from "../../preset-carousel/injectChipNav";
import { takeFreshShotChipFocus } from "../../preset-carousel/freshShotChipNav";
import { elementHasGamepadFocus } from "../../../shared/dpad/uiDocument";
import { panelLacksFocus, plainDockHop, transferHop } from "../../../shared/dpad/lostFocusHop";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";

export type MainTabAskBarFocusRefs = {
  unifiedInputFieldLayerRef: React.Ref<HTMLDivElement>;
  attachActionHostRef: React.Ref<HTMLDivElement>;
  /** The small Ask button itself; see focusAskPrimary. */
  askBarHostRef: React.Ref<HTMLElement>;
  presetCarouselHostRef: React.RefObject<HTMLDivElement | null>;
};

/*
 * In: the refs pointing at the Ask bar's controls, and whether the AI
 * character picture is even showing right now.
 * Out: one jump function per control, plus two ready-made bundles of them
 * (unifiedInputDeckNavHandlers, avatarDeckNavHandlers) that a caller can hand
 * straight to a control's own onMoveUp/onMoveDown/onMoveLeft/onMoveRight.
 * What can go wrong: a jump can simply fail to find its target — the control
 * is not mounted yet, or not showing — in which case the function returns
 * false and whoever asked for the jump falls back to its own next move.
 *
 * 1. focusUnifiedTextField() — into the question box. Tries Steam's own
 *    focus transfer first, then falls back to a plain DOM search for the
 *    frames before that transfer is ready, or for mouse and touch. See the
 *    comment on focusUnifiedTextField for why the DOM path is a fallback and
 *    not the first choice.
 * 2. focusAttachPaperclip() — the paperclip button in the corner of the
 *    input.
 * 3. focusAiCharacterAvatar() — the character picture, when it is showing, by Steam's transfer onto its node.
 * 4. focusFirstPresetChip() — up into the suggestion row above the Ask bar:
 *    the still-open help chip if there is one, else the screenshot offer
 *    while it holds the row, otherwise the first suggestion
 *    chip, with the same take-Steam's-transfer-first approach as step 1. With
 *    no suggestions in the row, on to the chat, the way Up from a chip goes.
 * 5. focusAskPrimary() — the small Ask button itself, by Steam's transfer onto its
 *    own nav node ("ask-primary", AskStripSendButtons.tsx), else through its own
 *    element (askBarHostRef holds the button); never while it rests.
 *
 * The strip's plain focus() calls here go through lostFocusHop.ts's plainDockHop: while the
 * panel's page has lost the browser's focus a plain focus() does not move Steam's
 * ring (workshop:test-evidence/plan97-P97-B-FREEZE-2.json), so
 * the hop reports false and the press is declined, and Steam moves the ring
 * itself instead of the press dying.
 * Those that do not (steps 1 and 4) ask for no scroll too: their targets sit in the bottom dock, so the
 * browser would only slide the answer behind it.
 * 6. focusMicOrStop() — the mic / stop button in the input's other corner, by Steam's transfer onto the node the two
 *    share ("ask-mic") first.
 * 7. focusAskModeButton() — the button that opens the Ask-mode picker.
 *    focusGameNameOr() — the running game's name while it is a button.
 * 8. Bundle the question box's four directions and the avatar's two
 *    directions into the two handler objects this hook returns, so a caller
 *    can wire a whole control's D-pad moves in one step.
 */
export function useMainTabAskBarFocus(
  refs: MainTabAskBarFocusRefs,
  showAiCharacterChrome: boolean,
  /**
   * True while a question is in flight. The Ask button greys out for that whole window (the
   * maintainer wants it visible, not gone), but a greyed control still doing nothing when the
   * D-pad lands on it is its own bug (measured,
   * workshop:test-evidence/round35-CHECK-stop-press.json: Down from the question box landed the ring
   * on it, then a second Down lost the ring entirely). `focusAskPrimary` and the box's own Down
   * edge both read this so the greyed button never takes the ring from a D-pad move.
   */
  isAskInFlight: boolean = false,
) {
  /**
   * Into the Ask text field from another container (a preset chip, the help chip, the avatar).
   *
   * Steam's own transfer first: the field registers its nav node as "unified-input". A plain
   * `focus()` across containers only moves `activeElement`; measured on the device, Down
   * from a preset chip on a freshly opened panel put the caret in the field while Steam bounced the
   * ring to the next chip in the row (workshop:test-evidence/PRESET-ONE-LINE-03-carousel-fresh-mount.json, step 12).
   * The DOM fallback stays for the frames before Steam populates the ref and for mouse/touch, and
   * reports whether the ring actually followed, so a caller can let Steam take over when it did not.
   */
  const focusUnifiedTextField = useCallback((): boolean => {
    if (takeNavFocus("unified-input")) return true;
    const layer =
      refs.unifiedInputFieldLayerRef &&
      typeof refs.unifiedInputFieldLayerRef === "object" &&
      "current" in refs.unifiedInputFieldLayerRef
        ? (refs.unifiedInputFieldLayerRef as React.RefObject<HTMLDivElement | null>).current
        : null;
    const field = layer?.querySelector<HTMLTextAreaElement | HTMLInputElement>("textarea, input");
    if (!field) return false;
    field.focus({ preventScroll: true });
    return elementHasGamepadFocus(field);
  }, [refs.unifiedInputFieldLayerRef]);

  const focusAttachPaperclip = useCallback((): boolean => {
    const host =
      refs.attachActionHostRef &&
      typeof refs.attachActionHostRef === "object" &&
      "current" in refs.attachActionHostRef
        ? (refs.attachActionHostRef as React.RefObject<HTMLDivElement | null>).current
        : null;
    const btn = host?.querySelector<HTMLElement>("button.bonsai-unified-input-corner-left");
    if (!btn) return false;
    /* Steam's transfer onto its own node first (StripNavStop): the box's Left crosses containers. */
    if (transferHop("ask-paperclip", "to-paperclip", () => btn)) return true;
    return plainDockHop(btn, "to-paperclip");
  }, [refs.attachActionHostRef]);

  const focusAiCharacterAvatar = useCallback((): boolean => {
    if (!showAiCharacterChrome) return false;
    const layer =
      refs.unifiedInputFieldLayerRef &&
      typeof refs.unifiedInputFieldLayerRef === "object" &&
      "current" in refs.unifiedInputFieldLayerRef
        ? (refs.unifiedInputFieldLayerRef as React.RefObject<HTMLDivElement | null>).current
        : null;
    const avatar = layer?.querySelector<HTMLElement>(".bonsai-ai-character-avatar");
    if (!avatar) return false;
    /* Steam's transfer onto its own node first: the box and the strip under it are containers of their own. */
    return transferHop("ask-character", "to-character", () => avatar) || plainDockHop(avatar, "to-character");
  }, [showAiCharacterChrome, refs.unifiedInputFieldLayerRef]);

  /**
   * Up from the Ask bar into the preset row.
   *
   * The carousel is its own `Focusable`, i.e. a separate navigation container, so a plain `focus()`
   * on a chip only moves `activeElement` — Steam's ring stays where it was. Found on the device: the ring went to the tab strip while a chip carried the highlight, and A activated
   * the tab. `takeNavFocus` is Steam's own transfer and is the supported way across that boundary
   * (navFocusRegistry).
   *
   * The DOM ladder stays as the fallback for the frames before Decky has populated the nav ref, and
   * for mouse and touch where there is no ring to move at all. It reports whether the ring
   * actually followed rather than whether the element existed, as `modalReturnFocusRegistry` does,
   * for the same reason.
   */
  const focusFirstPresetChip = useCallback((): boolean => {
    /*
     * The button under a refusal, while it shows: "Ask anyway" under the low-memory warning, "Open the AI tab"
     * under "The AI is not set up". It is the one thing a person reading that answer can do, so it comes before the
     * chips (Down from it still reaches them). On the Deck "Ask anyway" took two Up presses through a chip
     * (workshop:test-evidence/plan104-P104-MEMORY-01.json). Steam's transfer, registered by ChatTranscriptHintRows.tsx.
     */
    if (takeNavFocus("answer-row-button")) return true;
    /* The AI's own suggestion chip, when it shows, sits nearest the box: it is the first stop up. */
    if (takeInjectChipFocus()) return true;
    const host = refs.presetCarouselHostRef.current;
    const help = host?.querySelector<HTMLElement>("button.bonsai-preset-help-chip");
    if (help) {
      /* The help chip is in its own container (MainTabPresetRow.tsx): Steam's transfer first, as for the chips. */
      if (takeNavFocus("preset-carousel")) return true;
      help.focus({ preventScroll: true });
      return elementHasGamepadFocus(help);
    }
    /* The screenshot just taken, while it holds the chips' place (FreshScreenshotChip.tsx). */
    if (takeFreshShotChipFocus()) return true;
    /* The Show details line, while it holds the chip's place (DetailsSlot.tsx); else the chips. */
    if (takeDetailsSlotLineFocus()) return true;
    if (takeNavFocus("preset-carousel")) return true;
    const btn = host?.querySelector<HTMLElement>(
      '.bonsai-preset-carousel-slot[data-bonsai-preset-visible="true"] button.bonsai-preset-glass',
    );
    /* The suggestions are off: nothing in the row to stop on, so the press goes where Up from a chip goes. */
    if (!btn) return chipRowExitUp();
    btn.focus({ preventScroll: true });
    return elementHasGamepadFocus(btn);
  }, [refs.presetCarouselHostRef]);

  /*
   * The small Ask button in the box's own strip. Steam's transfer onto its own nav node first: a plain
   * focus() would move the page's focus while the ring stayed on the box whenever the panel's page had
   * lost the browser's focus, which is a Down that dies on the Deck. The plain
   * focus() on askBarHostRef (filled by the button itself) stays for the frames before Steam fills the node.
   */
  const focusAskPrimary = useCallback((): boolean => {
    // Resting while a question is in flight -- see the isAskInFlight doc comment above.
    if (isAskInFlight) return false;
    const btn =
      refs.askBarHostRef &&
      typeof refs.askBarHostRef === "object" &&
      "current" in refs.askBarHostRef
        ? (refs.askBarHostRef as React.RefObject<HTMLElement | null>).current
        : null;
    if (!btn) return false;
    if (transferHop("ask-primary", "to-ask", () => btn)) return true;
    return plainDockHop(btn, "to-ask");
  }, [refs.askBarHostRef, isAskInFlight]);

  const focusMicOrStop = useCallback((): boolean => {
    const host =
      refs.attachActionHostRef &&
      typeof refs.attachActionHostRef === "object" &&
      "current" in refs.attachActionHostRef
        ? (refs.attachActionHostRef as React.RefObject<HTMLDivElement | null>).current
        : null;
    const btn = host?.querySelector<HTMLElement>("button.bonsai-unified-input-corner-right");
    if (!btn) return false;
    /* Steam's transfer onto their shared node first (StripNavStop): with the page's focus gone a plain hop declined, and
       Steam's own step then took Down from the box to the resting Ask, past Stop. */
    if (transferHop("ask-mic", "to-mic-or-stop", () => btn)) return true;
    return plainDockHop(btn, "to-mic-or-stop");
  }, [refs.attachActionHostRef]);

  const focusAskModeButton = useCallback((): boolean => {
    const host =
      refs.attachActionHostRef &&
      typeof refs.attachActionHostRef === "object" &&
      "current" in refs.attachActionHostRef
        ? (refs.attachActionHostRef as React.RefObject<HTMLDivElement | null>).current
        : null;
    const btn = host?.querySelector<HTMLElement>("button.bonsai-ask-mode-trigger");
    if (!btn) return false;
    if (transferHop("ask-mode", "to-mode", () => btn)) return true;
    return plainDockHop(btn, "to-mode");
  }, [refs.attachActionHostRef]);

  /* The game's name, between the paperclip and the mode button, while it is a button; `next` when it is plain
     words. A hop that declined stays declined and never runs `next`, which would jump over the name. */
  const gameNameRef = useRef<HTMLElement | null>(null);
  const focusGameNameOr = useCallback((next: () => boolean): boolean => {
    const btn = gameNameRef.current;
    if (!btn) return next();
    return transferHop("ask-game", "to-game", () => btn) || plainDockHop(btn, "to-game");
  }, []);

  const unifiedInputDeckNavHandlers = useMemo(
    () =>
      ({
        onMoveUp: () => focusFirstPresetChip(),
        /* The paperclip rests while an answer is written but still takes the ring on the Deck: hold still,
           and the third Left in a row goes to Steam's menu (leftEdge.ts). */
        onMoveLeft: (evt: unknown) => (isAskInFlight ? leftAtEdge("question-box", evt) : focusAttachPaperclip()),
        onMoveDown: () => {
          /*
           * The box's Down: the small Ask button sits in the strip right under the box, so landing
           * on it skips nothing (docs/focus-graph.md). Down then A sends what was typed.
           *
           * The Ask button is greyed out while a question is in flight, so Down must not land the
           * ring on it. Swallowing the press instead would mean Down did nothing at
           * all for the whole time an answer takes to arrive.
           *
           * Measured on the device
           * (workshop:test-evidence/plan62-ASKBAR-FOCUS-TRAP-reproduced-after-send.json): press Ask, the ring lands
           * on the emptied question box, and two Downs moved nothing. The moment the answer
           * landed, Down worked again
           * (workshop:test-evidence/plan62-ASKBAR-FOCUS-TRAP-after-answer-finished.json). On a twenty-second answer
           * a dead Down reads exactly like being stuck, and it is very likely part of why the
           * "Down stops half way and the Ask button is out of reach" reports kept coming back --
           * during that window there is no Ask button to reach, only a Stop.
           *
           * Something does sit under the box then: the Stop button, which takes the microphone's
           * place while asking, and which is the one control a person actually wants -- the same
           * reasoning that keeps Retry live on a stopped answer. So hand the ring to Stop, and
           * only hold it still if even that is missing.
           */
          /* Hold still only while the page has its focus: without it a declined hop must reach Steam. */
          if (isAskInFlight) return focusMicOrStop() || !panelLacksFocus();
          return focusAskPrimary();
        },
        onMoveRight: () => focusAskModeButton(),
      }) as Record<string, unknown>,
    [
      focusAskPrimary,
      focusAttachPaperclip,
      focusFirstPresetChip,
      focusAskModeButton,
      focusMicOrStop,
      isAskInFlight,
    ],
  );

  const avatarDeckNavHandlers = useMemo(
    () =>
      ({
        onMoveRight: () => focusUnifiedTextField(),
        /* Same as the box's Left: the resting paperclip is not a stop while an answer is written. */
        onMoveDown: () => (isAskInFlight ? true : focusAttachPaperclip()),
      }) as Record<string, unknown>,
    [focusAttachPaperclip, focusUnifiedTextField, isAskInFlight],
  );

  return {
    focusUnifiedTextField,
    focusAttachPaperclip,
    focusAiCharacterAvatar,
    focusFirstPresetChip,
    focusAskPrimary,
    focusMicOrStop,
    focusAskModeButton,
    focusGameNameOr,
    gameNameRef,
    unifiedInputDeckNavHandlers,
    avatarDeckNavHandlers,
  };
}
