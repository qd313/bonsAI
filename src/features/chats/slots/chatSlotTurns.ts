/**
 * Title: Turning a saved chat back into question-and-answer pairs
 *
 * Purpose: A saved chat is stored on disk as a flat list of turns — a question, then an answer, then
 * the next question, and so on. The screen wants to show them paired up: each question next to its
 * own answer, in a row the player can open and close. This file does that pairing when a saved chat
 * is reopened. If the very last turn is a question with no answer yet (the chat was closed before the
 * AI replied), that question is kept and handed back separately, so it can be shown as still waiting
 * for a reply rather than silently dropped.
 *
 * Used for: useChatSlots, both when switching to a different saved chat and when reloading the
 * current one after an answer finishes.
 *
 * Solves: A question left without an answer is kept, not silently thrown away. Each restored pair also
 * gets the game it was asked about, instead of a blank.
 *
 * Does not: save turns to disk — the Python chat-slot service owns that; this file only reshapes what
 * comes back from it.
 *
 * Gotchas:
 *   - A question marked `no_game` (asked with no game running) is not labelled with the chat's starting game, unless
 *     its answer holds a spoiler cover (`startingGameFor`). The rules below are for turns saved before the mark.
 *   - A pair labelled with the chat's starting game is marked as a guess (`appIdGuessed`, `appNameGuessed`): a
 *     question asked with no game running, or from an emulator with no Steam number, saves no number.
 *   - Which game a restored pair gets labelled with is a best guess for old saves. The current game
 *     is read first from the answer itself, then from the question if the answer does not have it (an
 *     answer saved before this field existed, or a cancelled question whose answer record never got
 *     written), and only if neither has it does it fall back to the game the whole chat was started
 *     under. That last fallback can be wrong — a saved chat can outlive the game it began in, so a
 *     question asked after switching to a different game would get labelled with the first game
 *     instead. It is still a better default than showing no game at all, and it never applies to a
 *     turn saved from now on — those always carry their own game already.
 */
import type { LastExchangeSnapshot } from "../../../types/backgroundAsk";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { isStopNoticeResponse } from "../../ask/flow/askThinkingPhases";
import { readAnswerWay } from "../../ask/flow/answerWay";
import type { ChatSlotTurn } from "./chatSlotsApi";
import { normalizeTurnReasoning } from "../../answer/reasoning/reasoningDisplay";
import { normalizeStrategyGuideBranches } from "../../strategy/strategyGuideBranches";
import { normalizeLowMemory } from "../../answer/transcript/lowMemoryMarker";
import { normalizeRestMissing } from "../../answer/transcript/restMissingLine";

/**
 * A saved answer, plus the thinking record the computer side writes beside it.
 *
 * Read through this narrow view rather than declared on `ChatSlotTurn` itself: the saved-turn
 * shape is owned elsewhere, and the record is checked field by field on the way in anyway, since
 * an older saved chat has no such key at all.
 */
type SavedTurnWithReasoning = ChatSlotTurn & { reasoning?: unknown };

export type CollapsedTurnsResult = {
  collapsed: AskThreadCollapsedTurn[];
  pendingQuestion: string | null;
  /** How many screenshots went with that question, for the picture sign on its bubble. */
  pendingPictures: number;
};

/**
 * Which game a restored turn was about, best answer first.
 *
 * 1. The assistant turn's own AppID — what the backend recorded when the reply landed.
 * 2. The question's AppID, for a reply saved before the field existed but whose question
 *    was not, and for a cancel whose state dict had already been torn down.
 * 3. `fallbackAppId`, the slot's `origin_app_id` — the game the chat was started under.
 *
 * Step 3 is a guess and only step 3 is: a saved chat can outlive the game it began in, so a
 * turn asked after the player switched titles gets labelled with the wrong game. It is still
 * the better default. Chats are per-game in practice, and the alternative is "" — telling every
 * consumer no game was running, which is wrong in *every* case rather than an uncommon one.
 * Turns written from here on carry their own AppID and never reach step 3.
 */
function turnAppId(assistant: ChatSlotTurn, question: ChatSlotTurn, fallbackAppId: string): string {
  return (assistant.app_id || "").trim() || (question.app_id || "").trim() || fallbackAppId.trim();
}

