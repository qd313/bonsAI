"""Title: Which AI model to ask, and in what order

Purpose: Before bonsAI can answer a question, it has to pick which downloaded AI model to
send it to, and know what to try next if that one is not on the Deck. This file is where that
decision gets made. It starts from a safe built-in list (picked by the maintainer, good on a
fresh install), blends in whatever the person has actually downloaded, drops anything too big
for the Deck's memory unless the person has switched on "try big models too", and checks the
result one more time against what Ollama actually reports as installed right before a question
goes out. It also holds the tag lists Settings shows for a first-time setup, and the small
rules — like which old models count as "legacy" and should sort to the back — that keep those
lists consistent everywhere they are used.
Used for: The Ask flow, whenever bonsAI needs to know what model to try; the Settings screen,
whenever it needs to show or update the ordered list of models a person can drag around.
Solves: One place that works out "what model, in what order", so a question never gets sent to
a model that was quietly removed from the Deck, and a heavy model is never tried automatically
unless the person opted in.
Does not: Call Ollama itself or build the actual question sent to it — see ollama_service and
ollama_prompts for that.

How it works:
1. `resolve_routing_order()` builds the list of models to try. It starts from whatever order the
   person saved in Settings, or, if there is none yet, builds one with
   `build_initial_routing_order()` from the safe defaults plus whatever is already installed.
   Either way, it then drops any large model if the "high VRAM fallbacks" setting is off.
2. The caller applies its own tier/policy filter on top of that list (not in this file).
3. `build_effective_models_to_try()` takes that filtered list and checks it once more against the
   models Ollama actually reports as installed, preferring an exact match. If none of the list is
   installed, it falls back to `build_host_fallback_tail()` — whatever else is installed,
   least-safe tags last, capped at five.
4. If nothing usable is left even after that, `no_installed_routing_models_message()` writes the
   plain-language explanation shown to the person: which model was passed over and why, or that none can chat.
5. Whenever a model is pulled or removed, `merge_pulled_tag()` and
   `remove_tag_from_routing_orders()` keep the order saved in Settings in sync with reality.
   A model removed outside the plugin (`ollama rm`) is caught the next time the models list is
   read: `prune_routing_orders_to_installed()` names the saved entries that are no longer there.

Gotchas:
- `select_ollama_models()` reads like the main entry point from its name, but it is the older,
  fixed-list version kept for tests and any caller that has not moved to a saved-per-person order.
  The real order a person sees comes from `resolve_routing_order()` instead.
- `tier1_foss_recommended_pull_tags()` only exists so an old caller does not break; new code should
  call `setup_recommended_pull_tags()` instead.
- `is_ollama_model_missing_error()` reads Ollama's own error text (there is no single clean status
  code for "that model isn't installed") to decide whether it is worth trying the next model in
  the chain rather than giving up.
"""

from typing import Any, Collection

from backend.ollama.model_policy import classify_ollama_model_name, filter_model_list, is_community_copy


def _dedupe_preserve_order(tags: list[str]) -> list[str]:
    """Deduplicate Ollama model tags while keeping first occurrence order."""
    seen: set[str] = set()
    out: list[str] = []
    for t in tags:
        if t not in seen:
            seen.add(t)
            out.append(t)
    return out


# --- Essentials routing: the starter model first (gemma4:e2b-it-qat, for text and for pictures: it reads both), then older picks and the open-weight fallbacks.
# Ask mode (speed/strategy/expert) differs by prompt and token budget only — not separate tag lists.
# These seeds only order models that are already installed, and only when the person has not saved an
# order by hand ("Automatic", a fresh install). The same order is copied in src/features/models/modelRoutingOrder.ts;
# tests/test_starter_tag_parity.py fails if the two drift or stop starting with the starter.
_TEXT_FOSS_ESSENTIALS = [
    "gemma4:e2b-it-qat",
    "qwen2.5vl:3b",
    "qwen2.5:3b",
]

# Long-tail open-weight fallbacks.
_TEXT_OPEN_WEIGHT_ESSENTIALS = [
    "gemma4:e2b",
    "gemma4:latest",
]

