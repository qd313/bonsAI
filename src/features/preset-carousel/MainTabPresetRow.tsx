/**
 * Title: Main tab preset row
 *
 * Purpose: The row of suggestion chips sitting right above the Ask bar. Tap
 * one and its text drops straight into the question box. Until a person
 * dismisses it, this row shows a single "How to use bonsAI" help chip instead
 * of suggestions; after that it hands over to the animated preset chips, and
 * it can also show one extra chip: a hint offering to fold the running game
 * into the question, or a suggestion the AI itself put forward. For two
 * minutes after a screenshot, one chip offering to attach it takes
 * the suggestion chips' place (FreshScreenshotChip.tsx).
 * With no suggestions (`suggestionCount` 0) the help chip and the screenshot
 * offer still show; an empty chat then has no row at all, and from the first
 * question on the row is a blank strip that only the answer's Show details
 * line fills, so the dock never changes height while a person scrolls.
 * Another feature can hand in a `pair` of buttons, which takes the
 * suggestions' place whatever their count (SuggestionPairChips.tsx).
 *
 * Used for: MainTab, in the row directly above the Ask bar.
 *
 * Solves: Keeps how the chips arrive (decode, or plain swaps when the system asks
 * for less motion) and which Ask mode is preferred wired up in one place instead of crowding the main screen file,
 * and gives the help chip, or the screenshot offer, the whole row to itself rather
 * than stacking it above the chips — the row stays the same height either way.
 *
 * Does not: Own the chips' own animation timing — see MainTabPresetAnimatedChips().
 * The suggestion text itself comes from the presets data file, not from here.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Focusable, PanelSectionRow } from "@decky/ui";
import type { PresetPrompt } from "./presets";
import type { AskModeId } from "../ask/bar/askMode";
import { MainTabPresetAnimatedChips } from "./MainTabPresetAnimatedChips";
import { prefersReducedMotion } from "./presetChipShared";
import { useChipsHeldUnderRing } from "./useChipsHeldUnderRing";
import { DetailsSlot } from "../answer/details/DetailsSlot";
import { PRESET_CHIP_HEIGHT_PX, PRESET_VISIBLE_SLOTS, type SuggestionCount } from "./presetRowLayout";
import { chipRowExitUp } from "./presetRowFocusNav";
import { SuggestionPairChips, type SuggestionPair } from "./SuggestionPairChips";
import { registerNavFocus, takeNavFocus, unregisterNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { leftAtEdge } from "../../shared/dpad/leftEdge";
import { takeChipSlotFocus, takeDetailsSlotLineFocus } from "../answer/details/detailsSlotStore";
import { registerInjectChipNav, takeInjectChipFocus, unregisterInjectChipNav } from "./injectChipNav";
import { joinPresetWithRunningGame } from "./joinPresetWithRunningGame";
import {
  registerModalReturnFocusOwner,
  rememberModalReturnFocus,
} from "../../shared/dpad/modalReturnFocusRegistry";
import { textPx } from "../../styles/textPx";
import type { AskAttachment } from "../../types/bonsaiUi";
import { useFreshScreenshotOffer } from "../media/useFreshScreenshotOffer";
import { elementHasGamepadFocus } from "../../shared/dpad/uiDocument";
import { FreshScreenshotChip, useFreshShotHeldForRing } from "./FreshScreenshotChip";

/** What the screenshot offer needs from the Main tab. */
type ScreenshotOfferInputs = {
  /** The Media library permission after the Kids lock (index.tsx's gated capabilities); false: no look, no offer. */
  allowed: boolean;
  hasAttachment: boolean;
  setSelectedAttachment: (attachment: AskAttachment | null) => void;
};
const NO_SCREENSHOT_OFFER: ScreenshotOfferInputs = { allowed: false, hasAttachment: false, setSelectedAttachment: () => {} };

/**
 * The help chip's own focus container. The chip sits alone in the row, so it needs the same two things the
 * suggestion chips' container gives them: a nav node registered as "preset-carousel", so the ring is carried
 * to it by Steam's transfer (a plain focus() moves the DOM's focus only, so the D-pad went past the
 * chip to the tab bar), and the row's moves: Up to the stop above the chat,
 * Down to the question box, Left and Right held so the ring does not leave the plugin.
 */
