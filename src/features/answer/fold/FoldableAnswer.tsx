/**
 * Title: An answer's words, whole or folded, and the button under them
 *
 * Purpose: A finished answer taller than its room shows its start and "Show the rest". One press brings the rest back,
 * with "Show less" at its end. A Quick answer that fits its room can have "Tell me more" in the button's place.
 *
 *     ┌─ the bubble ─────────────────────┐
 *     │  the start            <- a stop  │
 *     │  the plugin's own lines, if any  │      e.g. "bonsAI safety check: ...": never hidden
 *     │  [ Show the rest ▸ ]  <- a stop  │ copy
 *     └──────────────────────────────────┘
 *
 * Used for: buildAnswerBubbleElement.tsx, for every answer, live or saved.
 *
 * Does not: Decide when an answer folds (useAnswerFold.ts) or where (whereAnswerFolds.ts). Does not change the answer:
 * Copy, Save, Read aloud and the choices and steps under it are handed the whole text elsewhere. A cover is drawn anew with
 * the rest, so it comes back shut.
 *
 * Focus graph: the button is one stop with its own Steam node, "answer-fold" (answerFoldButton.ts).
 *   Up: the answer's last words. Down: what is under the answer. Right: Copy. Left: holds twice, the third goes to Steam's
 *   menu, as from any part. It is the same element folded and open, so the highlight never loses it. "Tell me more" is that
 *   same stop. When it goes away under the highlight, the highlight goes down.
 */
import React, { useEffect, useMemo, useRef } from "react";
import { Focusable } from "@decky/ui";
import type { NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
import { useHandRingOnGone } from "../../../shared/dpad/useHandRingOnGone";
import { leftFromPart } from "../bubble/answerBubbleReturn";
import { focusLastAnswerWords } from "../bubble/answerBubbleNavigation";
import { closedSectionBodies, finishedSectionBodies } from "../bubble/buildAnswerSections";
import { drawsNothing } from "../../spoilers/emptyCovers";
import { cutAnswerSections } from "../markdown/splitResponseIntoChunks";
import { BonsaiChatSecondaryButton } from "../reply-actions/BonsaiChatSecondaryButton";
import { registerAnswerFoldButton } from "./answerFoldButton";
import { useAnswerFold } from "./useAnswerFold";
import { whereAnswerFolds } from "./whereAnswerFolds";

type Bodies = ReturnType<typeof closedSectionBodies>;

type FoldableAnswerProps = {
  answerKey: string;
  /** The answer as it is drawn, or null when it never folds: still being written, or a warning with its own button. */
  finishedText: string | null;
  /** The whole answer, drawn. */
  children: React.ReactNode;
  /** Draws other parts of it the same way. */
  drawParts: (bodies: Bodies) => React.ReactNode;
  /** "Tell me more"'s press, when this answer offers it. */
  onTellMore?: () => void;
  /** Down and Right from the button: past the answer, and onto Copy. */
  onMoveDown: () => boolean;
  onMoveRight: () => boolean;
};

export function FoldableAnswer(p: FoldableAnswerProps) {
  const words = useRef<HTMLDivElement | null>(null);
  const button = useRef<HTMLElement | null>(null);
  const navRef = useRef<NavRefHolder["current"]>(null);
  const fold = useMemo(() => (p.finishedText === null ? null : whereAnswerFolds(p.finishedText)), [p.finishedText]);
  const start = fold ? cutAnswerSections(fold.start) : [];
  const { state, press } = useAnswerFold({ answerKey: p.answerKey, canFold: fold !== null, words, button, restAt: start.filter((s) => !drawsNothing(s)).length });
  const drawn = fold && state !== "whole" ? fold : null;
  const open = state === "open";

  /* "Show the rest" comes first: an answer long enough to fold is not a short one. So never two buttons that touch. */
  const tellMore = drawn ? undefined : p.onTellMore;
  const hasButton = Boolean(drawn || tellMore);
  const handOnWhenGone = useHandRingOnGone(() => void p.onMoveDown());

  useEffect(() => (hasButton ? registerAnswerFoldButton(button.current, navRef) : undefined), [Boolean(drawn), hasButton]);

  const parts = !drawn ? [] : open ? [...start, ...cutAnswerSections(drawn.rest)] : cutAnswerSections(`${drawn.start}\n\n${drawn.foot}`);
  return (
    <>
      <div ref={words} className="bonsai-ai-response-stack bonsai-ai-response-stack--in-bubble">
        {drawn ? p.drawParts(finishedSectionBodies(p.finishedText!, parts)) : p.children}
      </div>
      {hasButton ? (
        <Focusable
          className="bonsai-answer-fold"
          ref={handOnWhenGone}
          {...({
            navRef,
            onMoveUp: () => focusLastAnswerWords(p.answerKey) || true,
            onMoveDown: () => p.onMoveDown() || true,
            onMoveRight: () => p.onMoveRight() || true,
            onMoveLeft: (evt: unknown) => leftFromPart(evt),
          } as Record<string, unknown>)}
        >
          <BonsaiChatSecondaryButton
            className="bonsai-answer-fold__button"
            aria-expanded={drawn ? open : undefined}
            onClick={tellMore ?? press}
            elRef={(el) => {
              button.current = el;
            }}
          >
            {tellMore ? "Tell me more" : open ? "Show less ▾" : "Show the rest ▸"}
          </BonsaiChatSecondaryButton>
        </Focusable>
      ) : null}
    </>
  );
}