# Appended only when Settings "high VRAM fallbacks" is on (may OOM or exceed 16GB depending on quant/host).
_TEXT_HIGH_VRAM_SPEED: list[str] = [
    "qwen2.5:32b",
]
_TEXT_HIGH_VRAM_STRATEGY: list[str] = [
    "qwen3.5:32b",
    "qwen2.5:32b",
    "gemma4:31b",
    "gemma3:27b",
]
_TEXT_HIGH_VRAM_DEEP: list[str] = [
    "qwen2.5:32b",
    "qwen3.5:32b",
    "gemma4:31b",
    "gemma3:27b",
]

_VISION_FOSS_ESSENTIALS = [
    "gemma4:e2b-it-qat",
    "qwen2.5vl:3b",
    "qwen3.5:4b",
    "llava:7b",
]

_VISION_OPEN_WEIGHT_ESSENTIALS = [
    "gemma4:e2b",
    "gemma3:4b",
]

_VISION_HIGH_VRAM_SPEED: list[str] = [
    "gemma4:31b",
    "gemma3:27b",
]
_VISION_HIGH_VRAM_STRATEGY: list[str] = [
    "gemma4:31b",
    "gemma3:27b",
    "qwen3.5:32b",
    "qwen3-vl",
    "qwen3-vl:30b-a3b",
]
_VISION_HIGH_VRAM_DEEP: list[str] = [
    "internvl3.5:38b",
    "internvl2.5:38b",
    "gemma4:31b",
    "gemma3:27b",
    "qwen3-vl",
    "qwen3-vl:30b-a3b",
    "qwen3.5:32b",
    "qwen2.5vl:latest",
    "qwen2.5vl",
]

# Deck essentials — the starter model, one multimodal pull. Keep in sync with README and
# deckEssentialsTags.ts (tests/test_starter_tag_parity.py fails if they drift). It is
# Gemma 4 (Apache 2.0), not qwen2.5vl:3b, whose own licence is research-only.
STARTER_NOTE_SEARCH_TAG = "nomic-embed-text"
# The starter set: the answer model first, then the note-search model (both through Ollama). The two speech
# models the microphone reads from are not Ollama tags; starter_set_extras.py downloads them.
TIER1_ESSENTIALS_PULL_TAGS = ("gemma4:e2b-it-qat", STARTER_NOTE_SEARCH_TAG)

# Tier-2 one-model multimodal preset (registry may fall back to gemma4:e2b in setup service).
TIER2_MULTIMODAL_PULL_TAGS = ("gemma4:e2b-it-qat",)
TIER2_MULTIMODAL_PULL_FALLBACK_TAG = "gemma4:e2b"

# Tags moved to the tail of ``select_ollama_models`` chains (still tryable as last resort).
DEPRIORITIZED_OLLAMA_TAGS = frozenset(
    {
        "qwen2.5:1.5b",
        "qwen2.5:7b",
        "qwen2.5:14b",
        "qwen2.5:latest",
        "qwen2.5",
        "tinyllama",
        "orca-mini",
        "vicuna",
        "llava:7b",
        "llava:latest",
        "llava",
        "gemma3:4b",
        "gemma3:1b",
        "gemma3:latest",
        "gemma3:27b",
        "gemma4:31b",
        "qwen2.5:32b",
        "qwen3.5:32b",
        "qwen3-vl:30b-a3b",
        "internvl3.5:38b",
        "internvl2.5:38b",
        "llama3.2:3b",
        "llama3.2:1b",
        "llama3:latest",
        "llama3",
    }
)

# Omit from curated Pull Models catalog (manual ``ollama pull`` still allowed).
BLOCKED_PULL_CATALOG_TAGS = frozenset(
    {
        "qwen3-vl:30b-a3b",
        "internvl3.5:38b",
        "internvl2.5:38b",
    }
)

# Legacy small-chat families (any ``:tag`` variant).
_DEPRIORITIZED_OLLAMA_BASES = frozenset({"tinyllama", "orca-mini", "vicuna", "phi"})

