/**
 * Title: Which model the next text question will use
 *
 * Purpose: The one model in the AI models box whose star is full. It is worked out the way the back end picks
 * (`resolve_ask_model_routing` in ollama_ask_extras.py): the saved order, without the models that are not installed on
 * the computer that answers, without the big ones while they are switched off, and without those the licence setting
 * passes over; the first one left. With no saved order the automatic one is used. When nothing in a saved order can be
 * used, the other installed models come next, the ones bonsAI tries last at the end.
 *
 * Also why a model's star cannot be used with the AI on a PC (`whyStarIsOff`): the words under its name.
 *
 * Used for: PullModelsModal.tsx.
 *
 * Solves: the star follows the model that answers, not the first SAVED name: with the saved name, once that model was
 * removed no star would be full while another model was number 1 and answered.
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

/**
 * Why the star of an installed Deck model cannot be used, in the words that stand under its name, or null when it can.
 * Only a PC that sent its list can lack a model: one that is off or still being asked is never said to lack it, and with
 * no address typed in no PC was asked at all.
 * In: Ollama's own name for the model, how far the PC's list is (null with the AI on this Deck) and the models on that
 * list that can answer.
 */
export function whyStarIsOff(tag: string, pcList: "loading" | "ready" | "refused" | "noAddress" | null, onPc: readonly string[]): string | null {
  if (pcList === null || onPc.includes(tag)) return null;
  return { loading: "Checking the PC…", refused: "PC did not answer", noAddress: "No PC address", ready: "Not on the PC" }[pcList];
}

/** Words for a model bonsAI does not know, in the list and in the notice when its star is pressed. */
export const UNKNOWN_NOT_USED = "Not used. Allow it under Advanced.";
const UNKNOWN_ALLOWED = "Allowed. bonsAI does not know it.";

/**
 * What stands in the "Good for" place of an installed model bonsAI does not know (nothing else is known to say there).
 * Null for a model that some licence level below "Any installed model" uses, and for a note-search model, which never answers.
 */
export function unknownModelWords(tag: string, tier: ModelPolicyTierId): string | null {
  if (isEmbeddingOnlyTag(tag) || licenceLevelUsesName(tag, "open_weight")) return null;
  return tier === "non_foss" ? UNKNOWN_ALLOWED : UNKNOWN_NOT_USED;
}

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
