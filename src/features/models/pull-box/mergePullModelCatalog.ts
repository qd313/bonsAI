/**
 * Title: Small helpers for the Pull Models list of tags
 *
 * Purpose: The small checks the Pull Models screen shares: the list of tags in the built-in
 * model list, whether one tag is in that list, and whether a typed-in model name is shaped
 * like a real one, with the plain words for each way it can fail. (This file once also laid a
 * downloaded update over the built-in list; that download is gone, so the built-in list is now
 * the only list.)
 *
 * Used for: the Pull Models screen's list of downloadable models, its typed-name field and the
 * code that pulls a typed-in model.
 *
 * Solves: one place for the tag checks, so the screen and its hooks agree on what counts as a
 * model in the list and what counts as a plausible typed name.
 *
 * Does not: fetch anything, or know whether a model exists. Only the back end can look that up
 * (`partition_pull_tags_by_registry`).
 *
 * Gotchas:
 *   - `pullTagProblem()` only checks that a typed-in model name is shaped like a real one and
 *     points at a site bonsAI downloads from. It is the back end's own rule
 *     (`pull_tag_problem` in `ollama_catalog_service.py`) written a second time: the patterns,
 *     the two sites, the words and a long list of good and hostile names are in
 *     `tests/contracts/pull-tag-shape.json`, which a test on each side reads. It cannot tell
 *     whether that model actually exists; only the back end can look that up.
 *   - A community copy is a name with a slash (`someone/model:tag`, or `hf.co/someone/model:tag`).
 *     The shape rule must keep refusing anything that is not a model name: spaces, shell
 *     characters, `..`, a web address, `user@`, a port, a query or fragment, and any site but
 *     the ones in `PULL_TAG_ALLOWED_HOSTS`.
 */
import type { PullModelEntry } from "../pullModelCatalog";

/** Ollama's own library: lower-case letters, digits, . _ - and an optional :tag (the same pattern as the back end's). */
const BARE_RE = /^[a-z0-9][a-z0-9._-]{0,63}(:[a-z0-9._-]{1,32})?$/;
/** A part (owner or model) of a community copy's name, its tag, and the site in front of it. */
const COPY_PART_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const COPY_TAG_RE = /^[A-Za-z0-9._-]{1,32}$/;
const COPY_HOST_RE = /^[A-Za-z0-9][A-Za-z0-9.-]{0,62}$/;
export const MAX_PULL_TAG_LENGTH = 96;

/** The only sites a model name may point at, besides no site (Ollama's own library). Same list as the back end's. */
export const PULL_TAG_ALLOWED_HOSTS: readonly string[] = ["hf.co", "huggingface.co"];

export type PullTagProblem = "empty" | "length" | "address" | "dots" | "parts" | "host" | "characters";

/** What the name box says when a name is refused, in the words the back end uses for the same refusal. */
export const PULL_TAG_PROBLEM_TEXT: Record<Exclude<PullTagProblem, "empty">, string> = {
  length: `That name is too long. Use ${MAX_PULL_TAG_LENGTH} letters or fewer.`,
  address: "That is a web address, not a model name. Type only the name, like someone/model:tag.",
  dots: "Two dots in a row are not a model name. Take one out.",
  parts: "A name has at most three parts: site/owner/model, then an optional :tag. Take a part out.",
  host: `bonsAI downloads only from Ollama's own library, ${PULL_TAG_ALLOWED_HOSTS.join(" and ")}. Take the site name off the front, or use one of those two.`,
  characters: "That is not a model name. Use letters, digits, . _ - with / between parts and an optional :tag.",
};

/** "" when the name is one bonsAI may download; otherwise why not. The back end's `pull_tag_problem`, step for step. */
export function pullTagProblem(tag: string): PullTagProblem | "" {
  const t = tag.trim();
  if (!t) return "empty";
  if (t.length > MAX_PULL_TAG_LENGTH) return "length";
  if (t.includes("://")) return "address";
  if (t.includes("..")) return "dots";
  if (!t.includes("/")) return BARE_RE.test(t) ? "" : "characters";
  const parts = t.split("/");
  if (parts.length > 3) return "parts";
  if (parts.some((part) => part === "")) return "characters";
  if (parts.length === 3) {
    const host = parts[0]!;
    if (!COPY_HOST_RE.test(host) || !PULL_TAG_ALLOWED_HOSTS.includes(host.toLowerCase())) return "host";
  }
  const owner = parts[parts.length - 2]!;
  const last = parts[parts.length - 1]!;
  const colon = last.indexOf(":");
  const name = colon < 0 ? last : last.slice(0, colon);
  if (!COPY_PART_RE.test(owner) || !COPY_PART_RE.test(name)) return "characters";
  if (colon >= 0 && !COPY_TAG_RE.test(last.slice(colon + 1))) return "characters";
  return "";
}

/** The site in front of a name that passed `pullTagProblem` (lower case), or "" for a name on Ollama's own site. */
export function pullTagHost(tag: string): string {
  const parts = tag.trim().split("/");
  return parts.length === 3 ? parts[0]!.toLowerCase() : "";
}

export function getCatalogTags(catalog: readonly PullModelEntry[]): string[] {
  return catalog.map((e) => e.tag);
}

export function isCatalogModelTagInList(catalog: readonly PullModelEntry[], tag: string): boolean {
  return catalog.some((e) => e.tag === tag);
}

/**
 * Same shape check the backend runs (`pull_tag_problem` / `is_valid_ollama_pull_tag` in
 * `ollama_catalog_service.py`) so a typed custom tag can be sanity-checked before the round trip.
 * This only rules out something that could never be a model name bonsAI downloads (bad characters,
 * empty, too long, a site that is not allowed) — whether the tag actually exists is a registry lookup
 * the backend still owns (`partition_pull_tags_by_registry`), not something the frontend can know.
 */
export function isPlausibleOllamaPullTag(tag: string): boolean {
  return pullTagProblem(tag) === "";
}
