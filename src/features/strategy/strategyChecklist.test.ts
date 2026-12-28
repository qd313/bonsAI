import { describe, expect, it } from "vitest";
import {
  mergeStrategyChecklistState,
  normalizeStrategyChecklist,
  normalizeStrategyChecklistStateFromSession,
  splitStrategyStepNeeds,
  strategyChecklistToSavePayload,
  strategyRouteCoveredIds,
} from "./strategyChecklist";

describe("strategyChecklist", () => {
  it("normalizes RPC checklist payload", () => {
    const p = normalizeStrategyChecklist({
      title: "Boss",
      items: [
        { id: "a", label: "Dodge" },
        { id: "b", label: "Heal" },
      ],
    });
    expect(p?.title).toBe("Boss");
    expect(p?.items).toHaveLength(2);
  });

  it("merges checked ids by label when ids change", () => {
    const prev = {
      title: "Old",
      items: [{ id: "1", label: "Equip boots" }],
      checkedIds: ["1"],
    };
    const merged = mergeStrategyChecklistState(prev, {
      title: "New",
      items: [
        { id: "boots", label: "Equip boots" },
        { id: "drain", label: "Drain room" },
      ],
    });
    expect(merged.checkedIds).toEqual(["boots"]);
  });
});

/** Word for word from lists the AI wrote, on the Deck and in this plan's test T6. */
describe("which ticks and shown steps come over to the next answer's list", () => {
  const after = (old: string, now: string, newId = "1") => {
    const list = (id: string, label: string) => ({ title: "T", items: [{ id, label }, { id: "9", label: "Something else again" }] });
    const { checkedIds, revealedIds } = mergeStrategyChecklistState({ ...list("1", old), checkedIds: ["1"], revealedIds: ["1"] }, list(newId, now));
    return { checkedIds, revealedIds };
  };
  const NONE = { checkedIds: [], revealedIds: [] };

  it.each([
    ["Dodge the slam", "Attack from above"],
    ["Master the initial attack patterns", "Time attacks during recovery phases"],
    ["Use the environment to break the conversion gel pipe", "Use the Gel to break the conversion gel pipe"],
    ["Dodge to the left", "Dodge to the right"],
    ["Attack from above", "Do not attack from above"],
    ["Heal before the dash", "Heal after the dash"],
    ["\u2192", "\u2190"],
  ])("the same number with other words is another step: %s / %s", (old, now) => {
    expect(after(old, now)).toEqual(NONE);
  });

  it.each([
    ["Dash through the shockwave", "Dash through his shockwave"],
    ["Target the belly for extra damage", "Target its belly for extra damage"],
    ["Use blood punch when the shield is down", "Use the blood punch when the shield is down."],
    ["Sidestep Asterius's long charge", "sidestep Asterius\u2019s long charge"],
    ["\u8eb2\u907f\u51b2\u51fb\u6ce2", "\u8eb2\u907f\u51b2\u51fb\u6ce2"],
  ])("the same step, a little word or a mark apart, under any number: %s / %s", (old, now) => {
    expect(after(old, now)).toEqual({ checkedIds: ["1"], revealedIds: ["1"] });
    expect(after(old, now, "4")).toEqual({ checkedIds: ["4"], revealedIds: ["4"] });
  });

  it("a very long step keeps its tick when the panel is opened again: the file keeps its first 200 letters", () => {
    const long = "Wait for the big eye to turn red and then shoot it ".repeat(6).trim();
    expect(after(long.slice(0, 200), long).checkedIds).toEqual(["1"]);
  });
});