function HelpChipRoot(props: { focusUnifiedTextField: () => boolean; children: React.ReactNode }) {
  const navRef = useRef<NavRefHolder["current"]>(null);
  useEffect(() => {
    registerNavFocus("preset-carousel", navRef);
    return () => unregisterNavFocus("preset-carousel", navRef);
  }, []);
  return (
    <Focusable
      {...({
        navRef,
        onMoveUp: () => chipRowExitUp(),
        onMoveDown: () => props.focusUnifiedTextField() === true,
        /* A dead end: the first and second Left in a row hold, the third goes to Steam's menu (leftEdge.ts). */
        onMoveLeft: (evt: unknown) => leftAtEdge("help-chip", evt),
        onMoveRight: () => true,
      } as Record<string, unknown>)}
    >
      {props.children}
    </Focusable>
  );
}

/**
 * The AI's own suggestion chip's container, the help chip's twin (see `HelpChipRoot`). It sits below the
 * suggestion chips, nearest the question box, so Up from the box lands here first and Down from the
 * chips lands here before the box. Up goes on to the chips (or the Show details line holding their
 * place), Down to the question box, Left and Right are held. Without its own container Steam's ring
 * went past the chip both ways and it could only be tapped.
 */
function InjectChipRoot(props: { focusUnifiedTextField: () => boolean; children: React.ReactNode }) {
  const navRef = useRef<NavRefHolder["current"]>(null);
  useEffect(() => {
    registerInjectChipNav(navRef);
    return () => unregisterInjectChipNav(navRef);
  }, []);
  return (
    <Focusable
      {...({
        navRef,
        onMoveUp: () => takeDetailsSlotLineFocus() || takeNavFocus("preset-carousel") || chipRowExitUp(),
        onMoveDown: () => props.focusUnifiedTextField() === true,
        /* The same dead end as the help chip's (leftEdge.ts). */
        onMoveLeft: (evt: unknown) => leftAtEdge("ai-chip", evt),
        onMoveRight: () => true,
      } as Record<string, unknown>)}
    >
      {props.children}
    </Focusable>
  );
}

export type MainTabPresetRowProps = {
  suggestedPrompts: PresetPrompt[];
  showPluginHelpChip: boolean;
  onOpenPluginHelp: () => void;
  setUnifiedInput: React.Dispatch<React.SetStateAction<string>>;
  onPresetPreferAskMode?: (mode: AskModeId) => void;
  presetCarouselInject?: { text: string } | null;
  isAsking: boolean;
  focusUnifiedTextField: () => boolean;
  presetCarouselHostRef: React.RefObject<HTMLDivElement | null>;
  useLocalKnowledgeBase?: boolean;
  /** How many suggestions the row shows; 0 also drops the AI's own extra suggestion. Two by default. */
  suggestionCount?: SuggestionCount;
  /** Two buttons in place of the suggestions, whatever their count; both always show. */
  pair?: SuggestionPair | null;
  /** The open chat has no question yet: with nothing to show, the row is then not there at all. */
  chatEmpty?: boolean;
  /** The screenshot just taken. Left out: nothing is looked for and nothing is offered. */
  screenshotOffer?: ScreenshotOfferInputs;
};

/*
 * In: the current list of suggested prompts, whether the help chip should
 * still be showing, whether the chips decode or swap plainly, whether an
 * Ask is in flight, and the callbacks that fill in the question box and move
 * focus into it.
 * Out: the row itself — either the help chip, or the animated chips — plus,
 * when the game surfaced one, an extra chip for a running-game hint or an AI
 * suggestion.
 * What can go wrong: see the long comment on askRestartToken below for a bug
 * this file already worked around once, where a repeated set of suggestions
 * left several chips unreachable.
 *
 * 1. Remember whether an agent-suggestion chip was recently on screen, so a
 *    placeholder can hold its spot while a new answer is still arriving and
 *    the layout does not jump around underneath it.
 * 2. Track a restart token that bumps every time asking finishes, so the
 *    chips' rotation timer restarts even when the new suggestions happen to
 *    read exactly the same as the old ones.
 * 3. Draw the row's host element. Inside it: the help chip while it has not
 *    been dismissed; else, while a screenshot just taken is on offer, the one
 *    chip offering it (it waits while the ring is on the row, except once
 *    after bonsAI's own capture, see FreshScreenshotChip.tsx); otherwise MainTabPresetAnimatedChips() with the current
 *    suggestions and how they arrive, inside DetailsSlot(), which swaps in
 *    the answer's Show details line while that line is out of sight.
 *    With no suggestions DetailsSlot() is drawn empty: its line keeps the height.
 *    A pair takes the suggestions' place inside it, once the ring is not on the row.
 * 4. After that: an extra chip if the game handed one in, a same-sized blank
 *    placeholder while one is expected but not here yet, or nothing. Neither
 *    comes when the suggestions are off.
 * 5. With nothing at all to show, only the host is kept, undrawn: the ring and
 *    offer hooks above listen on its page.
 */
