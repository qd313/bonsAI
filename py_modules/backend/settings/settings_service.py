"""Title: Reading and cleaning up your saved settings

Purpose: Every toggle and choice you make on the plugin's settings screens --
Permissions, Ask behavior, voice, the knowledge base, and the rest -- lives in
one file on disk, settings.json. This is what reads that file, and the one
place that decides what a saved value is allowed to be: a switch that was
never explicitly turned on stays off, a choice that no longer exists falls
back to its default, and a setting from an older version of the plugin is
carried forward to its new name instead of quietly vanishing.

Used for: main.py's settings handlers -- the questions the screen can ask to
load or save your settings -- on every load and every save. Also read
directly by ollama_ask_service for two settings -- reply style and
keep-alive -- that are checked often enough to skip going through the whole
settings object.

Solves: Turning whatever is actually sitting in settings.json -- which could
be missing, from an older version, or hand-edited into something invalid --
into a settings object every other file in the plugin can trust completely,
and writing it back to disk without risking a half-written file if the
plugin closes mid-save.

Does not: Show the settings screens, or push a changed setting to the screen
after it is saved -- that is the frontend's job. This file only cleans up and
stores.

How it works:
 1. Most settings are one of a few repeating shapes -- an on/off switch, a
    pick from a fixed list, a bounded piece of text -- built by
    `_bool_default_false()`, `_bool_default_true()`, `_enum()` and
    `_coerced_str()`. Each setting that fits one of
    these shapes is one row in the `_SIMPLE_FIELDS` table rather than its
    own function. The plain on/off switches are not written as rows: their
    names and starting values are the list in `plain_switches.py` (written by
    `scripts/settings_list.py`), and `_plain_switch_rows()` builds their rows.
 2. A setting whose rule needs something more -- another setting's value, an
    old name it migrated from, a nested structure, or a caller-supplied list
    of valid choices -- gets its own function instead
    (`sanitize_show_developer_tab()`,
    `sanitize_named_ollama_hosts()`, and others), and is applied by hand
    rather than through the table.
 3. `sanitize_settings()` runs every simple field through its table entry,
    then layers the special-case settings on top, including pairs that
    depend on each other -- the latency warning must stay below the request
    timeout (`_reconcile_latency_warning_before_timeout()`), and the model
    tier and its unlock flag are reconciled together
    (`reconcile_model_policy_tier()`). Choices that took over from an older setting
    (`answer_control_from()`, `suggestion_chips_from()`) read the old value only while the new one
    is missing, and leave it in the file.
 4. `load_settings()` reads settings.json and runs it through
    `sanitize_settings()`. For an install from before the Permissions tab
    existed, it grants the three permissions the plugin was already using at
    the time (writing files, reading the screenshot library, reading Steam's
    logs) rather than silently switching everything off -- but not the other
    two, the microphone and internet downloads, which stay off even for an
    old install (see capabilities.py for why).
 5. `save_settings()` merges an incoming change into what is already saved,
    cleans up the result the same way, and writes it to a temporary file
    that is only swapped into place once the write has finished, so a crash
    mid-save cannot leave settings.json half-written.

Gotchas:
 - A setting removed or renamed in a newer version does not vanish silently.
   `sanitize_show_developer_tab()` is an example of a value from an older
   install being carried forward to its replacement, rather than falling back
   to the default -- which would otherwise look to the person like the setting
   had reset itself. The opposite case is the chip and answer animation
   settings: chips always decode and answers always scramble, so
   an old file's six animation keys are simply not read and not written back.
"""

import json
import os
import re
from typing import Any, Callable

from backend.characters.ai_character_service import (
    CAVEMAN_PRESET_ID,
    sanitize_ai_character_accent_intensity,
    sanitize_ai_character_custom_text,
    sanitize_ai_character_enabled,
    sanitize_ai_character_preset_id,
    sanitize_ai_character_random,
)
from backend.core.capabilities import kids_lock_active, legacy_grandfather_capabilities, sanitize_capabilities
from backend.ollama.model_policy import reconcile_model_policy_tier
from backend.prompts.reply_language_service import sanitize_reply_language
from backend.settings.plain_switches import PLAIN_SWITCHES
from backend.voice.voice_transcription_service import sanitize_voice_stt_model


