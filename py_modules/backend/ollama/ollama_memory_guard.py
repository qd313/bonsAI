"""Title: Is there room to load the Deck's own AI

Purpose: Before a question loads the AI on this Deck, read how much memory is free and how much
the AI needs, and say whether loading it would leave the game and the system too little. If so the
Ask answers with a plain warning and loads nothing; the player can press "Ask anyway" once.
On 2026-11-09 a picture question with God of War running loaded the 5.8 GB model into 3.5 GB of free
memory: free memory fell under 1 GB, both tries timed out at 181 s and the Deck had to be restarted
by hand (workshop:planning/assets/103-handover-D0a.md). Nothing in the plugin read free memory before.
Used for: ollama_ask_service.run_ask_ollama (every Ask, between the two "no model" refusals and the
chat's own summing-up, which is then covered), chat_sum_up_job (the Sum up this chat button, which
refuses with the ``low_memory`` status), and the one plugin method
``arm_ollama_ask_anyway`` in main.py, which the screen's "Ask anyway" row calls.
Solves: A model loaded into too little memory freezes the whole Deck, not just the plugin.
Does not: Check the AI when it runs on a PC (the Deck's memory does not matter then), block an answer
on a guess (anything it cannot read, Ollama silent or no ``/proc/meminfo``, means "do not warn"),
count the small meaning-search model the notes search loads before the Ask (about 0.3 GB), unload
anything, or pick a smaller model for the player.

How it works:
1. ``check_memory_for_model()`` reads ``MemAvailable`` from ``/proc/meminfo`` and asks Ollama
   (``probe_ollama_health``) what is installed and what is loaded. A model that is already loaded is
   never short. Otherwise it needs the LARGER of two numbers: the loaded size Ollama reported earlier
   (remembered whenever it is seen in ``/api/ps``, and kept in a small file in the settings folder, see
   ollama_loaded_size_store.py, so a plugin reload does not forget it; a model whose installed size has changed
   since is forgotten) and its installed size times that model's own factor (``LOAD_FACTOR_BY_TAG``, else
   ``LOAD_SIZE_FACTOR``).
   Ollama's own loaded size is not trusted alone: on the Deck it said 2.3 GB for a model that took about
   5.9 GB of the Deck's memory (see the comment beside ``LOAD_SIZE_FACTOR``).
2. It is short when ``available - needed`` is under ``memory_limit_mb()``.
3. ``ask_memory_warning()`` is the Ask's one call. An armed "Ask anyway" (``arm_ask_anyway``, good for
   ``ASK_ANYWAY_SECONDS`` and used up by the next Ask) skips the check, and remembers that this Ask was
   asked anyway (on this Deck's own AI only): ``take_asked_anyway()``, called once where the Ask ends, reads
   and clears that, so the Deck's AI can be let go once the answer is written (``ollama_game_unload``). Otherwise it writes the numbers
   into the turn's diagnostics and one log line, and when short returns the refusal's own shape, which carries
   a real ``low_memory`` marker (four whole numbers, no words). ``low_memory_words(marker)`` builds the words from
   those four numbers. The screen still goes by the words: the marker reaches neither its status nor the saved
   chat, so the "Ask anyway" button finds the warning by its opening words and the room bar inside the warning
   (lowMemoryRoomBar.tsx) reads the four numbers back out of them. Tests pin both against these words.
4. The test switch: ``BONSAI_ASK_MEMORY_LIMIT_MB`` in the environment, or a file named
   ``ask_memory_limit_mb`` in the plugin's settings folder holding one number, replaces the limit. Off
   (absent) by default; a driver raises it to see the warning on a light game and deletes it after.
"""
from __future__ import annotations

import asyncio
import os
import threading
import time
from dataclasses import dataclass
from typing import Any, Optional

from backend.ask.ollama_window_fit import ollama_base_from_chat_url
from backend.ollama.ollama_health_probe import probe_ollama_health
from backend.ollama.ollama_keep_alive_rule import ai_is_on_this_deck
from backend.ollama.ollama_loaded_size_store import Sizes, read_sizes, write_sizes

try:  # the Decky host provides its own log; a plain test run falls back to the standard one
    import decky

    logger = decky.logger
except ImportError:  # pragma: no cover - only outside the Decky host
    import logging

    decky = None
    logger = logging.getLogger(__name__)

