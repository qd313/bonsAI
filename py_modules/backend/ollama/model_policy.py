"""Title: Which AI models you are allowed to use, by how open they are

Purpose: The Model policy setting lets you choose how open-source an AI model has to be
before the plugin will use it: only fully open-source models, open-source plus models
whose weights are published under looser terms, or (once you flip an extra unlock) almost
anything installed. This file is what sorts a model's name into one of those groups by
matching it against known name families -- the Qwen 3 and Gemma 4 families read as fully
open-source, the Llama and older Gemma families as the looser "open weight" kind, and so on --
and then narrows
the list of models the plugin is willing to try down to whatever your chosen setting
allows.
Used for: The moment an Ask actually needs to pick which installed model to answer with,
and keeping the Model policy setting itself internally consistent (the strictest unlock
option cannot be on while a looser tier is chosen, and vice versa).
Solves: One shared, named list of which model families count as which kind of open, so
that decision is not made slightly differently in Settings and at Ask time.
Licence facts (read from each model's Ollama page and its maker's model card on 2026-09-29): a
few Qwen sizes, one LLaVA size and the old Vicuna / orca-mini models are NOT under an
open-source licence even though their family mostly is, so those are listed by name below.
Does not: Give legal advice about any model's licence, or actually stop a model from
running anywhere else -- this only decides which models the plugin itself will offer to
use.
"""

from __future__ import annotations

from typing import Final, Literal

ModelSourceClass = Literal["foss", "open_weight", "non_foss", "unknown"]

DEFAULT_MODEL_POLICY_TIER: Final[str] = "open_source_only"
_VALID_TIERS: frozenset[str] = frozenset(("open_source_only", "open_weight", "non_foss"))

# Sizes whose licence is NOT the family's open-source one (family base -> tag sizes). Sources,
# all read 2026-09-29: Qwen2.5 3B/72B = Qwen Research / Qwen licence (ollama.com/library/qwen2.5
# and the Qwen/Qwen2.5-3B-Instruct, -72B-Instruct, Qwen2.5-Coder-3B-Instruct and
# Qwen2.5-VL-3B/72B-Instruct cards); Qwen2 72B = Tongyi Qianwen licence (ollama.com/library/qwen2);
# LLaVA 13b = Llama 2 community licence (ollama.com/library/llava:13b). llava:7b/34b ship Apache 2.0.
_SIZE_LIMITED_LICENCE: Final[dict[str, tuple[str, ...]]] = {
    "qwen2.5": ("3b", "72b"),
    "qwen2.5-coder": ("3b",),
    "qwen2.5vl": ("3b", "72b"),
    "qwen2": ("72b",),
    "llava": ("13b",),
}

# Whole families (any tag) that are not open-source: the first Qwen generation (Tongyi Qianwen
# licences on every size, ollama.com/library/qwen) and llava-llama3 (a Llama 3 fine-tune).
_LIMITED_LICENCE_FAMILIES: Final[frozenset[str]] = frozenset(("qwen", "llava-llama3"))

# Sizes the plugin once kept in Tier 1 although Qwen's own cards give them the Qwen Research licence
# (2026-09-29, plan 77 helper D: "labels only, never change what gets picked"). It is empty now: both
# left on 2026-10-13 (plan 93, the maintainer's calls). qwen2.5vl:3b was the old starter model;
# qwen2.5:3b was the second text fallback. Each is classed by its licence like any other research-only
# model, so "Open source only" no longer offers or tries them. Kept as a name so a size could be put back
# on purpose, with a reason written here.
KEPT_IN_TIER_1_PENDING_CALL: Final[frozenset[tuple[str, str]]] = frozenset()

# Exact tags that carry an open-source licence inside a family the name rules class as open weight or leave
# unknown (a whole Mistral or DeepSeek family is NOT open: other Mistral sizes use other licences, and DeepSeek's
# 8b and 70b distills are built on Llama). Each is checked before any family rule. Sources: the licence text on
# the tag's own Ollama page, read 2026-11-17 (listed in src/features/models/pullModelCatalog.sources.md).
_OPEN_LICENCE_EXACT_TAGS: Final[frozenset[str]] = frozenset((
    "mistral:7b",  # Apache 2.0: ollama.com/library/mistral:7b (licence blob 43070e2d4e53)
    "deepseek-r1:1.5b",  # MIT: ollama.com/library/deepseek-r1:1.5b (licence blob 6e4c38e1172f)
    "deepseek-r1:7b",  # MIT: ollama.com/library/deepseek-r1:7b
    "smollm2:1.7b",  # Apache 2.0: ollama.com/library/smollm2:1.7b (licence blob 58d1e17ffe51)
    "moondream",  # Apache 2.0: ollama.com/library/moondream:latest (licence blob c71d239df917); the bare name is :latest
    "moondream:latest",  # the same blob
    "moondream:1.8b",  # the same blob
))