# --- field kinds -------------------------------------------------------------
# Most settings are one of a handful of boring shapes. These build the coercer for a
# shape so `_SIMPLE_FIELDS` below can declare a setting in one row rather than a
# hand-written function. Settings whose rules are genuinely their own -- the two legacy
# migrations, the latency/timeout pair, model policy, capabilities, named hosts, routing
# order -- stay as functions further down, on purpose. A row that needs a special case is
# a sign it belongs there instead.
#
# The exact predicates matter and are not interchangeable: `is True` and `is not False`
# differ for every non-boolean value, and the two string kinds differ for non-strings.


def _bool_default_false(value: Any) -> bool:
    """Off unless the value is exactly ``True`` -- any other type stays off."""
    return value is True


def _bool_default_true(value: Any) -> bool:
    """On unless the user explicitly saved ``False`` -- a missing key stays on."""
    return value is not False


def _enum(options: frozenset[str], default: str, *, strip: bool = False, lower: bool = False):
    """Membership in ``options`` or the default. ``strip``/``lower`` normalize first."""

    def _coerce(value: Any) -> str:
        if isinstance(value, str):
            candidate = value
            if strip:
                candidate = candidate.strip()
            if lower:
                candidate = candidate.lower()
            if candidate in options:
                return candidate
        return default

    return _coerce


def _coerced_str(max_len: int):
    """Trimmed and length-capped, and stringifies non-strings, so ``123`` becomes ``"123"``.

    ``rag_corpus_version`` relies on this: a version written as a number would otherwise
    come back empty.
    """

    def _coerce(value: Any) -> str:
        return str(value or "").strip()[:max_len]

    return _coerce


def clamp_int(value: Any, default: int, minimum: int, maximum: int) -> int:
    """Coerce an arbitrary value to int and clamp it to an inclusive range."""
    try:
        parsed = int(value)
    except (TypeError, ValueError):
        parsed = default
    return max(minimum, min(maximum, parsed))


def sanitize_unified_input_persistence_mode(
    value: Any,
    valid_modes: set[str],
    default_mode: str,
) -> str:
    """Validate persistence mode strings and fall back to the configured default.

    "Remember what I typed" is one on/off switch: ``persist_all`` is on, ``no_persist`` is off.
    ``persist_search_only`` is still a valid name so an older settings file loads and a downgrade
    still reads it, but it loads as off, and the next save writes ``no_persist``.
    """
    if isinstance(value, str) and value in valid_modes:
        return "no_persist" if value == "persist_search_only" else value
    return default_mode


def sanitize_ask_mode(
    value: Any,
    valid_modes: set[str],
    default_mode: str,
) -> str:
    """Validate main-tab Ask mode strings and fall back to the configured default."""
    if value == "deep":
        value = "expert"
    if isinstance(value, str) and value in valid_modes:
        return value
    return default_mode


_VALID_DESKTOP_APP_LOG_LEVELS = frozenset({"off", "default", "verbose"})

# Which tab a reopen lands on: always Main, the tab you left, or the tab you left only if it was left
# recently. Read only by the frontend; the backend's job here is to let the key survive a
# save_settings round trip.
_VALID_TAB_RESUME_MODES = frozenset({"always_main", "resume", "resume_recent"})
DEFAULT_TAB_RESUME_MODE = "resume"

# How much hidden reasoning to ask the model for. Values match ASK_THINKING_BUDGET in
# ollama_ask_budgets; the wire value is a boolean either way. Defaults off: thinking
# costs latency and tokens, and an unrecognised value must not turn it on.
_VALID_ASK_THINK_EFFORTS = frozenset({"off", "low", "medium", "high"})
DEFAULT_ASK_THINK_EFFORT = "off"


def sanitize_show_developer_tab(value: Any, legacy_show_debug_tab: Any = None) -> bool:
    """Only explicit ``true`` shows the Developer tab; legacy ``show_debug_tab`` migrates on read."""
    if value is True:
        return True
    if legacy_show_debug_tab is True:
        return True
    return False