# How much free memory the Deck must still have AFTER the AI loads. On 2026-11-09 the Deck froze with God of
# War running when free memory fell from 3,578 MB to 1,370 and then 970 MB. The Deck's own readings of
# 2026-11-15 (plan 104 block D0a, workshop:test-evidence/plan104-P104-M-MEMORY-try2.json), MemAvailable in MB:
# idle 11,962; with the AI loaded 5,649; Deep Rock Galactic: Survivor running (AI unloaded) 8,682; God of War
# running (AI unloaded) 4,885 with 2,172 MB of swap already in use. With the 5,872 MB the AI needs
# (4,135 x 1.42), God of War leaves nothing (warns) and Deep Rock Galactic: Survivor leaves 2,810 MB (does
# not warn, 810 MB above this limit). 2,000 MB sits above the 970 that froze the Deck and under what a light game leaves, so it stays.
MEMORY_LIMIT_MB = 2000
# Loaded size over installed size, from the same readings: loading gemma4:e2b-it-qat (4,135 MB installed,
# 4,336,358,185 bytes in /api/tags) together with the small search model (about 460 MB) took 6,313 MB of the
# Deck's available memory (11,962 down to 5,649), so the AI alone took about 5,850 MB: a factor of 1.41.
# 1.42 is that, rounded up. Ollama's /api/ps said only 2,295,311,891 bytes (2,189 MB) for the same load, so its
# number is never trusted on its own: the need is the larger of it and installed size x this factor.
# On this PC the starter model reads even lower (0.4: its CPU-side tables are not counted), and plain models
# ran 1.1 (4,096-token window) to 1.75 (32,768) of their installed size, so the factor is the Deck's.
LOAD_SIZE_FACTOR = 1.42
# Loaded size over installed size for a model whose own Deck reading is bigger than ``LOAD_SIZE_FACTOR``. It lives
# here, where the check reads it, so it is live whatever else was imported (it used to sit in auto_small_model.py,
# which nothing imports at run time). Empty until a Deck measurement fills it.
LOAD_FACTOR_BY_TAG: dict[str, float] = {}
ASK_ANYWAY_SECONDS = 60.0
MEMORY_LIMIT_ENV = "BONSAI_ASK_MEMORY_LIMIT_MB"
MEMORY_LIMIT_FILE = "ask_memory_limit_mb"
# The screen's "Ask anyway" row finds the warning by this exact opening: the same words are kept in
# src/features/answer/transcript/lowMemoryNotice.ts and tests/test_ollama_memory_guard.py proves they match.
LOW_MEMORY_MESSAGE_START = "Not enough free memory to start the AI."
_PROBE_SECONDS = 3.0
_MAX_LIMIT_MB = 64000
_MIB = 1024 * 1024

_lock = threading.Lock()
_armed_at: Optional[float] = None
_asked_anyway = False  # the Ask now in flight was asked anyway; read once, at its end, by take_asked_anyway
_remembered: Sizes = {}  # model name -> (installed bytes when seen, loaded MB Ollama reported)
_saved_read = False  # the saved file has been merged into ``_remembered`` (once per plugin start)
_folder_override: Optional[str] = None  # tests only: "" switches the saved file off, a path points it elsewhere


@dataclass(frozen=True)
class MemoryVerdict:
    """What one check found. ``left_mb`` is what would be free once the model has loaded."""

    short: bool
    available_mb: int
    needed_mb: int
    left_mb: int
    limit_mb: int
    model: str
    loaded_already: bool
    need_from: str


def reset_for_tests() -> None:
    """Forget the armed mark, the asked-anyway mark and every remembered size, as a plugin reload does.

    Also switches the saved-sizes file off, so a test never writes to the real settings folder; a test of the
    file itself points it at its own folder with ``save_sizes_in_for_tests``."""
    global _armed_at, _asked_anyway, _saved_read, _folder_override
    with _lock:
        _armed_at = None
        _asked_anyway = False
        _remembered.clear()
        _saved_read = False
        _folder_override = ""


def save_sizes_in_for_tests(folder: str) -> None:
    """Keep the saved sizes in ``folder`` instead of the plugin's settings folder; read it again at the next check."""
    global _saved_read, _folder_override
    with _lock:
        _saved_read = False
        _folder_override = folder


def _sizes_folder() -> str:
    """Where the saved sizes live: the plugin's settings folder, or "" when there is none (then nothing is saved)."""
    if _folder_override is not None:
        return _folder_override
    return str(getattr(decky, "DECKY_PLUGIN_SETTINGS_DIR", "") or "")


def _merge_saved_sizes() -> None:
    """Once per plugin start, bring in the sizes the last run saved. A size seen since this start is newer and stays."""
    global _saved_read
    with _lock:  # the read happens inside the lock, so no other check can see "read" before the numbers are in
        if _saved_read:
            return
        for name, entry in read_sizes(_sizes_folder()).items():
            _remembered.setdefault(name, entry)
        _saved_read = True