/** Plan 98, H: the route covers every step further on than the person has got. */
describe("which route steps are covered", () => {
  const FIVE = ["1", "2", "3", "4", "5"].map((id) => ({ id, label: `Step ${id} words` }));
  const covered = (checkedIds: string[], revealed: string[] = [], items = FIVE) =>
    [...strategyRouteCoveredIds({ items, checkedIds }, revealed)].sort();

  it("a fresh five-step list opens step 1 and covers 2 to 5", () => {
    expect(covered([])).toEqual(["2", "3", "4", "5"]);
  });

  it("ticking step 1 opens step 2, and only step 2", () => {
    expect(covered(["1"])).toEqual(["3", "4", "5"]);
  });

  it("a step uncovered by hand is open, and the one after it stays covered until it is ticked", () => {
    expect(covered([], ["2"])).toEqual(["3", "4", "5"]);
    expect(covered(["2"], ["2"])).toEqual(["4", "5"]);
  });

  it("a ticked step is open even with the step before it unticked", () => {
    expect(covered(["4"])).toEqual(["2", "3"]);
  });

  it("a list shorter than three steps has no covers", () => {
    expect(covered([], [], FIVE.slice(0, 2))).toEqual([]);
    expect(covered([], [], FIVE.slice(0, 3))).toEqual(["2", "3"]);
  });
});

/** Plan 98, H: the "what you need" line is drawn only when a step's own words carry one. */
describe("a step's own 'Needs:' words", () => {
  it("splits the step's words from what it needs", () => {
    expect(splitStrategyStepNeeds("Beat the False Knight. Needs: the City Crest")).toEqual({
      text: "Beat the False Knight.",
      needs: "the City Crest",
    });
    expect(splitStrategyStepNeeds("Open the gate (needs: City Crest)")).toEqual({
      text: "Open the gate",
      needs: "City Crest",
    });
    expect(splitStrategyStepNeeds("Cross the acid — Needs: Isma's Tear.")).toEqual({
      text: "Cross the acid",
      needs: "Isma's Tear",
    });
  });

  it("leaves a step without one alone", () => {
    expect(splitStrategyStepNeeds("Drop down the well")).toEqual({ text: "Drop down the well", needs: null });
    expect(splitStrategyStepNeeds("This needs patience")).toEqual({ text: "This needs patience", needs: null });
  });

  it("leaves the words whole when nothing comes before or after 'Needs:'", () => {
    expect(splitStrategyStepNeeds("Needs: a key")).toEqual({ text: "Needs: a key", needs: null });
    expect(splitStrategyStepNeeds("Get there. Needs:")).toEqual({ text: "Get there. Needs:", needs: null });
  });
});

describe("the route's hand-shown steps travel with the checklist state (plan 100, lane R)", () => {
  const FIVE = [1, 2, 3, 4, 5].map((n) => ({ id: String(n), label: `Step number ${n}` }));
  const saved = (extra: Record<string, unknown>) => ({ app_id: "367520", title: "To the first boss", items: FIVE, ...extra });

  it("a load whose entry has a revealed list gives it back on the state", () => {
    expect(normalizeStrategyChecklistStateFromSession(saved({ checked_ids: ["1"], revealed: ["3"] }))?.revealedIds).toEqual(["3"]);
  });

  it("a load whose entry has no revealed list gives none, so every later step is covered", () => {
    const state = normalizeStrategyChecklistStateFromSession(saved({ checked_ids: [] }))!;
    expect(state.revealedIds ?? []).toEqual([]);
    expect([...strategyRouteCoveredIds(state, state.revealedIds ?? [])].sort()).toEqual(["2", "3", "4", "5"]);
  });

  it("a load keeps only real step ids, once each", () => {
    expect(normalizeStrategyChecklistStateFromSession(saved({ revealed: ["3", "3", "99", 7] }))?.revealedIds).toEqual(["3"]);
  });

  it("the save payload carries the shown steps beside the ticks", () => {
    const state = { title: "T", items: FIVE, checkedIds: ["1"], revealedIds: ["3"], appId: "367520" };
    expect(strategyChecklistToSavePayload(state)).toMatchObject({ checked_ids: ["1"], revealed: ["3"] });
    expect(strategyChecklistToSavePayload({ ...state, revealedIds: undefined }).revealed).toEqual([]);
  });

  it("a revised list keeps a shown step only when the step still has the same words", () => {
    const prev = { title: "T", items: FIVE, checkedIds: [], revealedIds: ["3", "4"] };
    const incoming = { title: "T", items: FIVE.map((it) => (it.id === "4" ? { ...it, label: "Something else" } : it)) };
    expect(mergeStrategyChecklistState(prev, incoming).revealedIds).toEqual(["3"]);
    expect(mergeStrategyChecklistState(null, incoming).revealedIds).toEqual([]);
  });
});