_VALID_SETUP_PULL_PROFILES = frozenset(
    {"tier1_essentials", "tier2_multimodal", "update_installed"}
)


def ollama_tag_is_deprioritized(tag: str) -> bool:
    """True when a model tag should sort after safer FOSS/backbone tags in fallback chains."""
    t = (tag or "").strip().lower()
    if not t:
        return False
    if t in DEPRIORITIZED_OLLAMA_TAGS:
        return True
    base = t.split(":", 1)[0]
    return base in _DEPRIORITIZED_OLLAMA_BASES


def sort_models_deprioritized_last(tags: list[str]) -> list[str]:
    """Preserve order within primary and deprioritized groups; deprioritized tags trail the list."""
    primary: list[str] = []
    tail: list[str] = []
    for tag in tags:
        if ollama_tag_is_deprioritized(tag):
            tail.append(tag)
        else:
            primary.append(tag)
    return primary + tail


def setup_recommended_pull_tags(profile: str) -> list[str]:
    """Tags to ``ollama pull`` for local Deck essentials presets (see ``_VALID_SETUP_PULL_PROFILES``)."""
    prof = (profile or "").strip()
    if prof == "tier1_essentials":
        return list(TIER1_ESSENTIALS_PULL_TAGS)
    if prof == "tier2_multimodal":
        return list(TIER2_MULTIMODAL_PULL_TAGS)
    return []


def tier1_foss_recommended_pull_tags(profile: str) -> list[str]:
    """Deprecated alias — use ``setup_recommended_pull_tags``."""
    return setup_recommended_pull_tags(profile)


def is_valid_setup_pull_profile(profile: Any) -> bool:
    """True when ``profile`` is a recognized local-Ollama pull preset."""
    return isinstance(profile, str) and profile.strip() in _VALID_SETUP_PULL_PROFILES


def _text_safe_chain(mode: str) -> list[str]:
    del mode  # Ask mode differs by prompt only; same essentials chain for all modes.
    return _dedupe_preserve_order(_TEXT_FOSS_ESSENTIALS + _TEXT_OPEN_WEIGHT_ESSENTIALS)


def _vision_safe_chain(mode: str) -> list[str]:
    del mode
    return _dedupe_preserve_order(_VISION_FOSS_ESSENTIALS + _VISION_OPEN_WEIGHT_ESSENTIALS)


TEXT_MODELS_BY_MODE = {
    "speed": _text_safe_chain("speed"),
    "strategy": _text_safe_chain("strategy"),
    "expert": _text_safe_chain("expert"),
}
_VALID_ASK_MODES = frozenset(TEXT_MODELS_BY_MODE.keys())


def select_ollama_models(
    requires_vision: bool,
    ask_mode: str = "speed",
    high_vram_fallbacks: bool = False,
) -> list[str]:
    """Return shipped essentials chain (legacy/tests). User order uses ``resolve_routing_order``."""
    del high_vram_fallbacks  # High-VRAM gating lives in user routing order + settings toggle.
    mode = ask_mode if ask_mode in _VALID_ASK_MODES else "speed"
    base = _vision_safe_chain(mode) if requires_vision else _text_safe_chain(mode)
    return sort_models_deprioritized_last(base)


def is_ollama_model_missing_error(status: object, body: str) -> bool:
    """True when Ollama reports the requested model tag is not installed (try next fallback)."""
    if isinstance(status, int) and status == 404:
        return True
    b = (body or "").lower()
    if "not found" in b and "model" in b:
        return True
    if "does not exist" in b and "model" in b:
        return True
    return False


def filter_models_to_installed(
    models: list[str], installed: list[str]
) -> tuple[list[str], list[str]]:
    """Keep routing order but drop tags not present on the Ollama host (``/api/tags``)."""
    if not installed:
        return list(models), []
    inst = set(installed)
    matched = [m for m in models if m in inst]
    skipped = [m for m in models if m not in inst]
    return matched, skipped


HIGH_VRAM_SIZE_GB_THRESHOLD = 15.0
MAX_MODEL_ROUTING_ORDER_LEN = 16
HOST_FALLBACK_TAIL_CAP = 5