export function MainTabPresetRow({
  suggestedPrompts,
  showPluginHelpChip,
  onOpenPluginHelp,
  setUnifiedInput,
  onPresetPreferAskMode,
  presetCarouselInject = null,
  isAsking,
  focusUnifiedTextField,
  presetCarouselHostRef,
  useLocalKnowledgeBase = false,
  suggestionCount = PRESET_VISIBLE_SLOTS,
  pair = null,
  chatEmpty = false,
  screenshotOffer = NO_SCREENSHOT_OFFER,
}: MainTabPresetRowProps) {
  const hadInjectChipRef = useRef(false);
  /* The AI's own suggestion is a suggestion too: none when they are off. */
  const injectText = suggestionCount === 0 ? "" : (presetCarouselInject?.text?.trim() ?? "");
  const injectChipShown = injectText !== "";
  useEffect(() => {
    if (injectChipShown) hadInjectChipRef.current = true;
    else if (!isAsking) hadInjectChipRef.current = false;
  }, [isAsking, injectChipShown]);
  /*
   * Down out of the row above the inject chip: onto the chip when it shows, else the question box. The
   * help chip, the suggestion chips and the Show details line all use it, so the chip is a stop on the
   * way down as it is on the way up.
   */
  const leaveRowDown = useCallback((): boolean => {
    if (injectChipShown && takeInjectChipFocus()) return true;
    return focusUnifiedTextField();
  }, [injectChipShown, focusUnifiedTextField]);
  const showInjectPlaceholder =
    suggestionCount > 0 && isAsking && hadInjectChipRef.current && !injectChipShown;

  /*
   * Every chip mode's walk restarts from the new chips because a completed Ask reseeds
   * `suggestedPrompts` with new text -- `seedsKeyFrom` changes, so the mode's own effect restarts.
   * A pinned QA batch breaks that: it always resolves to its first three entries verbatim
   * (presets.ts's `applyTempFrozenCarousel`), so the text never changes and the effect never
   * restarts. This token is
   * independent of the seed text, so it restarts the walk even when the reseed produced exactly
   * the same three chips. Bumped on the Ask *completing* (isAsking true -> false), which is when
   * useBonsaiAskOrchestration actually reseeds -- not on Ask start.
   */
  const wasAskingRef = useRef(isAsking);
  const [askRestartToken, setAskRestartToken] = useState(0);
  useEffect(() => {
    if (wasAskingRef.current && !isAsking) {
      setAskRestartToken((t) => t + 1);
    }
    wasAskingRef.current = isAsking;
  }, [isAsking]);
  /* New chips wait while the ring is on the row: a finished answer must not change the chip a
     person is standing on (useChipsHeldUnderRing.ts). */
  const newestChips = useMemo(() => ({ seeds: suggestedPrompts, token: askRestartToken }), [suggestedPrompts, askRestartToken]);
  const chips = useChipsHeldUnderRing(presetCarouselHostRef, newestChips);
  /* A pair that arrives while the ring is on a suggestion waits the same way. */
  const pairMayShow = useChipsHeldUnderRing(presetCarouselHostRef, pair !== null);
  const shownPair = pairMayShow ? pair : null;
  /* The screenshot just taken: looked for when the panel opens, only with the permission on.
     It does not run out while the ring rests on it (FreshScreenshotChip.tsx, point 2). */
  const offerChipRef = useRef<HTMLDivElement | null>(null);
  const ringOnOffer = useCallback(() => elementHasGamepadFocus(offerChipRef.current), []);
  const { offer, attachOffer } = useFreshScreenshotOffer({ ...screenshotOffer, isAsking, ringOnOffer });
  const { offer: shownOffer, overChips } = useFreshShotHeldForRing(
    presetCarouselHostRef,
    offerChipRef,
    offer,
    focusUnifiedTextField,
    showPluginHelpChip,
  );

  /* The slot is there for the suggestions or a pair, and from the first question on for the Show details line. */
  const slotShown = suggestionCount > 0 || shownPair !== null || !chatEmpty;
  if (!showPluginHelpChip && !shownOffer && !slotShown) {
    return <div ref={presetCarouselHostRef} style={{ display: "none" }} />;
  }

  const row = (
    <div
      ref={presetCarouselHostRef}
      className="bonsai-full-bleed-row bonsai-preset-row-host"
      style={{ display: "grid", position: overChips ? "relative" : undefined, minWidth: 0, width: "100%", boxSizing: "border-box" }}
    >
      {showPluginHelpChip ? (
        /*
         * The help chip owns the row until it is dismissed; the suggestion chips mount only after
         * that. Two things follow: the Ask bar's Up press lands here first (useMainTabAskBarFocus
         * looks for this chip before the carousel), and the chips' rotation timers do not run
         * while the help chip is up.
         */
        <HelpChipRoot focusUnifiedTextField={leaveRowDown}>
          <Button
            className="bonsai-preset-glass bonsai-preset-help-chip"
            ref={(el: HTMLElement | null) => registerModalReturnFocusOwner("plugin-help", el)}
            onClick={() => {
              rememberModalReturnFocus("plugin-help");
              onOpenPluginHelp();
            }}
            style={{
              width: "100%",
              minHeight: PRESET_CHIP_HEIGHT_PX,
              fontSize: textPx(11),
            }}
            aria-label="How to use bonsAI — open quick start"
          >
            How to use bonsAI
          </Button>
        </HelpChipRoot>
      ) : (
        <>
          {/* The chips stay under an offer laid over them until the ring has left them (FreshScreenshotChip.tsx, point 5). */}
          {slotShown && (!shownOffer || overChips) ? (
            /* While an answer's own Show details line is out of sight, it takes the chips' place. */
            <DetailsSlot focusUnifiedTextField={leaveRowDown}>
              {shownPair ? (
                <SuggestionPairChips pair={shownPair} onExitDown={leaveRowDown} handRingOn={() => void takeChipSlotFocus()} />
              ) : suggestionCount > 0 ? (
                <MainTabPresetAnimatedChips
                  seeds={chips.seeds}
                  setUnifiedInput={setUnifiedInput}
                  animationMode={prefersReducedMotion() ? "static" : "decode"}
                  onPreferAskMode={onPresetPreferAskMode}
                  onCarouselExitDown={leaveRowDown}
                  useLocalKnowledgeBase={useLocalKnowledgeBase}
                  askRestartToken={chips.token}
                  holdStill={isAsking}
                  presetSingleChip={suggestionCount === 1}
                />
              ) : null}
            </DetailsSlot>
          ) : null}
          {shownOffer ? (
            /* The offer owns the row as the help chip does: the slot, its chips and its Show details line are not drawn. */
            <FreshScreenshotChip
              offer={shownOffer}
              rootRef={offerChipRef}
              leaveDown={leaveRowDown}
              focusQuestionBox={focusUnifiedTextField}
              onAttach={attachOffer}
              overChips={overChips}
            />
          ) : null}
        </>
      )}
      {injectChipShown ? (
        <InjectChipRoot focusUnifiedTextField={focusUnifiedTextField}>
          <Button
            className="bonsai-preset-glass bonsai-pyro-inject-chip"
            focusable
            onClick={() => {
              setUnifiedInput(joinPresetWithRunningGame(injectText));
            }}
            style={{
              width: "100%",
              minHeight: PRESET_CHIP_HEIGHT_PX,
              fontSize: textPx(11),
              color: "#c4d3e2",
            }}
            aria-label="Agent suggestion"
          >
            {injectText}
          </Button>
        </InjectChipRoot>
      ) : showInjectPlaceholder ? (
        <div
          aria-hidden
          className="bonsai-preset-inject-placeholder"
          style={{ minHeight: PRESET_CHIP_HEIGHT_PX, visibility: "hidden" }}
        />
      ) : null}
    </div>
  );
  return <PanelSectionRow>{row}</PanelSectionRow>;
}