def sanitize_model_routing_order(value: Any) -> list[str]:
    """Dedupe Ollama tags for text/vision try-order lists (max 16)."""
    from backend.ollama.ollama_routing import MAX_MODEL_ROUTING_ORDER_LEN
    from backend.ollama.ollama_catalog_service import normalize_ollama_pull_tags

    return normalize_ollama_pull_tags(value)[:MAX_MODEL_ROUTING_ORDER_LEN]


MAX_NAMED_OLLAMA_HOSTS = 4

# Frozen test chips: a QA batch pinned into the preset carousel. Twelve is four full carousels,
# which is more than any single docs/testing.md row needs; the cap exists so a malformed write
# cannot put an unbounded list in front of the sampler. The length cap matches what a chip can
# show without the QAM column clipping it -- a question longer than this is not testable anyway.
MAX_FROZEN_TEST_CHIPS = 12
FROZEN_TEST_CHIP_MAX_LEN = 160
NAMED_OLLAMA_HOST_LABEL_MAX = 32
NAMED_OLLAMA_HOST_VALUE_MAX = 128


def sanitize_frozen_test_chips(value: Any) -> list[str]:
    """QA-only: exact questions pinned into the preset carousel, in order.

    Free text on purpose. Resolving each entry against the built-in preset list and skipping
    anything that did not match would be useless for the questions QA actually runs -- those are
    not built-in presets. Order is preserved because
    a testing.md row is a sequence, and duplicates are dropped because a repeated chip wastes a
    carousel slot the tester is trying to step through.
    """
    if not isinstance(value, list):
        return []
    out: list[str] = []
    seen: set[str] = set()
    for item in value:
        if len(out) >= MAX_FROZEN_TEST_CHIPS:
            break
        if not isinstance(item, str):
            continue
        text = item.strip()[:FROZEN_TEST_CHIP_MAX_LEN]
        if not text or text in seen:
            continue
        seen.add(text)
        out.append(text)
    return out


def sanitize_named_ollama_hosts(value: Any) -> list[dict[str, str]]:
    """Up to four labeled ``host:port`` presets for quick Connection switching."""
    if not isinstance(value, list):
        return []
    out: list[dict[str, str]] = []
    for item in value:
        if len(out) >= MAX_NAMED_OLLAMA_HOSTS:
            break
        if not isinstance(item, dict):
            continue
        label = item.get("label")
        host = item.get("host")
        if not isinstance(label, str) or not isinstance(host, str):
            continue
        lab = label.strip()[:NAMED_OLLAMA_HOST_LABEL_MAX]
        h = host.strip()[:NAMED_OLLAMA_HOST_VALUE_MAX]
        if not lab or not h:
            continue
        out.append({"label": lab, "host": h})
    return out


REQUEST_TIMEOUT_RECONCILE_STEP_SECONDS = 10

OLLAMA_KEEP_ALIVE_OPTIONS = frozenset(
    {
        "0s",
        "15s",
        "30s",
        "1m",
        "2m",
        "3m",
        "5m",
        "15m",
        "30m",
        "45m",
        "60m",
        "120m",
        "240m",
    }
)
DEFAULT_OLLAMA_KEEP_ALIVE = "5m"

# "terse" is the first stop of the Reply style slider: the short answer in every Ask mode.
REPLY_VERBOSITY_OPTIONS = frozenset({"terse", "caveman", "balanced", "detailed"})
DEFAULT_REPLY_VERBOSITY = "balanced"


_reply_verbosity_field = _enum(REPLY_VERBOSITY_OPTIONS, DEFAULT_REPLY_VERBOSITY)
_ollama_keep_alive_field = _enum(OLLAMA_KEEP_ALIVE_OPTIONS, DEFAULT_OLLAMA_KEEP_ALIVE)


# How long and how hard the AI answers, the Developer tab's three tuning rows, and how many
# suggestion buttons show. Python and TypeScript (bonsaiSettingsOldChoices.ts) hold the same rules.
_VALID_TUNE_MODES = frozenset({"auto", "speed", "strategy", "expert"})
_VALID_TUNE_LENGTHS = frozenset({"auto", "terse", "balanced", "detailed"})
_VALID_TUNE_THINKING = frozenset({"auto", "off", "low", "medium", "high"})
_answer_control_field = _enum(frozenset({"auto", "quick"}), "auto", strip=True)
_suggestion_chips_field = _enum(frozenset({"two", "one", "off"}), "two", strip=True)


