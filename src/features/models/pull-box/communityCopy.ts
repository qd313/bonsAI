/**
 * Title: Community copies in the AI models list
 *
 * Purpose: A community copy is a model whose name has a part before the slash (someone/qwen3:8b, or with a site in
 * front, hf.co/someone/qwen3-4b-gguf). bonsAI never counts one as open source, so "Open source only" passes it over; from
 * "Also try open-weight models" up it is used when its name belongs to a model family the licence list knows, and only
 * with "Any installed model" (the Advanced switch "Use models bonsAI does not know") when it does not. This file works out, from the name and the licence level, whether a copy
 * is passed over and the plain words that say so: the line under the name box, and the sentence under the list.
 *
 * Used for: PullModelsModal.tsx (the "Community copy" tag, the dimmed row, the words under the list),
 * PullModelsCustomTagEntry.tsx (the line under the name box), PullModelLicenceSlot.tsx (the tag's own word).
 *
 * Solves: The list showed an installed copy with no tag and no hint, and a person could not tell why a question never used
 * it. The family lists here are the back end's (`_FOSS_FAMILY_PREFIXES`, `_OPEN_WEIGHT_FAMILY_PREFIXES` in
 * `model_policy.py`), kept for the screen's use; tests/contracts/community-copy-levels.json holds them and a list of names
 * with the answer at each level, and a test on each side reads it.
 *
 * Does not: decide which model answers (the back end does, with `filter_model_list`), or check where a name may be
 * downloaded from (mergePullModelCatalog.ts does).
 */
import type { ModelPolicyTierId } from "../modelPolicy";

const FOSS_FAMILIES = [
  "qwen", "qwen2", "qwen2.5", "qwen3", "qwen3.5", "llava", "phi", "phi3", "tinyllama", "openchat", "gemma4", "granite", "gpt-oss",
] as const;
const OPEN_WEIGHT_FAMILIES = [
  "llama", "llama2", "llama3", "llama3.2", "gemma", "gemma2", "gemma3", "mistral", "mixtral", "codellama", "deepseek", "internvl",
  "internlm", "yi", "solar", "nous-hermes", "dolphin", "vicuna", "orca-mini", "lfm", "liquid",
] as const;

/**
 * Tags with an open-source licence whose family is on neither list, or is on the open-weight one: `_OPEN_LICENCE_EXACT_TAGS`
 * in model_policy.py. Without them the list would call such a model unknown while Ask uses it.
 */
const OPEN_LICENCE_EXACT_TAGS = ["mistral:7b", "deepseek-r1:1.5b", "deepseek-r1:7b", "smollm2:1.7b", "moondream", "moondream:latest", "moondream:1.8b"];

/** The word on the tag in the list. */
export const COMMUNITY_COPY_PILL = "Community copy";

/** "known": its family is on the licence list (used from the middle level up). "unknown": it is not (top level only). */
export type CommunityCopyKind = "known" | "unknown";

/** The family part of a name: lower case, after the last slash, before the colon. The back end's `_normalize_base_model`. */
function familyBase(tag: string): string {
  const last = tag.trim().toLowerCase().split("/").pop() ?? "";
  const colon = last.indexOf(":");
  return (colon < 0 ? last : last.slice(0, colon)).trim();
}

/** The back end's `_starts_family`: the family itself, or the family followed by one of : - . _ or a digit. */
function startsFamily(base: string, family: string): boolean {
  if (base === family) return true;
  if (!base.startsWith(family)) return false;
  return ":-._0123456789".includes(base.charAt(family.length));
}

/** Null for a name in Ollama's own library (no slash, or library/...); otherwise which kind of community copy it is. */
export function communityCopyKind(tag: string): CommunityCopyKind | null {
  const name = tag.trim().toLowerCase();
  if (!name.includes("/") || name.startsWith("library/")) return null;
  const base = familyBase(name);
  const listed = [...FOSS_FAMILIES, ...OPEN_WEIGHT_FAMILIES].some((family) => startsFamily(base, family));
  return listed ? "known" : "unknown";
}

/** True when the licence level does not use this copy: "Open source only" never does; the middle level uses a known family only. */
export function communityCopyPassedOver(kind: CommunityCopyKind, tier: ModelPolicyTierId): boolean {
  if (tier === "non_foss") return false;
  if (tier === "open_source_only") return true;
  return kind === "unknown";
}

/** Whether a licence level uses a model the list does not know, by its name alone: a community copy or a name typed by hand. */
export function licenceLevelUsesName(tag: string, tier: ModelPolicyTierId): boolean {
  const copy = communityCopyKind(tag);
  if (copy) return !communityCopyPassedOver(copy, tier);
  if (tier === "non_foss" || OPEN_LICENCE_EXACT_TAGS.includes(tag.trim().toLowerCase().replace(/^library\//, ""))) return true;
  const base = familyBase(tag);
  if (FOSS_FAMILIES.some((family) => startsFamily(base, family))) return true;
  return tier === "open_weight" && OPEN_WEIGHT_FAMILIES.some((family) => startsFamily(base, family));
}

/**
 * The line under the name box when a community copy is typed. bonsAI goes by the name only: it says
 * the name LOOKS LIKE a model it knows, never that it is one, and that it cannot check the model or its licence.
 */
export function communityCopyBoxLine(kind: CommunityCopyKind): string {
  return kind === "known"
    ? "Community copy. Its name looks like a model bonsAI knows, but bonsAI cannot check that it is that model or has that licence. “Open source only” passes it over."
    : "Community copy of a model bonsAI does not know. bonsAI cannot check what it is or what licence it has, and uses it only if you allow that under Advanced.";
}

/** The words under the list while a community copy is in it: not checked, the licence may differ, then which levels use it. */
export function communityCopyListNote(kind: CommunityCopyKind): string {
  const notChecked = "bonsAI does not check a community copy, and its licence may differ from the original model's.";
  return kind === "known"
    ? `${notChecked} “Open source only” passes it over. “Also try open-weight models” and “Any installed model” use it.`
    : `${notChecked} bonsAI does not know this model, and uses it only if you allow that under Advanced.`;
}