# Vision-capable hints for backend routing (UI uses pull catalog ``vision`` tag).
_VISION_TAG_SUBSTRINGS = ("llava", "vision", "vl", "internvl", "moondream", "bakllava")
_VISION_KNOWN_TAGS = frozenset(
    {
        "qwen2.5vl:3b",
        "qwen2.5vl",
        "qwen2.5vl:latest",
        "qwen3.5:4b",
        "llava:7b",
        "llava",
        "llava:latest",
        "gemma4:e2b-it-qat",
        "gemma4:e2b",
        "gemma3:4b",
        "qwen3-vl",
        "qwen3-vl:30b-a3b",
    }
)


def _all_known_high_vram_tags() -> frozenset[str]:
    tags: set[str] = set()
    for lst in (
        _TEXT_HIGH_VRAM_SPEED,
        _TEXT_HIGH_VRAM_STRATEGY,
        _TEXT_HIGH_VRAM_DEEP,
        _VISION_HIGH_VRAM_SPEED,
        _VISION_HIGH_VRAM_STRATEGY,
        _VISION_HIGH_VRAM_DEEP,
    ):
        tags.update(lst)
    return frozenset(tags)


_KNOWN_HIGH_VRAM_TAGS = _all_known_high_vram_tags()


def default_text_routing_seed() -> list[str]:
    """Shipped essentials order for text-only asks (mode-independent)."""
    return _text_safe_chain("speed")


def default_vision_routing_seed() -> list[str]:
    """Shipped essentials order for vision asks (mode-independent)."""
    return _vision_safe_chain("speed")


def is_high_vram_tag(tag: str, size_gb: float | None = None) -> bool:
    """True when tag is in maintainer heavy set or catalog size meets threshold."""
    t = (tag or "").strip()
    if not t:
        return False
    if t in _KNOWN_HIGH_VRAM_TAGS:
        return True
    if size_gb is not None and size_gb >= HIGH_VRAM_SIZE_GB_THRESHOLD:
        return True
    return False


def is_embedding_only_tag(tag: str) -> bool:
    """True for a note-search (embedding) model, which can never answer a question.

    Name-based, like the screen's ``isEmbeddingOnlyTag``: these models are not in the curated
    catalogue and Ollama's tag list does not say what a model is for.
    """
    return "embed" in (tag or "").lower()


def is_vision_capable_tag(tag: str) -> bool:
    """Best-effort vision membership for routing lists (unknown tags allowed with UI warn)."""
    t = (tag or "").strip().lower()
    if not t:
        return False
    if t in _VISION_KNOWN_TAGS:
        return True
    base = t.split(":", 1)[0]
    if base in _VISION_KNOWN_TAGS:
        return True
    return any(hint in t for hint in _VISION_TAG_SUBSTRINGS)


def build_initial_routing_order(requires_vision: bool, installed: list[str]) -> list[str]:
    """Defaults intersect installed on top, remaining installed appended (picker rule A)."""
    seed = default_vision_routing_seed() if requires_vision else default_text_routing_seed()
    inst = [t for t in installed if (t or "").strip() and not is_embedding_only_tag(t)]
    inst_set = set(inst)
    head = [t for t in seed if t in inst_set]
    tail = [t for t in inst if t not in head]
    if requires_vision:
        tail = [t for t in tail if is_vision_capable_tag(t)]
    return _dedupe_preserve_order(head + tail)[:MAX_MODEL_ROUTING_ORDER_LEN]