def _is_open_licence_exact_tag(name: str) -> bool:
    """True for a tag in the exact-tag list above (case ignored; no tag given means none, not latest; the caller rules out names with a part before the slash)."""
    base, tag = _split_tag(name)
    return (f"{base}:{tag}" if tag else base) in _OPEN_LICENCE_EXACT_TAGS


def _normalize_base_model(name: str) -> str:
    """First path segment of Ollama model id (before `:`), after optional `repo/` prefix."""
    raw = (name or "").strip().lower()
    if not raw:
        return ""
    if "/" in raw:
        raw = raw.split("/")[-1]
    if ":" in raw:
        raw = raw.split(":", 1)[0]
    return raw.strip()


def _split_tag(name: str) -> tuple[str, str]:
    """(family base, tag) of an Ollama id, both lower-case; tag is '' when none is given."""
    raw = (name or "").strip().lower()
    if "/" in raw:
        raw = raw.split("/")[-1]
    base, _, tag = raw.partition(":")
    return base.strip(), tag.strip()


def _has_limited_licence(name: str) -> bool:
    """True for a model whose own licence is not open-source although its family mostly is."""
    base, tag = _split_tag(name)
    if base in _LIMITED_LICENCE_FAMILIES:
        return True
    for size in _SIZE_LIMITED_LICENCE.get(base, ()):
        if tag == size or tag.startswith(size + "-"):
            return (base, size) not in KEPT_IN_TIER_1_PENDING_CALL
    return False


def _starts_family(base: str, family: str) -> bool:
    """True if ``base`` is this Ollama family (e.g. qwen2.5, qwen3-vl, internvl3.5)."""
    if base == family:
        return True
    if not base.startswith(family):
        return False
    if len(base) == len(family):
        return True
    c = base[len(family)]
    return c in ":-._0123456789"


def _family_match(base: str, families: tuple[str, ...]) -> bool:
    return any(_starts_family(base, fam) for fam in families)


# The family lists the name rules read. A community copy (someone/qwen3:8b) of a family on either list is used from the
# middle level up; the Pull Models screen keeps the same two lists (communityCopy.ts) to tag and dim a copy, and
# tests/contracts/community-copy-levels.json holds them for both sides to check.
# Tier 1 — Apache/MIT/BSD-style families commonly used as FOSS-friendly defaults
_FOSS_FAMILY_PREFIXES: Final[tuple[str, ...]] = (
    "qwen",
    "qwen2",
    "qwen2.5",
    "qwen3",
    "qwen3.5",
    "llava",
    "phi",
    "phi3",
    "tinyllama",
    "openchat",
    # Gemma 4 moved to Apache 2.0 in April 2026 (workshop:planning/41-deck-model-survey.md);
    # only this generation -- gemma, gemma2 and gemma3 stay open-weight below.
    "gemma4",
    # Granite 4.2 ships under Apache 2.0 (workshop:data/model_bakeoff/roster.json).
    "granite",
    # gpt-oss is Apache 2.0 at both sizes (ollama.com/library/gpt-oss, openai/gpt-oss-20b card).
    "gpt-oss",
)

# Open-weight industry releases (custom terms; often called "open models")
_OPEN_WEIGHT_FAMILY_PREFIXES: Final[tuple[str, ...]] = (
    "llama",
    "llama2",
    "llama3",
    "llama3.2",
    "gemma",
    "gemma2",
    "gemma3",
    "mistral",
    "mixtral",
    "codellama",
    "deepseek",
    "internvl",
    "internlm",
    "yi",
    "solar",
    "nous-hermes",
    "dolphin",
    # Vicuna is fine-tuned from Llama 1 / Llama 2 (Llama licences, ollama.com/library/vicuna
    # and the lmsys cards); orca-mini is CC BY-NC-SA (original) or Llama 2 (v3), see
    # huggingface.co/pankajmathur.
    "vicuna",
    "orca-mini",
    # Liquid's LFM models: weights published under the LFM Open License, not an
    # OSI-approved licence (workshop:data/model_bakeoff/roster.json).
    "lfm",
    "liquid",
)