/** Same best-answer-first order as `turnAppId` above, for the game's display name. */
function turnAppName(
  assistant: ChatSlotTurn,
  question: ChatSlotTurn,
  fallbackAppName: string
): string {
  return (
    (assistant.app_name || "").trim() ||
    (question.app_name || "").trim() ||
    fallbackAppName.trim()
  );
}

/* The game to guess for a pair that saved none. None for a question asked with no game running (the back end marks
   it), so "this game" never means the chat's starting game there. An answer holding a cover is filed as before: the
   game's name takes part in deciding which covers open, and nothing here may open one. */
function startingGameFor(assistant: ChatSlotTurn, question: ChatSlotTurn, id: string, name: string): [string, string] {
  return question.no_game === true && !/spoiler/i.test(assistant.text) ? ["", ""] : [id, name];
}

/* Is what the two functions above give the chat's starting game, because neither turn saved its own? */
function isGuess(own: (string | undefined)[], fallback: string): true | undefined {
  return (!own.some((value) => (value || "").trim()) && Boolean(fallback.trim())) || undefined;
}

/* In: a saved chat's turns, and the game to fall back on for a pair that names none. Out: its question-and-answer pairs,
   and a last question still without an answer, kept apart. */
export function turnsToCollapsedTurns(
  turns: ChatSlotTurn[],
  fallbackAppId = "",
  fallbackAppName = ""
): CollapsedTurnsResult {
  const collapsed: AskThreadCollapsedTurn[] = [];
  let pendingQ: ChatSlotTurn | null = null;

  for (const turn of turns) {
    if (turn.role === "user") {
      pendingQ = turn;
    } else if (turn.role === "assistant" && pendingQ) {
      const [startId, startName] = startingGameFor(turn, pendingQ, fallbackAppId, fallbackAppName);
      collapsed.push({
        id: pendingQ.id,
        // The id above is the question's. The answer's own is what its "Did it work?" marks are saved by.
        answerId: turn.id,
        // When the answer was saved, and the two "Did it work?" marks on it.
        answeredAt: turn.created_at || undefined,
        worked: turn.worked === true || undefined,
        askedHowItWent: turn.asked_how_it_went === true || undefined,
        question: pendingQ.text,
        // The friendly caption the user saw, when one was recorded (branch picks and preset
        // sends store it; a plain typed question saves "" and the header falls back to the text).
        questionDisplay: (pendingQ.display_text || "").trim() || undefined,
        // So asking it again, also after a restart, takes the picture along. No game id is saved with one.
        // "None" is said as an empty list: left open, a button looks for the picture of an older question.
        attachments: (pendingQ.attachment_refs ?? []).map((ref) => ({ ...ref, app_id: "" })),
        answer: turn.text,
        transparency: turn.transparency ?? null,
        appId: turnAppId(turn, pendingQ, startId),
        appName: turnAppName(turn, pendingQ, startName),
        appIdGuessed: isGuess([turn.app_id, pendingQ.app_id], startId),
        appNameGuessed: isGuess([turn.app_name, pendingQ.app_name], startName),
        // Unlike appId/appName, no question or slot fallback: the backend only knows the named
        // thing once the question has been run, so it is only ever recorded on the assistant
        // turn. "" for a turn saved before this field existed, or one that named nothing.
        askedEntity: (turn.asked_entity || "").trim() || undefined,
        // Read back from the saved turn, not set to false: the reload that follows every finished
        // reply would otherwise draw the turn again with its spoiler boxes covered even though the
        // person had said spoilers were okay. A turn saved before the field existed reads false and
        // re-fences by default.
        spoilerConsentEffective: turn.spoiler_consent === true,
        // What the model thought before this answer, when it was kept. Left off entirely for a
        // turn saved before thinking existed, or one answered with thinking off — the reopened
        // turn then draws exactly as it did before, with no fold row.
        reasoning: normalizeTurnReasoning((turn as SavedTurnWithReasoning).reasoning),
        // Whether this answer summed the chat up first, straight off the saved
        // assistant turn. Only ever set there (see chatSlotsApi.ts), so the question turn is never
        // consulted -- unlike appId/appName there is no slot-level fallback to fall back to.
        chatSummary: turn.chat_summary,
        // When the question was asked, for grouping the "N earlier" list by day. The
        // question's own time, else the answer's; left off when the saved turn has neither.
        createdAt: pendingQ.created_at || turn.created_at || undefined,
        // Auto's pick, so a reopened chat's Show details can still say why this mode.
        // This list copies each saved field by name, so a field left out here never reaches the screen.
        autoPick: turn.auto_pick,
        // Auto or Quick, for asking it again the same way and for "Tell me more".
        way: readAnswerWay(turn.answer_plan),
        // The low-memory warning's four numbers, checked again here, so the room bar is drawn from them.
        lowMemory: normalizeLowMemory(turn.low_memory),
        // Why the rest of this answer did not arrive, for the line under it.
        restMissing: normalizeRestMissing(turn.rest_missing),
        // How it ended, so a reopened chat still says "Stopped" under a stopped answer.
        outcome: turn.outcome,
        // The choice buttons saved with the answer, read through the same check the live status goes
        // through. Without this a reload would drop them while the answer came back.
        strategyGuideBranches: normalizeStrategyGuideBranches(turn.strategy_guide_branches) ?? undefined,
      });
      pendingQ = null;
    }
  }

  return {
    collapsed,
    // The pending question is pure display (the thread header while an answer is still owed),
    // so the friendly caption wins here outright.
    pendingQuestion: pendingQ ? (pendingQ.display_text || "").trim() || pendingQ.text : null,
    pendingPictures: pendingQ?.attachment_refs?.length ?? 0,
  };
}

