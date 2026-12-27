/**
 * Title: The summary card's offer of a fresher chat title
 *
 * Purpose: When the summary the AI wrote also suggested a better title for the chat, one quiet row
 * under the card's lines asks "Rename this chat to "..."?" with two choices, Rename and Keep.
 * Nothing pops up and nothing is renamed without a yes.
 *
 * Used for: SessionSumUpSection.tsx, directly under the summary card.
 *
 * Solves: A long chat is still called by its first question. The summary already reads the chat, so
 * it is the natural place to ask, and the offer stays on the card until it is answered.
 *
 * Does not: Rename anything or call the back end: `onRename` and `onKeep` do (useChatSlots.ts, through
 * the ordinary rename call). Does not decide whether an offer exists -- the caller only mounts this
 * when the summary holds a suggestion, and the back end never stores one for a title typed by hand.
 *
 * Focus graph (docs/focus-graph.md; Steam calls the move handlers):
 *
 *   What the AI remembers card          <- Down from the card lands on Rename
 *      | Down            ^ Up
 *   [ Rename ]  --Right-->  [ Keep ]    <- Left from Rename and Right from Keep are claimed, so a
 *      | Down            | Down            press at the edge never hands the ring out of the plugin
 *   whatever follows the section (`onMoveDownPastSection`)
 *
 * Up from either button returns to the card. The card, the buttons and the Sum up button are
 * siblings in one container, so the hops between them are plain `focus()` calls, and Steam's own
 * transfer while the panel's page lacks the browser's focus (focusStopHonestly).
 */
import React from "react";
import { Focusable } from "@decky/ui";