def read_available_mb(path: str = "/proc/meminfo") -> Optional[int]:
    """``MemAvailable`` in MB, or None when the file is missing or has no such line."""
    try:
        with open(path, encoding="ascii", errors="replace") as handle:
            for line in handle:
                if line.startswith("MemAvailable:"):
                    return int(line.split()[1]) // 1024
    except (OSError, ValueError, IndexError):
        return None
    return None


def _override_from_file(settings_dir: str) -> str:
    try:
        with open(os.path.join(settings_dir, MEMORY_LIMIT_FILE), encoding="ascii") as handle:
            return handle.read(32)
    except (OSError, ValueError):
        return ""


def memory_limit_mb(settings_dir: Optional[str] = None) -> int:
    """The limit: ``MEMORY_LIMIT_MB`` unless the test switch holds a whole number from 1 to 64,000."""
    folder = settings_dir if settings_dir is not None else str(getattr(decky, "DECKY_PLUGIN_SETTINGS_DIR", "") or "")
    raw = os.environ.get(MEMORY_LIMIT_ENV, "").strip() or (_override_from_file(folder).strip() if folder else "")
    try:
        value = int(raw)
    except ValueError:
        return MEMORY_LIMIT_MB
    return value if 0 < value <= _MAX_LIMIT_MB else MEMORY_LIMIT_MB


def _now() -> float:
    """Seconds on a clock that keeps counting while the Deck sleeps (``CLOCK_BOOTTIME``), else wall time.

    ``time.monotonic()`` stops during sleep, so an unused mark would look fresh after a long one."""
    try:
        return time.clock_gettime(time.CLOCK_BOOTTIME)
    except (AttributeError, OSError):
        return time.time()


def arm_ask_anyway(now: Optional[float] = None) -> None:
    """Mark the next Ask as "asked anyway". Lasts ``ASK_ANYWAY_SECONDS``; the next Ask uses it up."""
    global _armed_at
    with _lock:
        _armed_at = _now() if now is None else now


def consume_ask_anyway(now: Optional[float] = None) -> bool:
    """True once for each arming that is still fresh; the mark is gone afterwards either way."""
    global _armed_at
    with _lock:
        armed, _armed_at = _armed_at, None
    stamp = _now() if now is None else now
    return armed is not None and 0 <= stamp - armed <= ASK_ANYWAY_SECONDS


def _mark_asked_anyway() -> None:
    global _asked_anyway
    with _lock:
        _asked_anyway = True


def take_asked_anyway() -> bool:
    """True once if the Ask now ending was asked anyway on this Deck; reading it clears it, so it cannot reach the next Ask."""
    global _asked_anyway
    with _lock:
        marked, _asked_anyway = _asked_anyway, False
    return marked


def _mb(size_bytes: Any) -> int:
    return int(size_bytes or 0) // _MIB


def _bytes(size: Any) -> int:
    return size if isinstance(size, int) and not isinstance(size, bool) and size > 0 else 0


def check_memory_for_model(ollama_base: str, model: str) -> Optional[MemoryVerdict]:
    """Would loading ``model`` leave the Deck under the limit? None means "cannot tell": never warn.

    Blocking (a few small reads); the Ask calls it through a thread. The AI on a PC is not checked."""
    if not model or not ai_is_on_this_deck(ollama_base):
        return None
    available = read_available_mb()
    if available is None:
        return None
    try:
        health = probe_ollama_health(ollama_base, time.time() + _PROBE_SECONDS)
    except Exception:
        return None
    loaded = {str(row.get("name")): _mb(row.get("size_bytes")) for row in health.get("ps_loaded") or []}
    sizes = health.get("model_sizes") or {}
    _merge_saved_sizes()
    with _lock:
        learned = {name: (_bytes(sizes.get(name)), mb) for name, mb in loaded.items() if mb > 0}
        changed = any(_remembered.get(name) != entry for name, entry in learned.items())
        _remembered.update(learned)
        entry = _remembered.get(model)
        if entry and _bytes(sizes.get(model)) and entry[0] != _bytes(sizes.get(model)):
            del _remembered[model]  # downloaded again or changed since: the old number is not this model's
            entry = None
        snapshot = dict(_remembered) if changed else None
    if snapshot is not None:
        write_sizes(_sizes_folder(), snapshot)
    remembered = entry[1] if entry else None
    limit = memory_limit_mb()
    if model in loaded:
        return MemoryVerdict(False, available, loaded[model], available, limit, model, True, "already loaded")
    installed = _mb(sizes.get(model))
    factor = LOAD_FACTOR_BY_TAG.get(model, LOAD_SIZE_FACTOR)
    estimate = round(installed * factor)
    needed = max(remembered or 0, estimate)
    if needed <= 0:
        return None
    source = "loaded size seen earlier" if remembered and remembered >= estimate else f"installed size x {factor}"
    left = available - needed
    return MemoryVerdict(left < limit, available, needed, left, limit, model, False, source)