def classify_ollama_model_name(name: str) -> ModelSourceClass:
    """
    Map an Ollama model tag to a coarse source class.

    - foss: Families treated as Tier-1 open-source–aligned for routing (permissive community norms).
    - open_weight: Weights published for local use; licenses/training may differ from Tier 1.
    - non_foss: Proprietary or restrictive terms for local inference in our table.
    - unknown: Not listed — only allowed in Tier 3 with explicit unlock.

    A name with a part before the slash is a community copy and is never "foss". A copy of a family listed
    as foss or open_weight comes out open_weight (usable from Tier 2); a copy of any other name stays unknown.
    """
    base = _normalize_base_model(name)
    if not base:
        return "unknown"

    # Only Ollama's own library names (nothing before a slash) can be open source: anyone can publish
    # "someone/mistral:7b", and it is not the model the list was checked against.
    # ("library/mistral:7b" is the same thing written out in full, so that one prefix is allowed.)
    # A community copy of a family on the list below is not "open source" either, but it is not "unknown":
    # it is used from the middle level ("Also try open-weight models") up, as a copy of an open-weight family
    # already is (the maintainer's pick on mock-up board 6, tab 4, B, 2026-11-19; plan 107).
    own_library = "/" not in (name or "").strip().lower().removeprefix("library/")

    if own_library and _is_open_licence_exact_tag(name):
        return "foss"

    if _has_limited_licence(name):
        return "open_weight"

    if _family_match(base, _FOSS_FAMILY_PREFIXES):
        return "foss" if own_library else "open_weight"

    if _family_match(base, _OPEN_WEIGHT_FAMILY_PREFIXES):
        return "open_weight"

    # Explicit non-FOSS / commercial API mirrors in Ollama (extend as needed)
    non_foss_prefixes = (
        "claude",
        "command-r-plus",
    )
    if _family_match(base, non_foss_prefixes):
        return "non_foss"

    return "unknown"


def _allowed_classes_for_tier(tier: str, non_foss_unlocked: bool) -> frozenset[ModelSourceClass]:
    t = tier if tier in _VALID_TIERS else DEFAULT_MODEL_POLICY_TIER
    if t == "open_source_only":
        return frozenset(("foss",))
    if t == "open_weight":
        return frozenset(("foss", "open_weight"))
    # non_foss tier
    allowed: set[ModelSourceClass] = {"foss", "open_weight", "non_foss"}
    if non_foss_unlocked:
        allowed.add("unknown")
    return frozenset(allowed)


def filter_model_list(
    models: list[str],
    tier: str,
    non_foss_unlocked: bool,
) -> list[str]:
    """Keep only models permitted by the current policy tier."""
    allowed = _allowed_classes_for_tier(tier, non_foss_unlocked)
    out: list[str] = []
    for m in models:
        cls = classify_ollama_model_name(m)
        if cls in allowed:
            out.append(m)
    return out


def empty_filter_user_message(tier: str, non_foss_unlocked: bool, requires_vision: bool) -> str:
    """Actionable error when no models remain after filtering, in plain words (the levels are named as on screen)."""
    vision = "vision " if requires_vision else ""
    base = (
        f"No {vision}models in the fallback list fit your licence setting. "
        "Install a model it allows, or open Settings and choose a looser level (see “AI models and licences” in the guide). "
    )
    if tier == "open_source_only":
        return base + (
            "“Open source only” allows only models with an open-source licence, such as Qwen 3, Gemma 4, Granite and gpt-oss. "
            "“Also try open-weight models” adds models with their maker’s own licence, such as Llama, Gemma 3 and older, "
            "the Qwen sizes under Qwen’s own licence, and community copies, which bonsAI cannot check."
        )
    if tier == "open_weight":
        return base + (
            "“Also try open-weight models” allows open-source and open-weight models, and community copies of them. "
            "“Any installed model” can include other models if you turn on the switch for models bonsAI does not know."
        )
    if not non_foss_unlocked:
        return base + "Turn on the switch for models bonsAI does not know, in Settings, to try models outside the list."
    return base + "Add a matching model on your Ollama host or adjust Ask mode."


COMMUNITY_COPY_RATIONALE: Final[str] = "Community copy: bonsAI did not check who made it or its licence."


def _is_community_copy(name: str) -> bool:
    """True for a name with a part before the slash (not Ollama's own ``library/`` spelling)."""
    return "/" in (name or "").strip().lower().removeprefix("library/")


def disclosure_for_model(model_name: str) -> dict:
    """Structured disclosure for API/UI (single successful completion path).

    A community copy also carries a ``rationale``: the one short line the reply's model chip shows (bonsAI goes by the
    name only and does not vouch for who made the model or its licence). A model in Ollama's own library has none.
    """
    cls = classify_ollama_model_name(model_name)
    out = {
        "model": model_name,
        "source_class": cls,
        "read_more_anchor": "model-policy-tiers",
    }
    if _is_community_copy(model_name):
        out["rationale"] = COMMUNITY_COPY_RATIONALE
    return out


def sanitize_model_policy_tier(value: object) -> str:
    if isinstance(value, str) and value in _VALID_TIERS:
        return value
    return DEFAULT_MODEL_POLICY_TIER


def sanitize_model_policy_non_foss_unlocked(value: object) -> bool:
    return value is True


def reconcile_model_policy_tier(
    tier: str,
    non_foss_unlocked: bool,
) -> tuple[str, bool]:
    """
    Persisted settings must stay consistent: non_foss tier requires unlock flag;
    unlock clears when leaving non_foss tier.
    """
    t = sanitize_model_policy_tier(tier)
    ack = sanitize_model_policy_non_foss_unlocked(non_foss_unlocked)
    if t != "non_foss":
        return t, False
    if not ack:
        return "open_weight", False
    return "non_foss", True
