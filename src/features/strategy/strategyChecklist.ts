/**
 * Title: Turning a model's checklist into something the screen can trust
 *
 * Purpose: In Strategy mode, the model can hand back a checklist — a title and a list of steps —
 * instead of only prose, and the person can tick items off as they go. This file turns whatever
 * the back end sends for that checklist into a shape the screen can trust, keeps a person's
 * ticked-off items when the model sends a revised list of steps on the next reply (matching by
 * wording when the ids themselves changed), and builds the two request shapes that go back to
 * the back end: one for continuing the conversation, one for saving progress.
 *
 * Used for: `useBonsaiAskOrchestration`'s Strategy-mode checklist panel, and the
 * `start_background_game_ai` request that continues the conversation.
 *
 * Solves: without this, the checklist panel would have to trust whatever shape the back end
 * sends without checking it, and a revised list of steps would silently reset every ticked box,
 * since a step's id is not guaranteed to stay the same between replies.
 *
 * Does not: save checklist progress between sessions — see `strategyChecklistPersistence.ts` and
 * `useStrategyChecklistSession`.
 *
 * Gotchas:
 *   - A tick is carried across a revised list by the step's words alone, with case, marks and words
 *     like "the" and "his" ignored. The id says nothing: every list the model writes counts from 1.
 *     A step with other words is a new, unticked step.
 *   - A checklist with fewer than two usable steps, or no usable title, is rejected outright
 *     (`normalizeStrategyChecklist` returns `null`) rather than shown half-built.
 *   - The route look: a step further on than the person has got is drawn covered (a
 *     hatched dot and "Step N") until they tick the step before it or show it with A. Which steps are covered
 *     is worked out here (`strategyRouteCoveredIds`); the steps a person uncovered by hand are the
 *     state's `revealedIds`, saved in the back end with the ticks so Clear cache takes both.
 */
import type { StrategyChecklistPayload, StrategyChecklistState } from "../../types/bonsaiUi";

/** The chat and the answer a list came with, off a finished status or a saved list. Both or neither. */
function checklistLink(from: unknown): Pick<StrategyChecklistPayload, "chatSlotId" | "turnId"> {
  const o = (from ?? {}) as Record<string, unknown>;
  const chatSlotId = typeof o.chat_slot_id === "string" ? o.chat_slot_id.trim() : "";
  const turnId = typeof o.turn_id === "string" ? o.turn_id.trim() : "";
  return chatSlotId && turnId ? { chatSlotId, turnId } : {};
}

/**
 * Coerce RPC `strategy_checklist` into a typed payload or null. `link` is what names the chat and the answer:
 * the finished status for a new list; a saved list names them itself.
 */
export function normalizeStrategyChecklist(raw: unknown, link: unknown = raw): StrategyChecklistPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const title = o.title;
  if (typeof title !== "string" || !title.trim()) return null;
  const items = o.items;
  if (!Array.isArray(items)) return null;
  const out: StrategyChecklistPayload["items"] = [];
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const x = item as Record<string, unknown>;
    const id = typeof x.id === "string" ? x.id.trim() : "";
    const label = typeof x.label === "string" ? x.label.trim() : "";
    if (!label) continue;
    const before = typeof x.before === "string" ? x.before.trim() : "";
    out.push({ id: id || String(out.length + 1), label, ...(before ? { before } : {}) });
  }
  if (out.length < 2) return null;
  return { title: title.trim(), items: out, ...checklistLink(link) };
}

export function normalizeStrategyChecklistStateFromSession(raw: unknown): StrategyChecklistState | null {
  const base = normalizeStrategyChecklist(raw);
  if (!base) return null;
  const o = raw as Record<string, unknown>;
  const checkedRaw = o.checked_ids ?? o.checkedIds;
  const checkedIds: string[] = [];
  if (Array.isArray(checkedRaw)) {
    const valid = new Set(base.items.map((it) => it.id));
    for (const x of checkedRaw) {
      const id = String(x ?? "").trim();
      if (id && valid.has(id) && !checkedIds.includes(id)) checkedIds.push(id);
    }
  }
  const revealedRaw = o.revealed ?? o.revealedIds;
  const revealedIds: string[] = [];
  if (Array.isArray(revealedRaw)) {
    const valid = new Set(base.items.map((it) => it.id));
    for (const x of revealedRaw) {
      const id = String(x ?? "").trim();
      if (id && valid.has(id) && !revealedIds.includes(id)) revealedIds.push(id);
    }
  }
  return {
    ...base,
    checkedIds,
    revealedIds,
    appId: typeof o.app_id === "string" ? o.app_id : typeof o.appId === "string" ? o.appId : undefined,
    appName:
      typeof o.app_name === "string" ? o.app_name : typeof o.appName === "string" ? o.appName : undefined,
  };
}

/**
 * Whether a list came with another chat than the open one. There is one list per game, so another chat of the same game
 * may have left it: it is then not drawn here, and its ticks are not sent. Within its own chat a list stays, also under a
 * later answer that brought none. A list that names no chat (0.6.0 saved no names) is held back only under an answer about
 * another game: `newest` is the open chat's newest saved answer, left out while a newer one is not saved yet.
 */
export function checklistIsFromElsewhere(
  list: StrategyChecklistPayload & { appId?: string },
  slotId: string | null | undefined,
  newest?: { appId?: string },
): boolean {
  if (list.chatSlotId) return list.chatSlotId !== slotId;
  return newest?.appId !== undefined && newest.appId !== (list.appId ?? "");
}

/** Words that may change while the step stays the same. Never "not", "after" or "above": those make another step. */
const LITTLE_WORDS = new Set(["the", "a", "an", "his", "her", "its", "their", "your"]);
/** The saved file keeps this much of a step (MAX_LABEL_LEN in strategy_checklist_session_service.py). */
const SAVED_STEP_LETTERS = 200;