import { isLeftDeckButtonEvent, isRightDeckButtonEvent } from "../../../shared/dpad/focusNavigation";
import { elementHasGamepadFocus } from "../../../shared/dpad/uiDocument";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import { focusStopHonestly, registerRowNav } from "../../../shared/dpad/focusPerTurnRow";
import type { NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
import { revealBelowKeepingAsItSettles } from "../../../shared/dpad/chatPanelScroll";
import { TITLE_OFFER_KEEP, TITLE_OFFER_YES } from "./chatSumUpModel";
import { directionHandlers } from "./sumUpDirectionHandlers";
import { textPx } from "../../../styles/textPx";

let renameEl: HTMLElement | null = null;
let keepEl: HTMLElement | null = null;
/** Each button's own Steam nav node; one offer is mounted at a time. */
const renameNav: NavRefHolder = { current: null };
const keepNav: NavRefHolder = { current: null };

/** The offer's first stop (Rename), when an offer is showing. */
export function focusTitleOffer(): boolean {
  return renameEl ? focusStopHonestly(renameEl, "title-offer") : false;
}

function focusKeep(): boolean {
  return keepEl ? focusStopHonestly(keepEl, "title-offer-keep") : false;
}

/**
 * Every direction for one of the two buttons. Up and Down come from the shared handlers; Left and
 * Right are this row's. `onButtonDown` is one function for all four, because two spread objects
 * would each carry their own and the second would silently replace the first.
 */
function buttonHandlers(
  self: () => HTMLElement | null,
  moves: { up: () => boolean; down: () => boolean; left: () => boolean; right: () => boolean },
): Record<string, unknown> {
  const shared = directionHandlers(self, moves.up, moves.down);
  return {
    ...shared,
    onMoveLeft: () => moves.left(),
    onMoveRight: () => moves.right(),
    onButtonDown: (evt: unknown) => {
      const el = self();
      if (el && !elementHasGamepadFocus(el)) return false;
      /* Named presses only: Steam's own comes to the moves above as well, and a Left counted twice never left Rename. */
      if (isLeftDeckButtonEvent(evt)) return moves.left();
      if (isRightDeckButtonEvent(evt)) return moves.right();
      return (shared.onButtonDown as (e: unknown) => boolean)(evt);
    },
  };
}

/** The offer's look: the card's own blue edge continued around one more row, the choices as small outlined buttons. */
function titleOfferCss(): string {
  return `
    .bonsai-scope .bonsai-sumup-card.bonsai-sumup-card--offered {
      border-bottom-left-radius: 0;
      border-bottom-right-radius: 0;
      border-bottom-color: transparent;
    }
    .bonsai-scope .bonsai-sumup-offer {
      box-sizing: border-box;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      padding: 6px 10px 8px;
      border: 1px solid rgba(125, 211, 252, 0.3);
      border-top: 1px solid rgba(255, 255, 255, 0.07);
      border-radius: 0 0 8px 8px;
      background: rgba(14, 22, 32, 0.55);
      font-size: ${textPx(11)};
      line-height: 1.4;
      color: #8fa8c4;
    }
    .bonsai-scope .bonsai-sumup-offer-question {
      flex: 1 1 100%;
    }
    .bonsai-scope .bonsai-sumup-offer-btn {
      flex: 1 1 0;
      box-sizing: border-box;
      text-align: center;
      padding: 5px 0;
      border-radius: 6px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #8fa8c4;
      font-size: ${textPx(11)};
      font-weight: 700;
      cursor: pointer;
      outline: none;
    }
    .bonsai-scope .bonsai-sumup-offer-btn.gpfocus,
    .bonsai-scope .bonsai-sumup-offer-btn:focus-visible {
      outline: 2px solid rgba(255, 255, 255, 0.9) !important;
      outline-offset: 2px !important;
      color: #dce8f4;
    }
  `;
}

/**
 * In: the question line, what Rename and Keep do, and the two ways out of the row: Up back to the
 * card, Down past the section.
 * Out: the quiet row with its two buttons, A on either runs its choice.
 * Can go wrong: nothing here -- the choices are best-effort calls; the card reloads when they land.
 */
export function SessionTitleOffer(props: {
  question: string;
  onRename: () => void;
  onKeep: () => void;
  onMoveUpToCard: () => boolean;
  onMoveDownPastOffer: () => boolean;
}): React.ReactElement {
  const { question, onRename, onKeep, onMoveUpToCard, onMoveDownPastOffer } = props;
  const reveal = (el: () => HTMLElement | null) => () => {
    const target = el();
    if (target) revealBelowKeepingAsItSettles(target, el);
  };
  return (
    <div className="bonsai-sumup-offer">
      <style>{titleOfferCss()}</style>
      <div className="bonsai-sumup-offer-question">{question}</div>
      <Focusable
        className="bonsai-sumup-offer-btn"
        ref={(el: HTMLElement | null) => {
          renameEl = el;
          registerRowNav(el, renameNav);
        }}
        {...({ navRef: renameNav } as Record<string, unknown>)}
        aria-label={`${TITLE_OFFER_YES}: ${question}`}
        onOKButton={onRename}
        onClick={onRename}
        onFocus={reveal(() => renameEl)}
        {...buttonHandlers(() => renameEl, { up: onMoveUpToCard, down: onMoveDownPastOffer, left: () => leftAtEdge("title-offer"), right: focusKeep })}
      >
        {TITLE_OFFER_YES}
      </Focusable>
      <Focusable
        className="bonsai-sumup-offer-btn"
        ref={(el: HTMLElement | null) => {
          keepEl = el;
          registerRowNav(el, keepNav);
        }}
        {...({ navRef: keepNav } as Record<string, unknown>)}
        aria-label={`${TITLE_OFFER_KEEP}: leave the title as it is`}
        onOKButton={onKeep}
        onClick={onKeep}
        onFocus={reveal(() => keepEl)}
        {...buttonHandlers(() => keepEl, { up: onMoveUpToCard, down: onMoveDownPastOffer, left: focusTitleOffer, right: () => true })}
      >
        {TITLE_OFFER_KEEP}
      </Focusable>
    </div>
  );
}