def resolve_routing_order(
    requires_vision: bool,
    settings: dict[str, Any],
    installed: list[str],
    *,
    size_gb_by_tag: dict[str, float] | None = None,
) -> list[str]:
    """User-owned try order before model-policy filter; skips inactive high-VRAM when toggle off."""
    high_vram = settings.get("model_allow_high_vram_fallbacks") is True
    key = "vision_model_routing_order" if requires_vision else "text_model_routing_order"
    saved = settings.get(key)
    if isinstance(saved, list) and saved:
        order = [str(t).strip() for t in saved if str(t).strip()]
    else:
        order = build_initial_routing_order(requires_vision, installed)

    sizes = size_gb_by_tag or {}
    tryable: list[str] = []
    for tag in order:
        gb = sizes.get(tag)
        if not high_vram and is_high_vram_tag(tag, gb):
            continue
        if is_embedding_only_tag(tag):
            continue  # an order saved before the picker hid these may still name one
        tryable.append(tag)
    return _dedupe_preserve_order(tryable)[:MAX_MODEL_ROUTING_ORDER_LEN]


def merge_pulled_tag(
    order: list[str],
    tag: str,
    high_vram_enabled: bool,
    *,
    size_gb: float | None = None,
) -> list[str]:
    """Append pulled tag to bottom, or top when high-VRAM + toggle on. A note-search model never joins."""
    t = (tag or "").strip()
    if not t or is_embedding_only_tag(t):
        return list(order)
    base = [x for x in order if x != t]
    if high_vram_enabled and is_high_vram_tag(t, size_gb):
        merged = [t] + base
    else:
        merged = base + [t]
    return _dedupe_preserve_order(merged)[:MAX_MODEL_ROUTING_ORDER_LEN]


def remove_tag_from_routing_orders(
    settings: dict[str, Any], tag: str, also_on_other_machines: frozenset[str] | set[str] = frozenset()
) -> dict[str, Any]:
    """Remove one tag from both text and vision routing lists.

    ``also_on_other_machines`` holds the model names a PC the plugin also uses still has. The saved
    order is one list for whichever computer answers, so a name that PC still has stays in it:
    taking the model off this Deck is not taking it off the PC.
    """
    t = (tag or "").strip()
    if not t:
        return settings
    if tag_in_names(t, also_on_other_machines):
        return settings
    out = dict(settings)
    for key in ("text_model_routing_order", "vision_model_routing_order"):
        cur = out.get(key)
        if isinstance(cur, list):
            out[key] = [x for x in cur if str(x).strip() != t]
    return out


def tag_in_names(tag: str, installed: Collection[str]) -> bool:
    """Ollama lists `llama3` as `llama3:latest`; a saved order may carry either spelling."""
    if tag in installed:
        return True
    if ":" not in tag:
        return f"{tag}:latest" in installed
    return tag.endswith(":latest") and tag[: -len(":latest")] in installed


def prune_routing_orders_to_installed(
    settings: dict[str, Any],
    installed: list[str],
    keep: frozenset[str] | set[str] = frozenset(),
) -> tuple[dict[str, list[str]], list[str]]:
    """Which saved try-order entries name a model that is no longer installed.

    Returns ``(patch, pruned)``: the order keys that change with their new lists, and the removed
    tags. ``installed`` must come from a read that SUCCEEDED. An empty list proves nothing (an
    unreachable Ollama reads the same as an empty store), so it prunes nothing. ``keep`` holds tags
    that are on their way in (a download in progress) and are never removed.
    """
    names = {str(t).strip() for t in installed if str(t).strip()}
    if not names:
        return {}, []
    patch: dict[str, list[str]] = {}
    pruned: list[str] = []
    for key in ("text_model_routing_order", "vision_model_routing_order"):
        cur = settings.get(key)
        if not isinstance(cur, list):
            continue
        kept = [x for x in cur if str(x).strip() in keep or tag_in_names(str(x).strip(), names)]
        if len(kept) != len(cur):
            patch[key] = kept
            pruned.extend(str(x).strip() for x in cur if x not in kept and str(x).strip() not in pruned)
    return patch, pruned


def build_host_fallback_tail(
    user_chain: list[str], installed: list[str], allowed: Collection[str] | None = None
) -> list[str]:
    """Remaining installed tags not in user chain, deprioritized, capped. Only ``allowed`` ones count toward the cap."""
    skip = set(user_chain)
    if allowed is not None:
        skip |= set(installed) - set(allowed)
    remaining = [t for t in installed if t not in skip and not is_embedding_only_tag(t)]
    return sort_models_deprioritized_last(remaining)[:HOST_FALLBACK_TAIL_CAP]