def low_memory_marker(verdict: MemoryVerdict) -> dict[str, int]:
    """The four numbers of a refusal, and nothing else: the real marker the screen and the chat's saved turn read.

    Whole numbers only, no model name and no words from the question."""
    return {
        "available_mb": int(verdict.available_mb),
        "needed_mb": int(verdict.needed_mb),
        "left_mb": int(verdict.left_mb),
        "limit_mb": int(verdict.limit_mb),
    }


def low_memory_words(marker: dict[str, int]) -> str:
    """The warning, in plain words, built from a marker's four numbers: what is free, what the AI needs, what helps,
    and the risk.

    The screen's room bar (src/features/answer/transcript/lowMemoryRoomBar.tsx) reads the four numbers back out of
    these words, live and from a saved chat; rewording the sentence with the numbers means changing its pattern too
    (tests/test_ollama_memory_guard.py, WarningWordsTests, ties the two)."""
    left_mb = marker["left_mb"]
    outcome = "loading it would use more than is free" if left_mb <= 0 else f"loading it would leave only about {left_mb:,} MB"
    return (
        f"{LOW_MEMORY_MESSAGE_START} The Deck has about {marker['available_mb']:,} MB free and the AI needs "
        f"about {marker['needed_mb']:,} MB, so {outcome} (bonsAI keeps at least {marker['limit_mb']:,} MB back). "
        "To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. "
        "Asking anyway may freeze the Deck."
    )


def low_memory_message(verdict: MemoryVerdict) -> str:
    """The warning for one check's verdict, in plain words."""
    return low_memory_words(low_memory_marker(verdict))


def _diagnostics(verdict: MemoryVerdict) -> dict[str, Any]:
    return {
        "model": verdict.model, "available_mb": verdict.available_mb, "needed_mb": verdict.needed_mb,
        "left_mb": verdict.left_mb, "limit_mb": verdict.limit_mb, "loaded_already": verdict.loaded_already,
        "need_from": verdict.need_from, "short": verdict.short,
    }


def _log_line(doing: str, verdict: MemoryVerdict) -> str:
    return (
        f"ask_memory [{doing}]: {verdict.model} free={verdict.available_mb} MB need={verdict.needed_mb} MB "
        f"({verdict.need_from}) left={verdict.left_mb} MB limit={verdict.limit_mb} MB "
        f"-> {'SHORT' if verdict.short else 'ok'}"
    )


async def ask_memory_warning(
    ollama_base: str, model: str, ask_diagnostics: dict[str, Any], reply_extras: dict[str, Any]
) -> Optional[dict[str, Any]]:
    """The Ask's one call: the refusal to return when loading ``model`` would be short, else None.

    ``ollama_base`` is the server the Ask talks to (``normalize_ollama_base``'s third value).
    ``reply_extras`` are the fields every refusal carries; the refusal is the same shape the "AI is not set
    up" one uses."""
    if consume_ask_anyway():
        if ai_is_on_this_deck(ollama_base):  # an AI on a PC leaves this Deck's memory alone: nothing to let go
            _mark_asked_anyway()
        ask_diagnostics["memory_check"] = {"asked_anyway": True, "model": model}
        logger.info("ask_memory [ask]: asked anyway, check skipped for %s", model)
        return None
    verdict = await asyncio.to_thread(check_memory_for_model, ollama_base, model)
    if verdict is None:
        return None
    ask_diagnostics["memory_check"] = _diagnostics(verdict)
    logger.info(_log_line("ask", verdict))
    if not verdict.short:
        return None
    return {
        "success": False, "response": low_memory_message(verdict), "model_policy_disclosure": None,
        "low_memory": low_memory_marker(verdict), **reply_extras,
    }


async def memory_short_for_sum_up(chat_url: str, model: str) -> bool:
    """True when the Sum up this chat button would load ``model`` into too little memory (one log line).

    ``chat_url`` is the job's ``.../api/chat`` address. Unlike an Ask there is no "anyway": the button
    refuses with the ``low_memory`` status and the screen says so. Never uses up an armed "Ask anyway"."""
    verdict = await asyncio.to_thread(check_memory_for_model, ollama_base_from_chat_url(chat_url), model)
    if verdict is None:
        return False
    logger.info(_log_line("chat sum-up", verdict))
    return verdict.short
