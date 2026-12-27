/**
 * Title: The three model policy tiers
 *
 * Purpose: bonsAI limits which AI models it will fall back to, controlled by
 * two switches of the AI models box: "Open source only" on (the safe default), off ("Also
 * open-weight models"), and, under Advanced, "Use models bonsAI does not know" ("Any installed
 * model"). This file holds the three tier ids,
 * their on-screen labels, and the paragraph shown under a reply explaining
 * what kind of model answered it and what that license class means.
 *
 * Used for: the tier panel in Permissions, and the small disclosure line
 * shown under a reply when the model that answered was not open source.
 *
 * Solves: the tier panel, the short intro text shown on two different tabs,
 * and the disclosure line under a reply all need to agree on what the three
 * tiers are called and what each one promises — this is the one place that
 * wording is written.
 *
 * Does not: decide which license class a given Ollama tag actually belongs
 * to. That classification (foss / open_weight / non_foss / unknown) is
 * worked out on the computer or Deck running the AI, in
 * `py_modules/backend/ollama/model_policy.py`; this file only turns
 * whichever class comes back into words for the screen.
 */
const GITHUB_REPO_BASE = "https://github.com/qd313/bonsAI";

/**
 * The user guide's "AI models and licences" section on GitHub. The model policy table is there, not in the README.
 */
export const MODEL_POLICY_README_URL = `${GITHUB_REPO_BASE}/blob/main/docs/guide.md#ai-models-and-licences`;

type ModelSourceClass = "foss" | "open_weight" | "non_foss" | "unknown";

export type ModelPolicyTierId = "open_source_only" | "open_weight" | "non_foss";

export type ModelPolicyDisclosurePayload = {
  model: string;
  source_class: ModelSourceClass;
  read_more_anchor: string;
};

export const DEFAULT_MODEL_POLICY_TIER: ModelPolicyTierId = "open_source_only";

export function normalizeModelPolicyTier(value: unknown): ModelPolicyTierId {
  if (value === "open_source_only" || value === "open_weight" || value === "non_foss") {
    return value;
  }
  return DEFAULT_MODEL_POLICY_TIER;
}

export function normalizeModelPolicyNonFossUnlocked(value: unknown): boolean {
  return value === true;
}

/** Plain-language tier labels for AI tab / AI models hub. */
export const MODEL_POLICY_TIER_LABELS_PLAIN: Record<ModelPolicyTierId, string> = {
  open_source_only: "Open source only",
  open_weight: "Also open-weight models",
  non_foss: "Any installed model",
};

/**
 * The help line under the AI models button. "Recommended" stands here because the button has no room for it
 * (board 24, tab 5), and only for the level it is true of; the other two levels have no help line.
 */
export const MODEL_POLICY_TIER_HELP: Partial<Record<ModelPolicyTierId, string>> = {
  open_source_only: "Recommended. Uses only models with an open-source license.",
};

/** The line at the top of the Advanced page. No level numbers: a person only sees the switches. */
export const MODEL_POLICY_SETTINGS_INTRO =
  "“Open source only” uses only models with an open-source license (Apache 2.0 or MIT). Turned off, bonsAI also uses models with their maker's own license. These switches only change which models bonsAI tries, not what is installed.";
