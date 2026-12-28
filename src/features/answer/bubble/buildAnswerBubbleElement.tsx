/**
 * Title: The reply bubble
 *
 * Purpose: Builds the bubble holding one answer from the AI — either one still
 * arriving word by word, or a finished one read back from history. An answer is
 * not drawn as a single block of text. It is cut into sections, and each section
 * is a place the D-pad can stop, so a person can walk down a long answer instead
 * of jumping past it. This file decides where those stops are, and what happens
 * when someone presses past the top or bottom edge of the bubble.
 *
 * Used for: Every turn in the chat, live and from history, drawn by the transcript.
 *
 * Solves: One place that decides how an answer is cut up, so the live version and
 * the history version cannot drift apart and leave the D-pad stopping in different
 * places depending on when you look at the same answer.
 *
 * Does not: Ask anything, or wait for an answer to finish. It is handed the text —
 * all of it, or as much as has arrived — and only draws it.
 *
 * How it works:
 *
 *     ┌─ the bubble ─────────────────────────────────┐
 *     │  section 1                    <- a stop      │
 *     │  section 2                    <- a stop      │
 *     │  ...                                         │
 *     │  last section                                │
 *     │                                    [ copy ]  │
 *     └──────────────────────────────────────────────┘
 *            │ down                  ▲ right, from the last section
 *            ▼                       │
 *       the thumbs row, which is somebody else's file
 *
 * 1. `stripAssistantDisplayTags()` removes the marks meant for the program
 *    rather than the reader.
 * 2. Spoilers. If the person asked about the very thing being hidden, or has
 *    said yes to spoilers, the covers come off: `unwrapAskedEntitySpoilerFences()`
 *    for text that has finished arriving, and `shouldShowOpenSpoilerFence()` for a
 *    cover still open mid-stream. Both are asked the same question on purpose, so
 *    a spoiler is never masked while it arrives and then revealed the instant it
 *    finishes — which looks like a flicker and gives the answer away anyway.
 * 3. Cutting into stops. Finished text and text still arriving go through the
 *    same cut (splitResponseIntoChunks.ts, drawn by `buildAnswerSections()`): while
 *    an answer writes, every section but the last is already drawn exactly as it
 *    will be when finished, so the finish changes nothing above the last one.
 * 4. Every stop registers itself by number in answerStopRegistry.ts, which is how
 *    the D-pad finds it again later.
 * 5. The edges. `moveDown()` and `moveUp()` handle movement inside the bubble and
 *    then answer "not mine" at the ends, letting Steam move on to the next thing.
 *    They deliberately do not move focus themselves — see the gotcha below.
 *
 * Gotchas:
 * - The copy button lives outside the bubble and only draws inside it. In the tree
 *   it is the bubble's next-door neighbour, so Steam scrolls it and steps onto it
 *   like anything else; the stylesheet then pulls it up into the bottom-right
 *   corner, and a spacer keeps the last line of text clear of it. Anyone reading
 *   the picture above and expecting to find it nested inside will not.
 * - Never move focus by hand here. Calling focus() straight from a section moves
 *   the browser's idea of what is focused while Steam's own idea stays behind, and
 *   the two disagreeing is the exact shape of bug this repo has lost three fixes
 *   to. Return false and let Steam do the moving.
 */