/** What two steps must have in common to be the same step: their words in order, without marks and little words. */
function stepWords(label: string): string {
  const plain = label.trim().slice(0, SAVED_STEP_LETTERS).toLowerCase();
  const words = plain.replace(/['\u2019]/g, "").match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  return words.filter((word) => !LITTLE_WORDS.has(word)).join(" ") || plain;
}

type StepOfAList = StrategyChecklistPayload["items"][number];

/** Whether no other step of the list shows the same words. */
function readsLikeNoOther(step: StepOfAList, list: readonly StepOfAList[]): boolean {
  return list.filter((it) => stepWords(it.label) === stepWords(step.label)).length === 1;
}

/**
 * The steps of `now` that are one of the `ids` steps of `before`. A boss's name that was taken out of a step ("this boss")
 * must not make it another one, so the words it had first are what is compared. When the AI wrote "this boss" itself, as
 * it read it in the list it was sent, there are none: then the words shown count, if one step only shows them.
 */
function stepsOfBoth(before: readonly StepOfAList[], ids: readonly string[], now: readonly StepOfAList[]): string[] {
  const isSame = (old: StepOfAList, it: StepOfAList) => {
    if (stepWords(old.before ?? old.label) === stepWords(it.before ?? it.label)) return true;
    if (Boolean(old.before) === Boolean(it.before) || stepWords(old.label) !== stepWords(it.label)) return false;
    return readsLikeNoOther(old, before) && readsLikeNoOther(it, now);
  };
  const theirs = before.filter((it) => ids.includes(it.id));
  return now.filter((it) => theirs.some((old) => isSame(old, it))).map((it) => it.id);
}

/**
 * The next answer's list, with the ticks and the shown steps of the list before it. They come over only to the same step,
 * told by its words (`stepWords`), never by its number: every list counts from 1. A step the AI worded anew loses its
 * tick, which is better than a tick nobody made. Nothing comes over from another chat's list.
 */
export function mergeStrategyChecklistState(
  before: StrategyChecklistState | null,
  incoming: StrategyChecklistPayload,
  ctx?: { appId?: string; appName?: string },
): StrategyChecklistState {
  const prev = before && incoming.chatSlotId && checklistIsFromElsewhere(before, incoming.chatSlotId) ? null : before;
  const checkedIds = stepsOfBoth(prev?.items ?? [], prev?.checkedIds ?? [], incoming.items);
  const revealedIds = stepsOfBoth(prev?.items ?? [], prev?.revealedIds ?? [], incoming.items);
  return {
    ...incoming,
    checkedIds,
    revealedIds,
    appId: ctx?.appId ?? prev?.appId,
    appName: ctx?.appName ?? prev?.appName,
  };
}

export function strategyChecklistToAskPayload(state: StrategyChecklistState | null) {
  if (!state) return undefined;
  return {
    title: state.title,
    items: state.items,
    checked_ids: state.checkedIds,
    app_id: state.appId ?? "",
    app_name: state.appName ?? "",
  };
}

export function strategyChecklistToSavePayload(state: StrategyChecklistState) {
  return {
    title: state.title,
    items: state.items,
    checked_ids: state.checkedIds,
    revealed: state.revealedIds ?? [],
    app_id: state.appId ?? "",
    app_name: state.appName ?? "",
    ...(state.chatSlotId && state.turnId ? { chat_slot_id: state.chatSlotId, turn_id: state.turnId } : {}),
  };
}

/** A list shorter than this draws every step open: with two steps there is nothing worth keeping back. */
const STRATEGY_ROUTE_MIN_STEPS_FOR_COVERS = 3;

/**
 * The steps drawn covered on the route. A step is open when it is the first, is ticked, follows a ticked
 * step, or was uncovered by hand (`revealedIds`); every other step is covered. A list shorter than
 * `STRATEGY_ROUTE_MIN_STEPS_FOR_COVERS` has no covers.
 */
export function strategyRouteCoveredIds(
  checklist: Pick<StrategyChecklistState, "items" | "checkedIds">,
  revealedIds: readonly string[],
): Set<string> {
  const covered = new Set<string>();
  if (checklist.items.length < STRATEGY_ROUTE_MIN_STEPS_FOR_COVERS) return covered;
  const ticked = new Set(checklist.checkedIds);
  const revealed = new Set(revealedIds);
  checklist.items.forEach((item, idx) => {
    const before = idx > 0 ? checklist.items[idx - 1] : undefined;
    const open = idx === 0 || ticked.has(item.id) || (before != null && ticked.has(before.id)) || revealed.has(item.id);
    if (!open) covered.add(item.id);
  });
  return covered;
}

/** "Needs:" with the separators the model writes before it ("Step. Needs: x", "Step (needs: x)", "Step — Needs: x"). */
const STEP_NEEDS_RE = /^(.*?)[\s(\u2013\u2014;,-]*\bneeds:\s*(.*?)[\s).]*$/i;

/**
 * A step's own "what you need" words, split from the step: "Beat him. Needs: the Crest" gives the step
 * "Beat him." and the need "the Crest". A step with no "Needs:", or nothing on either side of it, is
 * left whole with no need. The model is not asked for this line yet; it is drawn only when it writes one.
 */
export function splitStrategyStepNeeds(label: string): { text: string; needs: string | null } {
  const m = STEP_NEEDS_RE.exec(label.trim());
  const text = m?.[1]?.trim() ?? "";
  const needs = m?.[2]?.trim() ?? "";
  if (!m || !text || !needs) return { text: label.trim(), needs: null };
  return { text, needs };
}