def answer_control_from(raw: dict, reply_verbosity: str) -> str:
    """Auto or Quick. While none is saved, the old Terse style (passed in already cleaned up) is Quick.

    Everything else is Auto: the old Expert, Detailed and thinking, and a saved ``deep``, a third choice
    the plugin had for a few days. A key that is there but unusable does not make the old style count.
    """
    if "answer_control" in raw:
        return _answer_control_field(raw["answer_control"])
    return "quick" if reply_verbosity == "terse" else "auto"


def suggestion_chips_from(raw: dict) -> str:
    """Two, one or off. While none is saved, the old one-button switch decides between two and one."""
    if "suggestion_chips" in raw:
        return _suggestion_chips_field(raw["suggestion_chips"])
    return "one" if raw.get("preset_single_chip") is True else "two"


def caveman_character_from(raw: dict, reply_verbosity: str) -> dict:
    """The Caveman reply style is the Caveman character now: a saved one switches him on, once.

    Read only while no ``answer_control`` is saved, which is a file from before the change, so turning the
    character off later stays off. A character that is on already is kept. A typed description left over
    from a switched-off character is cleared, because it would outvote Caveman, as picking him does.
    """
    if "answer_control" in raw or reply_verbosity != "caveman" or raw.get("ai_character_enabled") is True:
        return {}
    return {
        "ai_character_enabled": True,
        "ai_character_random": False,
        "ai_character_preset_id": CAVEMAN_PRESET_ID,
        "ai_character_custom_text": "",
    }


# These two are the only field-table entries that also have callers outside this module
# (``ollama_ask_service`` reads both straight off the settings dict), so they keep a named
# function rather than living only as a row.
def sanitize_reply_verbosity(value: Any) -> str:
    """Validate global reply prose style; migrate legacy short → caveman; balanced = no inject."""
    if isinstance(value, str) and value.strip().lower() == "short":
        value = "caveman"
    return _reply_verbosity_field(value)


def sanitize_reply_verbosity_with_old_terse_switch(value: Any, old_terse_mode: Any) -> str:
    """The slider's stop, reading the old Terse switch once.

    An older settings file may still hold the old Terse switch (``terse_mode``). A saved literal ``True`` puts the
    slider on its Terse stop whatever style was saved; anything else (false, garbled, missing)
    leaves the slider where it was. ``terse_mode`` is never in the result, so the next save does
    not write it again.
    """
    if old_terse_mode is True:
        return "terse"
    return sanitize_reply_verbosity(value)


def sanitize_ollama_keep_alive(value: Any) -> str:
    """Validate Ollama keep_alive duration tokens and fall back to the plugin default."""
    return _ollama_keep_alive_field(value)


def _reconcile_latency_warning_before_timeout(
    latency: int,
    timeout: int,
    *,
    min_latency: int,
    max_latency: int,
    max_timeout: int,
) -> tuple[int, int]:
    """Ensure latency warning is strictly less than request timeout (matches frontend)."""
    if latency < timeout:
        return latency, timeout
    t = timeout
    while latency >= t and t < max_timeout:
        t = min(max_timeout, t + REQUEST_TIMEOUT_RECONCILE_STEP_SECONDS)
    if latency < t:
        return latency, t
    w = latency
    while w >= t and w > min_latency:
        w -= 5
    if w >= t:
        w = max(min_latency, min(max_latency, t - 5))
    return w, t


def resolve_screenshot_attachment_preset(data: Any, default_preset: str) -> str:
    """Prefer screenshot_attachment_preset; map legacy screenshot_max_dimension when absent."""
    if not isinstance(data, dict):
        return default_preset
    p = data.get("screenshot_attachment_preset")
    if isinstance(p, str) and p in ("low", "mid", "max"):
        return p
    dim = data.get("screenshot_max_dimension")
    try:
        di = int(dim)
    except (TypeError, ValueError):
        return default_preset
    if di == 1920:
        return "mid"
    if di == 3160:
        return "max"
    return "low"


