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
 *   - Ticked-off steps are carried across a revised list by two matches tried in order: the same
 *     step id if it is still used, and otherwise the same wording, compared with case and
 *     surrounding spaces ignored. A step whose wording and id both changed is treated as a new,
 *     unticked step — there is no way to tell at that point that it is meant to be the same step.
 *   - A checklist with fewer than two usable steps, or no usable title, is rejected outright
 *     (`normalizeStrategyChecklist` returns `null`) rather than shown half-built.
 *   - The route look: a step further on than the person has got is drawn covered (a
 *     hatched dot and "Step N") until they tick the step before it or show it with A. Which steps are covered
 *     is worked out here (`strategyRouteCoveredIds`); the steps a person uncovered by hand are the
 *     state's `revealedIds`, saved in the back end with the ticks so Clear cache takes both.
 */
import type { AskThreadCollapsedTurn, StrategyChecklistPayload, StrategyChecklistState } from "../../types/bonsaiUi";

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
  const out: { id: string; label: string }[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const x = item as Record<string, unknown>;
    const id = typeof x.id === "string" ? x.id.trim() : "";
    const label = typeof x.label === "string" ? x.label.trim() : "";
    if (!label) continue;
    out.push({ id: id || String(out.length + 1), label });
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
 * Whether a list came with another answer than the newest one of the open chat. There is one list per game, so it may be
 * another chat's, or an older answer's. Such a list is not drawn under the newest answer, and its ticks are not sent.
 *
 * In: the list, the open chat and its saved turns, and whether the newest answer is still to be read back as one of them.
 * Out: true only when the list names another chat or answer. One that names none (0.6.0 saved no names) is never held back.
 */
export function checklistIsOfAnotherAnswer(
  list: StrategyChecklistPayload,
  slotId: string | null | undefined,
  turns: readonly AskThreadCollapsedTurn[],
  newestIsLive: boolean,
): boolean {
  if (!list.chatSlotId || !list.turnId) return false;
  if (list.chatSlotId !== slotId) return true;
  if (newestIsLive) return turns.some((t) => t.answerId === list.turnId);
  const newest = turns[turns.length - 1]?.answerId;
  return Boolean(newest) && newest !== list.turnId;
}

/** Preserve user-checked steps when the model revises item ids on the next reply. */
export function mergeStrategyChecklistState(
  prev: StrategyChecklistState | null,
  incoming: StrategyChecklistPayload,
  ctx?: { appId?: string; appName?: string },
): StrategyChecklistState {
  const prevChecked = new Set(prev?.checkedIds ?? []);
  const prevById = new Map((prev?.items ?? []).map((it) => [it.id, it.label.trim().toLowerCase()]));
  const checkedIds: string[] = [];
  for (const item of incoming.items) {
    if (prevChecked.has(item.id)) {
      checkedIds.push(item.id);
      continue;
    }
    const norm = item.label.trim().toLowerCase();
    for (const [pid, plab] of prevById.entries()) {
      if (plab === norm && prevChecked.has(pid)) {
        checkedIds.push(item.id);
        break;
      }
    }
  }
  // A shown step stays shown only while it keeps its id and its words; a new question writes new words.
  const prevWords = new Map((prev?.items ?? []).map((it) => [it.id, it.label.trim().toLowerCase()]));
  const prevRevealed = new Set(prev?.revealedIds ?? []);
  const revealedIds = incoming.items
    .filter((it) => prevRevealed.has(it.id) && prevWords.get(it.id) === it.label.trim().toLowerCase())
    .map((it) => it.id);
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
