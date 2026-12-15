/**
 * Title: Which model the next text question will use
 *
 * Purpose: The one model in the AI models box whose star is full. It is worked out the way the back end picks
 * (`resolve_ask_model_routing` in ollama_ask_extras.py): the saved order, without the models that are not installed on
 * the computer that answers, without the big ones while they are switched off, and without those the licence setting
 * passes over; the first one left. With no saved order the automatic one is used. When nothing in a saved order can be
 * used, the other installed models come next, the ones bonsAI tries last at the end.
 *
 * Used for: PullModelsModal.tsx.
 *
 * Solves: the star used to show the first SAVED name, so after that model was removed no star was full while another
 * model was number 1 and answered (Deck, 2026-12-15, plan111-P111-GM-MODEL-SWITCH-01-d1fb-star-after-rm.png).
 *
 * Does not: read or save anything, or look at pictures: the star is about a text question whichever order is shown.
 */
import type { PullModelEntry } from "../pullModelCatalog";
import { isEmbeddingOnlyTag } from "../pullModelCatalog";
import type { ModelPolicyTierId } from "../modelPolicy";
import { isDeprioritizedOllamaTag } from "../deprioritizedModels";
import { buildPickerOrder, isHighVramTag } from "../modelRoutingOrder";
import { licenceLevelUsesName } from "./communityCopy";
import { entryMatchesLicenceTier } from "./pullModelFilters";

export type NextAskSettings = {
  savedOrder: readonly string[];
  installed: Iterable<string>;
  tier: ModelPolicyTierId;
  allowBig: boolean;
  catalog: readonly PullModelEntry[];
};

const licenceUses = (a: NextAskSettings, tag: string): boolean => {
  const entry = a.catalog.find((e) => e.tag === tag || `${e.tag}:latest` === tag);
  return entry ? entryMatchesLicenceTier(entry, a.tier) : licenceLevelUsesName(tag, a.tier);
};

/** Why Ask would not use `tag` though it is first in the order ("missing": not on the computer the AI runs on), or null when it would. */
export function whyAskPassesOver(tag: string, a: NextAskSettings): "missing" | "licence" | "big" | null {
  if (nextAskModel({ ...a, savedOrder: [tag, ...a.savedOrder] }) === tag) return null;
  if (![...a.installed].includes(tag)) return "missing";
  return licenceUses(a, tag) ? "big" : "licence";
}

/** In: the saved text order, the names installed where the AI runs, and the two settings that pass a model over. Out: the name, or null when none can answer. */
export function nextAskModel(a: NextAskSettings): string | null {
  const installed = [...a.installed].filter((t) => t && !isEmbeddingOnlyTag(t));
  const allowed = (tag: string) => licenceUses(a, tag);
  const chain = a.savedOrder.length ? a.savedOrder.filter((t) => installed.includes(t)) : buildPickerOrder("text", installed, []);
  // The back end goes by name here, not by size: it has no sizes when it picks.
  const tried = chain.filter((t) => a.allowBig || !isHighVramTag(t));
  const first = tried.find(allowed);
  if (first) return first;
  const others = installed.filter((t) => !tried.includes(t));
  return others.filter((t) => !isDeprioritizedOllamaTag(t)).concat(others.filter(isDeprioritizedOllamaTag)).find(allowed) ?? null;
}