def sanitize_rag_corpus_path(value: Any) -> str:
    raw = str(value or "").strip()
    if not raw:
        return ""
    # Reject obvious traversal; install flow sets absolute paths under home/SD.
    if ".." in raw.replace("\\", "/"):
        return ""
    return raw[:512]


# --- the field table ---------------------------------------------------------
# One row per setting whose rule is a plain shape. The plain on/off switches are not written
# here: their names and starting values are the list in `scripts/settings_list.json`, written
# into `plain_switches.py` by `scripts/settings_list.py`, and `_plain_switch_rows` turns each
# into a row. Every other row is written by hand, here and in the TypeScript table;
# `tests/contracts/settings-defaults.json` fails if the two disagree. Anything needing a legacy
# migration, another field's value, or a nested structure is deliberately absent -- see the
# functions above and `sanitize_settings` below. A name must not be in both the list and the
# special rules in `sanitize_settings`: those are laid over the table afterwards, so its row
# would do nothing. `scripts/settings_list.py --check` finds the usual shapes (a name written as a
# key here or in `sanitize_settings`); `tests/test_settings_list.py` sends every listed name through
# `sanitize_settings` and finds any other shape.


def _plain_switch_rows() -> dict[str, Any]:
    """A row for each plain switch: off unless saved as exactly True, or on unless saved as exactly False."""
    return {name: _bool_default_true if on else _bool_default_false for name, on in PLAIN_SWITCHES.items()}


_SIMPLE_FIELDS: dict[str, Any] = {
    **_plain_switch_rows(),
    "desktop_app_log_level": _enum(_VALID_DESKTOP_APP_LOG_LEVELS, "off", strip=True),
    # Defaults to "resume" rather than an off-like value: resuming the tab you left is the
    # intended behavior, and this control exists to compare the alternatives, not to gate it.
    "tab_resume_mode": _enum(_VALID_TAB_RESUME_MODES, DEFAULT_TAB_RESUME_MODE, strip=True),
    "ask_think_effort": _enum(_VALID_ASK_THINK_EFFORTS, DEFAULT_ASK_THINK_EFFORT, strip=True),
    "ollama_keep_alive": _ollama_keep_alive_field,
    # Never read from an older setting: ``auto`` leaves the Auto / Quick choice alone.
    "tune_mode": _enum(_VALID_TUNE_MODES, "auto", strip=True),
    "tune_length": _enum(_VALID_TUNE_LENGTHS, "auto", strip=True),
    "tune_thinking": _enum(_VALID_TUNE_THINKING, "auto", strip=True),
    "rag_corpus_version": _coerced_str(64),
    # How big the chat's own words are drawn. Normal unless the person picks another; an old
    # settings file with no value, or an unrecognised one, reads as Normal.
    "chat_text_size": _enum(frozenset({"tiny", "small", "normal", "large"}), "normal", strip=True),
    # How much a Strategy answer hides: ``strict`` also covers bosses, endings and chapters,
    # ``default`` is the long-standing rule, ``open`` covers nothing. A missing or
    # unrecognised value reads as ``default``, so an old file keeps today's behaviour.
    "spoiler_tier": _enum(frozenset({"strict", "default", "open"}), "default", strip=True),
}