/**
 * Whether the newest saved answer is a finished one. A stopped partial answer and a saved error are
 * kept as turns too, marked by the back end (`outcome`), and neither is something to rate or retry
 * as if it were an answer. A turn saved before the mark existed has none, so it counts as finished.
 */
export function newestSavedAnswerIsFinished(turns: ChatSlotTurn[]): boolean {
  for (let i = turns.length - 1; i >= 0; i--) {
    const turn = turns[i]!;
    if (turn.role === "assistant") return !turn.outcome;
  }
  return true;
}

/**
 * "strategy" for an answer 0.6.0 gave in Strategy. It saved no field for the mode, but the "Spoiler likelihood" lines of
 * Show details, saved with every answer of the AI, name it. Without this its half-ticked list is not drawn after the update.
 */
function strategyBy060(turn: AskThreadCollapsedTurn): "strategy" | undefined {
  const chips = turn.transparency?.context_chips ?? [];
  const said = chips.some((chip) => chip.id === "spoiler_risk" && chip.body?.bullets?.includes("Ask mode: strategy"));
  return said ? "strategy" : undefined;
}

/**
 * A saved question and answer, read back as the "last exchange" the reply row is drawn from.
 *
 * A chat opened from disk has no exchange of its own -- the live one is only set when an answer
 * lands in this session -- so without this its newest answer would come up without the Helpful row.
 * The screen hands this to that row when a chat is opened.
 *
 * `question` is the raw saved question, not the friendly caption: Retry re-asks what was really
 * asked, and the flush at the next Ask matches the turn already in the thread by that text. What
 * the saved turn does not record -- the model -- is left off; the
 * chips fall back to the mode the panel is in. Gives nothing for a blank answer or the back end's
 * own stop placeholder, which is a status and not an answer to rate.
 */
export function lastExchangeFromSavedTurn(
  turn: AskThreadCollapsedTurn | undefined | null
): LastExchangeSnapshot | null {
  if (!turn || isStopNoticeResponse(turn.answer)) return null;
  return {
    question: turn.question,
    answer: turn.answer,
    originalQuestion: turn.question,
    attachments: turn.attachments,
    appName: turn.appName || undefined,
    askedEntity: turn.askedEntity || undefined,
    spoilerConsentEffective: turn.spoilerConsentEffective === true,
    reasoning: turn.reasoning,
    answerId: turn.answerId,
    way: turn.way,
    // The mode Auto picked for this answer: under Auto the screen decides about
    // the Strategy list and choice buttons from the answer's own mode, and a chat opened from disk has
    // only this saved pick to say it. An answer whose mode was picked by hand carries none.
    askMode: turn.autoPick?.mode ?? strategyBy060(turn),
    // The newest answer's choice buttons, which the screen keeps beside the exchange, not in it; the
    // restore moves them there (useAskSessionSnapshotActions). Absent when the answer had none.
    strategyGuideBranches: turn.strategyGuideBranches,
  };
}