def build_effective_models_to_try(
    models_after_policy: list[str],
    installed: list[str],
    *,
    user_chain_before_policy: list[str] | None = None,
    allowed: Collection[str] | None = None,
) -> tuple[list[str], str]:
    """
    Prefer what is actually installed on the Ollama host.

    When ``/api/tags`` is known, never walk the full curated chain through missing tags —
    use installed chain matches first, then deprioritized host fallback tail (cap 5).
    """
    if not installed:
        return list(models_after_policy), "full_chain"

    inst = set(installed)
    in_chain = [m for m in models_after_policy if m in inst]
    if in_chain:
        return in_chain, "installed_in_policy_chain"

    chain_for_tail = (
        user_chain_before_policy if user_chain_before_policy is not None else models_after_policy
    )
    return build_host_fallback_tail(chain_for_tail, installed, allowed), "installed_host_fallback"


# The screen's "Open the Ollama tab" row looks for this exact opening, so the two sit in step: the
# same words are kept in src/features/answer/transcript/noAiSetUpNotice.ts, and a Python test
# (tests/test_ollama_ask_service.py) reads that file to prove they match.
AI_NOT_SET_UP_MESSAGE_START = "The AI is not set up on this Deck yet."


def ai_not_set_up_message() -> str:
    """The answer when Ollama is not installed or cannot be reached, so no model can be named at all.

    A Deck with no Ollama has an empty installed list and no saved try order, so there is nothing
    for a policy tier to filter. Naming the tier there would blame the wrong thing; the real cause is that the AI itself is not set up.
    """
    return (
        f"{AI_NOT_SET_UP_MESSAGE_START} Open the Ollama tab and use Install Ollama, "
        "or point bonsAI at a PC running Ollama."
    )


def no_installed_routing_models_message(
    installed: list[str], tier: str, non_foss_unlocked: bool, on_pc: bool
) -> str:
    """The answer when the AI is there but none of its models may be used: which one was passed over, and why.

    The screen knows these words and draws "Open the Ollama tab" under them (noAiSetUpNotice.ts);
    tests/contracts/passed-over-messages.json holds them for both sides. A model is only sent to the
    "Open source only" switch when turning it off would let it be used. The other models need the level "Any
    installed model", which no control on screen can pick today, so no control is named for them.
    "and 2 more" counts only the models the reason given is true of.
    """
    chat = [t for t in installed if not is_embedding_only_tag(t)]
    if not chat:
        if on_pc:
            return "No AI model on your PC can chat yet. Put a model on the PC."
        return "No AI model on this Deck can chat yet. Install the starter set in AI models."
    passed = [t for t in chat if not filter_model_list([t], tier, non_foss_unlocked)] or chat
    freed = [t for t in passed if filter_model_list([t], "open_weight", False)]
    unknown = [t for t in passed if classify_ollama_model_name(t) == "unknown"]
    counted = freed or unknown or passed
    first, several = counted[0], len(counted) > 1
    subject = first + (f" and {len(counted) - 1} more" if several else "") + (" on your PC" if on_pc else "")
    start = f"{subject} {'were' if several else 'was'} not used."
    if freed:
        if several:
            every_copy = all(is_community_copy(t) for t in counted)
            why = "They are community copies" if every_copy else "None of them is open source"
        else:
            why = "It is a community copy" if is_community_copy(first) else "It is not open source"
        way_out = "put another model on the PC." if on_pc else "install the starter set there."
        return f"{start} {why}, and “Open source only” is on. Turn that off in AI models, or {way_out}"
    if several:
        why = "bonsAI does not know any of them." if unknown else "None of them is open source."
    elif not unknown:
        why = "It is not open source."
    elif is_community_copy(first):
        why = "It is a community copy of a model bonsAI does not know."
    else:
        why = "bonsAI does not know this model."
    way_out = "Put another model on the PC." if on_pc else "Install the starter set in AI models."
    return f"{start} {why} {way_out}"