def sanitize_settings(
    data: Any,
    default_latency_warning_seconds: int,
    default_request_timeout_seconds: int,
    min_latency_warning_seconds: int,
    max_latency_warning_seconds: int,
    min_request_timeout_seconds: int,
    max_request_timeout_seconds: int,
    valid_persistence_modes: set[str],
    default_persistence_mode: str,
    valid_ask_modes: set[str],
    default_ask_mode: str,
) -> dict:
    """Normalize the full settings payload into a bounded, backend-safe settings object."""
    raw = data if isinstance(data, dict) else {}
    latency = clamp_int(
        raw.get("latency_warning_seconds"),
        default_latency_warning_seconds,
        min_latency_warning_seconds,
        max_latency_warning_seconds,
    )
    timeout = clamp_int(
        raw.get("request_timeout_seconds"),
        default_request_timeout_seconds,
        min_request_timeout_seconds,
        max_request_timeout_seconds,
    )
    latency, timeout = _reconcile_latency_warning_before_timeout(
        latency,
        timeout,
        min_latency=min_latency_warning_seconds,
        max_latency=max_latency_warning_seconds,
        max_timeout=max_request_timeout_seconds,
    )
    mp_tier, mp_unlock = reconcile_model_policy_tier(
        raw.get("model_policy_tier"), raw.get("model_policy_non_foss_unlocked")
    )
    out: dict[str, Any] = {name: coerce(raw.get(name)) for name, coerce in _SIMPLE_FIELDS.items()}

    # Everything below needs something a table row cannot express: another field's value,
    # a legacy key, a nested structure, or a caller-supplied set of valid options.
    out.update(
        {
            # Clamped as a pair -- the warning must land below the timeout.
            "latency_warning_seconds": latency,
            "request_timeout_seconds": timeout,
            # Reconciled as a pair -- tier 3 requires the non-FOSS acknowledgment.
            "model_policy_tier": mp_tier,
            "model_policy_non_foss_unlocked": mp_unlock,
            # Valid options come from the Plugin class constants, not from this module.
            "unified_input_persistence_mode": sanitize_unified_input_persistence_mode(
                raw.get("unified_input_persistence_mode"),
                valid_persistence_modes,
                default_persistence_mode,
            ),
            "ask_mode": sanitize_ask_mode(raw.get("ask_mode"), valid_ask_modes, default_ask_mode),
            # Reads the old Terse switch (``terse_mode``) as well as its own key; see the function.
            "reply_verbosity": sanitize_reply_verbosity_with_old_terse_switch(
                raw.get("reply_verbosity"), raw.get("terse_mode")
            ),
            # Read a legacy key as well as their own.
            "screenshot_attachment_preset": resolve_screenshot_attachment_preset(raw, "low"),
            "show_developer_tab": sanitize_show_developer_tab(
                raw.get("show_developer_tab"), raw.get("show_debug_tab")
            ),
            # Structured or list-valued.
            "capabilities": sanitize_capabilities(raw.get("capabilities")),
            "named_ollama_hosts": sanitize_named_ollama_hosts(raw.get("named_ollama_hosts")),
            "dev_frozen_test_chips": sanitize_frozen_test_chips(raw.get("dev_frozen_test_chips")),
            "text_model_routing_order": sanitize_model_routing_order(raw.get("text_model_routing_order")),
            "vision_model_routing_order": sanitize_model_routing_order(
                raw.get("vision_model_routing_order")
            ),
            # Path validation beyond a length cap (traversal rejection).
            "rag_corpus_path": sanitize_rag_corpus_path(raw.get("rag_corpus_path")),
            # Owned by another service; imported rather than redefined here.
            "ai_character_enabled": sanitize_ai_character_enabled(raw.get("ai_character_enabled")),
            "ai_character_random": sanitize_ai_character_random(raw.get("ai_character_random")),
            "ai_character_preset_id": sanitize_ai_character_preset_id(raw.get("ai_character_preset_id")),
            "ai_character_custom_text": sanitize_ai_character_custom_text(
                raw.get("ai_character_custom_text")
            ),
            "ai_character_accent_intensity": sanitize_ai_character_accent_intensity(
                raw.get("ai_character_accent_intensity")
            ),
            "reply_language": sanitize_reply_language(raw.get("reply_language")),
            "voice_stt_model": sanitize_voice_stt_model(raw.get("voice_stt_model")),
        }
    )
    # Read from what was just cleaned up: the older settings above stay in the file beside these.
    out["answer_control"] = answer_control_from(raw, out["reply_verbosity"])
    out["suggestion_chips"] = suggestion_chips_from(raw)
    out.update(caveman_character_from(raw, out["reply_verbosity"]))
    # "Not now" on the offer to read the game's log only counts while that permission is off.
    out["log_question_off"] = (
        raw.get("log_question_off") is True and not out["capabilities"]["steam_logs_read"]
    )
    return out


# The removed Steam ban lookup's saved key name and permission name. Only the names are
# kept here, to find and drop them from an older settings file.
_RETIRED_STEAM_KEY = "steam_web_api_key"
_RETIRED_STEAM_PERMISSION = "steam_web_api"