import React from "react";
import { Focusable } from "@decky/ui";
import type { DrgGlossaryTerm } from "../../glossary/glossaryStore";
import { buildAnswerCorners } from "./buildAnswerCornerSlots";
import {
  getRegisteredAnswerBubble,
  registerAnswerBubbleEl,
  answerBubbleNav,
  resolveFocusedAnswerBubble,
} from "../../../shared/dpad/answerBubbleElRegistry";
import {
  focusLastAnswerChunk,
  handleAnswerBubbleMoveDown,
  handleAnswerBubbleMoveUp,
  handleUpFromSpoilerCover,
  openHiddenCoverIn,
} from "./answerBubbleNavigation";
import { lookIfRingLeft, ringLeftWhole } from "./answerBubbleDownFromWhole";
import { leftFromPart, ringBackOnAnswer } from "./answerBubbleReturn";
import { AnswerFootButton, takeAnswerFootButton } from "../transcript/ChatTranscriptHintRows";
import { FoldableAnswer } from "../fold/FoldableAnswer";
import { isLowMemoryAnswer } from "../transcript/lowMemoryNotice";
import { offersOllamaTab } from "../transcript/noAiSetUpNotice";
import { splitNoAnswer } from "../transcript/noAnswerNotice";
import { RealError } from "../../../shared/failureWords";
import { CHECKLIST_ALONE_SHOWN, isChecklistAloneAnswer } from "../transcript/noWordsAnswer";
import { LowMemoryRoomBar } from "../transcript/lowMemoryRoomBar";
import { showRestMissingLine } from "../transcript/restMissingLine";
import { answerSectionBodies, buildAnswerSections } from "./buildAnswerSections";
import {
  focusDownFromLiveAnswerBubble,
  focusSummaryRowAboveAnswer,
  queryLiveTurnSlot,
  queryTurnSlot,
} from "../../../shared/dpad/liveTurnFocusGraph";
import { panelLacksFocus } from "../../../shared/dpad/lostFocusHop";
import { elementHasFocus, uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import {
  isDeckDirectionLeftEvent,
  isDeckDirectionRightEvent,
  isDownDeckButtonEvent,
  isUpDeckButtonEvent,
} from "../../../shared/dpad/focusNavigation";
import { focusRegisteredReplyStop } from "../../../shared/dpad/replyStopRegistry";
import { notesLineToFootWhenUncovered } from "../../knowledge-library/notesLineAboveCover";
import { expandOneLineSpoilerFences } from "../../spoilers/expandOneLineSpoilerFences";
import { stripAssistantDisplayTags } from "../markdown/stripAssistantDisplayTags";
import {
  shouldShowOpenSpoilerFence,
  unwrapAskedEntitySpoilerFences,
  withLeftOpenBlocksShut,
} from "../../spoilers/unwrapAskedEntitySpoilerFences";
import { linesBelowAnOpenBox } from "../../spoilers/shutLeftOpenBlocks";
import { rememberScreenReading } from "../reply-actions/screenReading";
import type { SpoilerTier } from "../../settings/bonsaiSettingsSchema";
import type { LowMemoryMarker } from "../../../types/bonsaiUi";

export type BuildAnswerBubbleElementArgs = {
  body: string;
  streaming: boolean;
  spoilerMaskingEnabled: boolean;
  spoilerDefaultExpanded?: boolean;
  maxWidthCss: string;
  answerKey: string;
  /** The newest answer in the chat: only there does a warning carry its button. */
  isNewestAnswer?: boolean;
  /** "Tell me more"'s press, on the newest answer when it offers it (tellMeMore.ts). */
  onTellMore?: () => void;
  /** This turn's Strategy checklist is drawn under the answer: an answer that is only that checklist then has no bubble. */
  checklistDrawn?: boolean;
  /** The low-memory warning's four numbers, when this answer is that warning: the room bar is drawn from them. */
  lowMemory?: LowMemoryMarker | null;
  /** The player said "I beat ..." after this answer: a green edge, and "Worked for you" at its foot. */
  worked?: boolean;
  /** Live Ask question — used to unwrap false-positive spoilers for the named entity. */
  askQuestion?: string;
  /** Active game AppID — used with title spoiler profile for unwrap. */
  appId?: string | null;
  /** Active game's display name — for a title reachable only by name. */
  appName?: string | null;
  /** The thing the backend worked out the question named. */
  askedEntity?: string | null;
  /** When true, unwrap every spoiler fence for this turn (explicit consent). */
  spoilerConsentEffective?: boolean;
  /** This turn's protected names: a cover naming one is never opened. */
  protectedNames?: readonly string[] | null;
  /** Settings -> "How much to hide": under "strict" a no-story game's covers no longer open on their own. */
  spoilerTier?: SpoilerTier | null;
  /** DRG Survivor glossary "explain further" chip — starts a new Ask turn about the tapped term. */
  onDrgGlossaryExplainFurther?: (term: DrgGlossaryTerm) => void;
  /**
   * When set, the bubble's bottom-right corner gains a small faded Copy icon.
   *
   * Only on a finished answer: a still-arriving one has no bottom to pin it to, and the text it
   * would copy changes under the press.
   */
  getAnswerCopyText?: () => string;
  /**
   * Down past the answer onto what is drawn under its turn (the notes block, an open details panel, the next
   * question or day line, the dock). Used while the answer is still writing, when there is no reply row yet,
   * and on a finished answer with nothing drawn under it: a stopped answer reopened after leaving
   * its chat has no Helpful row and no Show details. Without it both chains ended on the turn's
   * Retry, at the turn's top, and Down went round the question and the answer for ever.
   */
  onMoveDownPastAnswer?: () => boolean;
};

const noopChunkRef = { current: 0 };

/**
 * The bubble this handler belongs to.
 *
 * Falls back to the mount-time ref registration, because focus-derived lookup is the fragile half:
 * it depends on `activeElement`, and every navigation helper below is a no-op when it comes back
 * null. That is exactly what happened on device — the D-pad diversion for masked spoilers never
 * ran once, in either shipped attempt.
 */
function captureBubble(answerKey: string): HTMLElement | null {
  const bubble = resolveFocusedAnswerBubble() ?? getRegisteredAnswerBubble(answerKey);
  if (bubble) registerAnswerBubbleEl(answerKey, bubble);
  return bubble;
}

/**
 * Props every section stop carries.
 *
 * Once focus sits on a stop it is the stop, not the bubble, that receives the press, so each one has
 * to continue the walk. Both directions delegate to the bubble's own handlers rather than
 * reimplementing anything — the bubble stays the single owner of what Down and Up mean in an answer.
 *
 * `onMoveDown`/`onMoveUp` carry the directions. A real D-pad press reaches neither a DOM keydown
 * listener nor (on this path) a direction `onButtonDown`, while `onMove*` on nested plugin Focusables
 * is what Steam honors. So `onMove*` is the wiring, and `onButtonDown` stays only for the
 * string-shaped presses tests and desktop keyboards deliver — with the string-only predicates, so
 * one press can never fire both (the pairing rule documented in focusNavigation.ts).
 *
 * `onActivate` delegates to a revealed spoiler's collapse control when one is inside this stop —
 * that control (`.bonsai-spoiler-collapse-target`) is a healthy `Focusable` with its own
 * `onActivate`, but the D-pad walk parks on the stop, not on it, so it never takes the ring on its
 * own. A masked reveal target renders `.bonsai-spoiler-reveal-target` instead, and a wait chip
 * renders neither, so the query simply finds nothing there. With no revealed cover to close, A opens
 * the first HIDDEN cover inside this section that is on screen (`openHiddenCoverIn`), so a section
 * the ring landed on instead of the cover inside it is not a dead press. A wait chip has no cover
 * and does nothing, and A must not early-reveal a cover that is off screen (`openHiddenCoverIn` finds only covers on screen). Reads the
 * ring, not `activeElement`, for the same reason `moveUp` below does: Steam moves `.gpfocus`
 * without moving `activeElement`.
 *
 * `onMoveLeft`/`onMoveRight` hold still (claim the press, do nothing) rather than returning
 * `false`. Measured on the Deck
 * (workshop:test-evidence/plan56-GREYED-STEP-OVER-01-thumbs.json, steps 4-5): with neither direction
 * claimed, Left moved the ring onto Steam's own Quick Access rail — out of
 * the plugin entirely — and Right only brought it back because the rail happened to hand focus
 * back to the reply's container. Nothing inside a paragraph answers Left or Right: a
 * glossary-term chip or a masked spoiler fence is only ever offered on a Down or Up press (see
 * handleAnswerBubbleMoveDown/handleAnswerBubbleMoveUp above), so there is nothing for either
 * direction to reach here. The last section's own Right-into-Copy hand-off overrides this default
 * where it applies — it is spread in after `stopNavProps` as the last section's `lastNav`, below.
 * Left at a section is a dead end: the first and second Left in a row hold and the third goes to Steam's menu (leftEdge.ts), from where Right comes back to it (answerBubbleReturn.ts).
 */
export function stopNavProps(
  moveDown: () => boolean,
  moveUp: () => boolean
): Record<string, unknown> {
  return {
    onActivate: () => {
      const stop = uiGamepadFocusElement();
      const collapseButton = stop?.querySelector<HTMLButtonElement>(
        ".bonsai-spoiler-collapse-target button"
      );
      if (collapseButton) {
        collapseButton.click();
        return;
      }
      /* No revealed cover to close: open the first hidden one on screen instead, so A on the section
         around a cover is never a dead press (openHiddenCoverIn). */
      if (stop) openHiddenCoverIn(stop);
    },
    onMoveDown: () => moveDown(),
    onMoveUp: () => moveUp(),
    onMoveLeft: (evt: unknown) => leftFromPart(evt),
    onMoveRight: () => true,
    onButtonDown: (button: unknown) => {
      if (isDownDeckButtonEvent(button)) return moveDown();
      if (isUpDeckButtonEvent(button)) return moveUp();
      if (isDeckDirectionLeftEvent(button)) return true;
      if (isDeckDirectionRightEvent(button)) return true;
      return false;
    },
  };
}

/**
 * One Focusable answer bubble per turn, with each rendered section a nested Focusable stop inside it.
 * Parent turn-slot Focusable uses flow-children="vertical" for header → answer → reply.
 */
export function buildAnswerBubbleElement(
  args: BuildAnswerBubbleElementArgs
): React.ReactElement | null {
  const {
    body,
    streaming,
    spoilerMaskingEnabled,
    spoilerDefaultExpanded = false,
    maxWidthCss,
    answerKey,
    isNewestAnswer = false,
    onTellMore,
    checklistDrawn = false,
    lowMemory = null,
    worked = false,
    askQuestion = "",
    appId = null,
    appName = null,
    askedEntity = null,
    spoilerConsentEffective = false,
    protectedNames = null,
    spoilerTier = null,
    onDrgGlossaryExplainFurther,
    getAnswerCopyText,
    onMoveDownPastAnswer,
  } = args;
  const spoilerUnwrapEligible =
    spoilerConsentEffective ||
    (spoilerMaskingEnabled && (askQuestion.trim() || appId || appName || askedEntity));
  const spoilerUnwrapOpts = {
    question: askQuestion,
    appId,
    appName,
    askedEntity,
    spoilerConsentEffective,
    protectedNames,
    spoilerTier,
  };
  /* A Desktop note of this answer covers what is covered here. */
  rememberScreenReading(streaming ? null : body, {
    askQuestion, appId, appName, askedEntity, spoilerConsentEffective, protectedNames, spoilerTier, spoilerMaskingEnabled,
  });
  /* The checklist drawn under the question is the whole answer: no bubble. */
  const checklistAlone = isChecklistAloneAnswer(body, streaming);
  if (checklistAlone && (checklistDrawn || streaming)) return null;
  /* With the list not drawn (an older question, another mode, its game closed) the answer says it was a checklist. */
  /* Nothing of an answer arrived: the plain words are the answer's one part, the real error stands small below them. */
  const noAnswer = streaming ? null : splitNoAnswer(body);
  const written = expandOneLineSpoilerFences(stripAssistantDisplayTags(noAnswer?.plain ?? body, streaming), streaming);
  const savedBody = checklistAlone
    ? CHECKLIST_ALONE_SHOWN
    : withLeftOpenBlocksShut(written, spoilerUnwrapOpts, spoilerMaskingEnabled, streaming);
  let displayBody = savedBody;
  if (spoilerUnwrapEligible) {
    displayBody = unwrapAskedEntitySpoilerFences(displayBody, spoilerUnwrapOpts, streaming);
  }
  /* A box the AI left open must not hold the safety line or a notes line the plugin put below its words. */
  if (!streaming) displayBody = linesBelowAnOpenBox(displayBody);
  /* The plugin's notes line stands above a closed cover only; with the cover opened by itself it goes to the foot. */
  displayBody = notesLineToFootWhenUncovered(displayBody, savedBody, spoilerMaskingEnabled);
  if (!displayBody.trim()) return null;

  /* A cover that opens whatever it names (a yes, a game with no story) shows from its first word, never masked for a
     moment first. One the asked-about name opens waits for its own end: nobody knows yet what else stands in it. */
  const unwrapOpenSpoilerFence = spoilerUnwrapEligible
    ? (openFenceText: string) => shouldShowOpenSpoilerFence(openFenceText, spoilerUnwrapOpts)
    : undefined;

  /* The same sections live and finished (buildAnswerSections.tsx): only the last one is still
     filling while the answer writes, so the finish changes nothing above it. */
  const bodies = answerSectionBodies(displayBody, streaming, unwrapOpenSpoilerFence);
  if (!streaming && !bodies.length) return null; // nothing but an empty cover
  const chunkTotal = bodies.length;
  const lastBody = bodies[bodies.length - 1];
  const fenceWaitActive = lastBody?.wait?.kind === "fence";

  const moveDown = () => {
    const bubble = captureBubble(answerKey);
    /*
     * Masked spoilers are handled inside handleAnswerBubbleMoveDown, which only diverts to a fence
     * that is already on screen and not yet offered. An unconditional `focusSpoilerRevealIn(bubble)`
     * here would jump to the first fence in the bubble however far below it was, skipping the
     * answer text between here and there.
     */
    if (handleAnswerBubbleMoveDown(bubble, noopChunkRef, chunkTotal, answerKey)) return true;
    /* The button at the bubble's own foot, under a warning that carries one, before anything below. */
    if (!streaming && takeAnswerFootButton(bubble)) return true;
    return moveDownPastBubble();
  };

  /* Down past the whole bubble: from its last section when nothing is left inside, and from the foot's button. */
  const moveDownPastBubble = () => {
    /* Still writing: no reply row yet, so the chain below would end on Retry, at the top of the turn. */
    if (streaming && onMoveDownPastAnswer) return onMoveDownPastAnswer();
    showRestMissingLine(captureBubble(answerKey)); // the line under this answer is no stop, so it is shown on the way out
    /*
     * Nothing left inside the bubble. Name the branch buttons / checklist / reply chrome that comes
     * next instead of leaving it to Steam's own sibling geometry to guess — the walk needs to reach
     * the same stops Up retraces (focusUpFromReplyActions in buildReplyActionsElement.tsx), and a
     * geometry guess is neither guaranteed nor testable off device. `focusDownFromLiveAnswerBubble`
     * is already shipped and tested for exactly this hand-off (liveTurnFocusGraph.ts) — but its own
     * next fallback after branches/checklist/thumbs tries this turn's Retry / Copy corner icons
     * before Show details below them, which is backwards for a Down press: Retry sits
     * above the answer, in the turn's own header. On the Deck, on a turn with no live thumbs row (a chat restored
     * from its saved slot, with no exchange this session, so the thumbs never mount), Down from the
     * last paragraph reached Retry and the walk never escaped the turn, looping forever between it,
     * the question row and the paragraphs. Trying the reply row's own live stops directly first, in
     * reading order, keeps Down moving forward whenever there is no branch picker or checklist ahead
     * of them to reach first. `queryTurnSlot` resolves THIS turn's own slot by id — falling back to
     * `queryLiveTurnSlot` for a caller that never marked it, so this reaches a restored turn's
     * chrome exactly the way it reaches the live turn's.
     *
     * When none of those is drawn (a stopped answer reopened after leaving its chat: saved with no
     * details, its "stopped" mark and last exchange cleared), Down goes on to what is under the turn
     * (`onMoveDownPastAnswer`), never back up: ending the chain on a try at Retry loops on the
     * Deck.
     */
    /* The summed-up row is drawn above the answer, so it is not on this way down. */
    const slot = queryTurnSlot(answerKey) ?? queryLiveTurnSlot();
    const hasStrategyChrome = Boolean(
      slot?.querySelector(".bonsai-strategy-branch-picker, .bonsai-strategy-checklist-panel")
    );
    if (
      !hasStrategyChrome &&
      (focusRegisteredReplyStop("under-answer") ||
        focusRegisteredReplyStop("helpful") ||
        focusRegisteredReplyStop("reason-chips") ||
        focusRegisteredReplyStop("note-keep") ||
        focusRegisteredReplyStop("show-details"))
    ) {
      return true;
    }
    if (focusDownFromLiveAnswerBubble(slot)) return true;
    if (onMoveDownPastAnswer) return onMoveDownPastAnswer();
    /*
     * Yield to parent turn-slot flow-children so the next sibling Focusable
     * (branch picker / reply actions) receives focus. Do not programmatic-.focus()
     * — that path skipped peers and escaped to Save chat on Deck.
     */
    return false;
  };

  const moveUp = () => {
    ringLeftWhole();
    const bubble = captureBubble(answerKey);
    /*
     * Parked on a fence? Then Up steps to the section above the fence's own
     * (handleUpFromSpoilerCover). Going back to the top of the answer would skip the sections
     * between, and from a fence in the first section land on that same fence again.
     *
     * Reads the ring, not `activeElement`: the fence is exactly where the two disagree. It is the
     * one stop the D-pad reaches by our own diversion rather than by Steam's graph, so on device
     * `activeElement` is still on the bubble here and a branch that read it would never run.
     */
    const ringed = uiGamepadFocusElement();
    if (ringed?.closest(".bonsai-spoiler-reveal-target, .bonsai-spoiler-collapse-target")) {
      const coverOf = (el: Element | null | undefined) =>
        el?.closest<HTMLElement>(".bonsai-spoiler-reveal-target, .bonsai-spoiler-collapse-target") ?? null;
      const from = coverOf(ringed);
      const moved = handleUpFromSpoilerCover(bubble, chunkTotal, answerKey);
      /* A cover that is the answer's first stop has nowhere above it inside the answer (the step lands on the same
         cover again): the summed-up row above the answer, by name, when this turn has one. While the page lacks the
         browser's focus the step is Steam's transfer, whose mark comes a moment later: the ring still reads as on the
         cover, and the press went on past the section above. The page's focus is already where the ring is going. */
      const onSameCover = panelLacksFocus() ? elementHasFocus(from) : coverOf(uiGamepadFocusElement()) === from;
      if (moved && !onSameCover) return true;
      return focusSummaryRowAboveAnswer(answerKey) || moved;
    }
    if (handleAnswerBubbleMoveUp(bubble, noopChunkRef, chunkTotal, answerKey)) return true;
    /* Off the top: the summed-up row drawn right above this answer, by name; Steam's own Up
       goes to Retry on the Deck. With no row, yield to the turn header (previous sibling in turn-slot). */
    return focusSummaryRowAboveAnswer(answerKey);
  };

  const stopNav = stopNavProps(moveDown, moveUp);

  /*
   * The corner icon -- Copy lower-right -- and where the D-pad goes between it and the
   * answer. Built in buildAnswerCornerSlots.tsx; the bubble only needs to know whether it shows (to
   * mark itself for the stylesheet) and where Right from its last section goes.
   */
  const { showCornerCopy, rightIntoCorner, slots } = buildAnswerCorners({
    answerKey,
    streaming,
    getAnswerCopyText,
    downPastAnswer: () => moveDownPastBubble(),
  });

  /*
   * Steam's nav node for this bubble, so the reply-actions row below can hand the ring in (Up onto
   * a glossary chip). One lasting holder per answer, kept by the registry: this is a plain function,
   * so there are no hooks to use.
   */
  const bubbleNavRef = answerBubbleNav(answerKey);

  /* Same direction wiring as stopNavProps, for the same measured reason. */
  const navHandlers = {
    onFocus: () => {
      ringBackOnAnswer(captureBubble(answerKey));
    },
    /* Steam's own word that the ring is here: it comes also while the page lacks the browser's focus. */
    onGamepadFocus: () => ringBackOnAnswer(getRegisteredAnswerBubble(answerKey)),
    onGamepadBlur: () => lookIfRingLeft(),
    onActivate: () => {
      captureBubble(answerKey);
    },
    onMoveDown: () => moveDown(),
    onMoveUp: () => moveUp(),
    onButtonDown: (button: unknown) => {
      if (isDownDeckButtonEvent(button)) return moveDown();
      if (isUpDeckButtonEvent(button)) return moveUp();
      return false;
    },
  } as Record<string, unknown>;

  /* The parts of the answer, or of the half of it that is on screen when it is folded (FoldableAnswer.tsx). */
  const drawParts = (parts: typeof bodies) =>
    buildAnswerSections({
      answerKey,
      bodies: parts,
      nav: stopNav,
      /* Only the last section of a finished answer offers Right into the corner icons: they
         are pinned to the bottom of the bubble, so anywhere else the ring would jump past
         text. onMoveLeft is left to stopNav's own "hold still", right for the last section
         too (there is nothing to its left). */
      lastNav:
        showCornerCopy
          ? {
              ...stopNav,
              onMoveRight: () => rightIntoCorner(),
              onButtonDown: (button: unknown) => {
                if (isDeckDirectionRightEvent(button)) return rightIntoCorner();
                if (isDeckDirectionLeftEvent(button)) return true;
                if (isDownDeckButtonEvent(button)) return moveDown();
                if (isUpDeckButtonEvent(button)) return moveUp();
                return false;
              },
            }
          : undefined,
      spoilerMaskingEnabled,
      spoilerDefaultExpanded,
      appId,
      onDrgGlossaryExplainFurther,
    });

  const bubble = (
    <Focusable
      /* Not the answer's key: when the chat reload turns the live answer into its saved twin, the
         answer's key changes ("live" to the turn's id) but the element must stay. There is
         one bubble per turn's row, so a fixed key is unique where it matters. */
      key="answer-bubble"
      /* Mount-time registration. Without it the only route to this element is `activeElement`,
         which plugin code cannot read for its own UI — see uiDocument.ts. */
      ref={(el: HTMLElement | null) => registerAnswerBubbleEl(answerKey, el)}
      className={`bonsai-chat-ai-bubble bonsai-glass-panel${
        streaming ? " bonsai-chat-ai-bubble--stream-preview" : ""
      }${fenceWaitActive ? " bonsai-chat-ai-bubble--fence-wait" : ""}${
        /* Lets the stylesheet keep the answer's last line clear of the corner icon. */
        showCornerCopy ? " bonsai-chat-ai-bubble--with-copy" : ""
      }${worked ? " bonsai-chat-ai-bubble--worked" : ""}`}
      {...navHandlers}
      {...({ navRef: bubbleNavRef } as Record<string, unknown>)}
      style={{
        width: maxWidthCss,
        maxWidth: maxWidthCss,
        alignSelf: "flex-start",
        marginBottom: 8,
        boxSizing: "border-box",
        ...(streaming
          ? {
              ["--bonsai-stream-pulse-ms" as string]: "2000ms",
              ["--bonsai-stream-spin-ms" as string]: "2000ms",
            }
          : {}),
      }}
    >
      <div
        className="bonsai-chat-ai-bubble-inner"
        data-bonsai-answer-bubble="true"
        data-bonsai-answer-key={answerKey}
      >
        <FoldableAnswer
          answerKey={answerKey}
          /* A warning carries a button of its own at the foot, so it never folds. */
          finishedText={streaming || noAnswer || isLowMemoryAnswer(body) || offersOllamaTab(body) ? null : displayBody}
          onMoveDown={() => moveDownPastBubble()}
          onMoveRight={() => rightIntoCorner()}
          onTellMore={streaming ? undefined : onTellMore}
          drawParts={drawParts}
        >
          {drawParts(bodies)}
        </FoldableAnswer>
        {/* Not a stop. An older one has no button under it, so its last line keeps clear of the Copy icon. */}
        <RealError text={noAnswer?.error ?? ""} style={{ marginTop: 4, paddingRight: isNewestAnswer ? 0 : 24 }} />
        {/* The room bar under the low-memory warning's words; not a stop. */}
        {streaming ? null : <LowMemoryRoomBar text={body} marker={lowMemory} />}
        {worked ? <div className="bonsai-worked">✓ Worked for you</div> : null}
        {/* "Ask anyway" / "Open the AI tab" / "Ask again", inside the warning's own bubble; nothing on any other answer. */}
        <AnswerFootButton
          answerText={isNewestAnswer ? body : ""}
          onMoveUp={() => focusLastAnswerChunk(answerKey)}
          onMoveDown={() => moveDownPastBubble()}
          onMoveRight={() => rightIntoCorner()}
        />
      </div>
    </Focusable>
  );

  /*
   * Always the same wrapper, with or without Copy. Returning the bare bubble while Copy is
   * hidden (while an answer streams) and a fragment of bubble + Copy once it shows would change the type of
   * the element at this position at the finish, and React would rebuild the whole bubble: every
   * section, including the one holding Steam's ring, would be a new element, the ring would vanish and the
   * view would fall to the end (Deck, workshop:test-evidence/plan64-STREAM-WALK-REC-01-try3.json). With one
   * wrapper shape the bubble keeps its identity, and its sections keep theirs (keyed by position, buildAnswerSections.tsx).
   *
   * Copy sits just under the answer, tucked to its bottom right — a SIBLING of the bubble, not a
   * child of it. Two failures measured on the Deck both came from it being
   * inside:
   *
   *   workshop:test-evidence/reply-block-copy-trap.json: absolutely positioned over the last section's corner, the
   *   overlap made Steam's geometry treat each box as below the other, and Down bounced Copy →
   *   section → Copy for as long as anyone kept pressing.
   *
   *   workshop:test-evidence/reply-block-full-walk.json and the walk after it — in flow but still inside the bubble,
   *   Down from it stalled (nothing below it inside the bubble to go to) and on a long answer the
   *   ring landed on it 0% visible, completely behind the Ask bar, because the bubble's own scroll
   *   handling does not run for it.
   *
   * As a sibling it is an ordinary step between the answer and the thumbs: Steam scrolls it into
   * view like any other, and Down continues to the reply block. Reached from the answer by Right
   * as well, which is the route a person is told about. Where it DRAWS is a separate matter: the
   * stylesheet pulls it up into the bubble's bottom-right corner so it reads as inside the
   * bubble, and a spacer on the answer's last line keeps the text clear
   * of it — the --with-copy rules in answerBubble.ts.
   */
  return (
    <>
      {bubble}
      {slots}
    </>
  );
}