describe("which chat and which answer a list came with (plan 117)", () => {
  const raw = { title: "T", items: [{ id: "1", label: "x" }, { id: "2", label: "y" }] };
  const linked = { chatSlotId: "c1", turnId: "a1" };

  it("takes the link from the finished status, only when both ids are there", () => {
    expect(normalizeStrategyChecklist(raw, { chat_slot_id: "c1", turn_id: "a1" })).toMatchObject(linked);
    for (const half of [{ chat_slot_id: "c1" }, { turn_id: "a1" }, { chat_slot_id: "c1", turn_id: null }]) {
      expect(normalizeStrategyChecklist(raw, half)).toEqual(raw);
    }
  });

  it("a saved entry without a link loads with none, and is saved as it always was", () => {
    const state = normalizeStrategyChecklistStateFromSession(raw)!;
    expect(state.chatSlotId).toBeUndefined();
    expect(state.turnId).toBeUndefined();
    expect(Object.keys(strategyChecklistToSavePayload(state)).sort()).toEqual(
      ["app_id", "app_name", "checked_ids", "items", "revealed", "title"],
    );
  });

  it("a saved link comes back and is saved again", () => {
    const state = normalizeStrategyChecklistStateFromSession({ ...raw, chat_slot_id: "c1", turn_id: "a1" })!;
    expect(state).toMatchObject(linked);
    expect(strategyChecklistToSavePayload(state)).toMatchObject({ chat_slot_id: "c1", turn_id: "a1" });
  });

  it("a new answer's list takes its own link and never keeps the old one", () => {
    const prev = { ...raw, checkedIds: ["1"], ...linked };
    expect(mergeStrategyChecklistState(prev, { ...raw, chatSlotId: "c2", turnId: "a2" })).toMatchObject({ turnId: "a2" });
    expect(mergeStrategyChecklistState(prev, raw).turnId).toBeUndefined();
  });
});

describe("a step whose boss's name was taken out", () => {
  const swapped = { id: "1", label: "Dodge this boss's dive", before: "Dodge the Soul Master's dive" };
  const named = { id: "2", label: "Dodge the Soul Master's dive" };
  const byTheAi = { id: "2", label: "Dodge this boss's dive" };
  const other = { id: "9", label: "Heal up" };
  const ticksAfter = (old: object[], now: object[]) => {
    const before = normalizeStrategyChecklistStateFromSession({ title: "Steps", items: old, checked_ids: ["1", "2"] })!;
    return mergeStrategyChecklistState(before, normalizeStrategyChecklist({ title: "Steps", items: now })!).checkedIds;
  };

  it("keeps its tick when the next answer names him, or stops naming him", () => {
    expect(ticksAfter([swapped, other], [other, named])).toEqual(["2"]);
    expect(ticksAfter([named, other], [other, swapped])).toEqual(["1"]);
    expect(ticksAfter([swapped, other], [other, swapped])).toEqual(["1"]);
  });

  it("keeps its tick when the AI repeats the words it was sent", () => {
    expect(ticksAfter([swapped, other], [other, byTheAi])).toEqual(["2"]);
  });

  it("gives no tick to a step about another boss that reads the same", () => {
    const hornet = { id: "3", label: swapped.label, before: "Dodge Hornet's dive" };
    expect(ticksAfter([swapped, hornet], [other, hornet])).toEqual([]);
    expect(ticksAfter([swapped, hornet], [other, byTheAi])).toEqual([]);
  });
});