def _scrub_retired_steam_settings(path: str, data: dict, logger: Any) -> None:
    """One-time clean-up: take the removed Steam ban lookup's saved key and permission out of the file.

    Both are ignored on load anyway, but until the next save of any setting they would stay in
    settings.json (the key in plain text). This edits the RAW file contents, not the sanitized
    form: for an old file with no ``capabilities`` block the sanitized form would turn the
    old-file grandfathering off. It writes the way ``save_settings`` does (temporary file, then
    swap) and never raises: a file that cannot be written is left alone and the scrub tries again
    on the next load. A failure logs the path and the error, never a setting's value.
    """
    caps = data.get("capabilities")
    has_key = _RETIRED_STEAM_KEY in data
    has_permission = isinstance(caps, dict) and _RETIRED_STEAM_PERMISSION in caps
    if not (has_key or has_permission):
        return
    try:
        cleaned = {k: v for k, v in data.items() if k != _RETIRED_STEAM_KEY}
        if has_permission:
            cleaned["capabilities"] = {k: v for k, v in caps.items() if k != _RETIRED_STEAM_PERMISSION}
        tmp_path = f"{path}.tmp"
        with open(tmp_path, "w", encoding="utf-8") as f:
            json.dump(cleaned, f, indent=2, sort_keys=True)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp_path, path)
    except Exception as exc:
        logger.warning("load_settings: could not remove retired Steam settings from %s: %s", path, exc)


def load_settings(path: str, sanitize_func: Callable[[Any], dict], logger: Any) -> dict:
    """Read settings from disk and return a sanitized settings object on every path.

    If the file exists but has no ``capabilities`` object (legacy installs), all capability
    toggles are grandfathered to True until the user saves explicit values.
    """
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
        if not isinstance(data, dict):
            logger.warning("load_settings: expected object in %s, got %s", path, type(data).__name__)
            return sanitize_func({})
        sanitized = sanitize_func(data)
        if "capabilities" not in data or not isinstance(data.get("capabilities"), dict):
            sanitized = {**sanitized, "capabilities": legacy_grandfather_capabilities()}
        _scrub_retired_steam_settings(path, data, logger)
        return sanitized
    except FileNotFoundError:
        return sanitize_func({})
    except Exception as exc:
        logger.warning("load_settings: failed to read %s: %s", path, exc)
        return sanitize_func({})


# What the two model switches stand for ("Open source only", "Use models bonsAI does not know"). Under Steam's
# parental lock the screen greys them, and a save does not change them either.
_KIDS_LOCKED_KEYS = ("model_policy_tier", "model_policy_non_foss_unlocked")


def save_settings(
    path: str,
    settings_dir: str,
    incoming: Any,
    current: dict,
    sanitize_func: Callable[[Any], dict],
    logger: Any,
) -> dict:
    """Persist merged settings and return the sanitized payload that was written."""
    payload = incoming if isinstance(incoming, dict) else {}
    if kids_lock_active():
        payload = {key: value for key, value in payload.items() if key not in _KIDS_LOCKED_KEYS}
    merged = {**current, **payload}
    sanitized = sanitize_func(merged)
    try:
        os.makedirs(settings_dir, exist_ok=True)
        tmp_path = f"{path}.tmp"
        with open(tmp_path, "w", encoding="utf-8") as f:
            json.dump(sanitized, f, indent=2, sort_keys=True)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp_path, path)
        return sanitized
    except Exception as exc:
        logger.exception("save_settings: failed to write %s", path)
        raise RuntimeError(f"Failed to save settings: {exc}") from exc


def settings_file_missing(path: str) -> bool:
    """True when there is no settings.json on disk right now."""
    return not os.path.exists(path)


def settings_first_run_answer(pending_at_start: bool, path: str) -> bool:
    """Whether the screen should treat this load as a first run.

    ``pending_at_start`` is True when the plugin started with no settings file and nobody has asked
    yet. It is still re-checked against the disk, so the first save (which writes the file) turns it
    off even if the screen never asked before then.
    """
    return bool(pending_at_start) and settings_file_missing(path)
