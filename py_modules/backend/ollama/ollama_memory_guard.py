"""Title: Is there room to load the Deck's own AI

Purpose: Before a question loads the AI on this Deck, read how much memory is free and how much
the AI needs, and say whether loading it would leave the game and the system too little, of ordinary
memory or of the graphics memory a loaded model sits in (a load beside a game that ran it out took
Steam down on 2026-12-10). If so the
Ask answers with a plain warning and loads nothing; the player can press "Ask anyway" once.
On 2026-11-09 a picture question with God of War running loaded the 5.8 GB model into 3.5 GB of free
memory: free memory fell under 1 GB, both tries timed out at 181 s and the Deck had to be restarted
by hand (workshop:planning/assets/103-handover-D0a.md). Nothing in the plugin read free memory before.
Used for: ollama_ask_service.run_ask_ollama (every Ask, between the two "no model" refusals and the
chat's own summing-up, which is then covered, and again where the answer ends, for the log),
chat_sum_up_job (the Sum up this chat button, which refuses with the ``low_memory`` status), and the one plugin method
``arm_ollama_ask_anyway`` in main.py, which the screen's "Ask anyway" row calls.
Solves: A model loaded into too little memory freezes the whole Deck, not just the plugin.
Does not: Check the AI when it runs on a PC (the Deck's memory does not matter then), block an answer
on a guess (anything it cannot read, Ollama silent or no ``/proc/meminfo``, means "do not warn"),
unload anything, or pick a smaller model for the player. The small meaning-search model (about 0.3 GB) is not
added to the need: the notes search loads it before this check reads, so it is already in both readings.
Known limits: When a person switches to a second AI model while the first is still held, the first one's memory
counts as in use, so the switch can warn although Ollama might let the first one go (not measured).
The small model in auto_small_model.py is not wired to any question, and at its measured need it would not fit
where the everyday model does not.

How it works:
1. ``check_memory_for_model()`` reads ``MemAvailable`` from ``/proc/meminfo`` and asks Ollama
   (``probe_ollama_health``) what is installed and what is loaded. A model that is already loaded is
   never short. Otherwise it needs the LARGER of two numbers (``_need_mb``): the model's own row in
   ``NEED_BY_TAG`` (measured on the Deck), and the loaded size Ollama reported earlier plus ``REPORTED_EXTRA_MB``,
   because Ollama's own figure runs short of what the Deck loses. (That size is remembered whenever it is seen in
   ``/api/ps``, and kept in a small file in the settings folder, see ollama_loaded_size_store.py, so a plugin
   reload does not forget it; a model whose installed size has changed since is forgotten.) A model with neither
   gets a worst case: the larger of ``UNKNOWN_NEED_MB`` and its installed size times ``LOAD_SIZE_FACTOR``.
2. It is short when ``available - needed`` is under ``memory_limit_mb()``. It is also short when the graphics
   memory (``graphics_memory.read_graphics_memory``) has less than ``GRAPHICS_LIMIT_MB`` left after the same need;
   ``_graphics_counts`` says when that second rule applies. Unreadable graphics memory leaves the first rule alone.
3. ``ask_memory_warning()`` is the Ask's one call. An armed "Ask anyway" (``arm_ask_anyway``, good for
   ``ASK_ANYWAY_SECONDS`` and used up by the next Ask) skips the check, and remembers that this Ask was
   asked anyway (on this Deck's own AI only): ``take_asked_anyway()``, called once where the Ask ends, reads
   and clears that, so the Deck's AI can be let go once the answer is written (``ollama_game_unload``). Otherwise it writes the numbers
   into the turn's diagnostics and one log line, and when short returns the refusal's own shape: one fixed sentence
   (``LOW_MEMORY_MESSAGE``) and a real ``low_memory`` marker (four whole numbers, no words). The sentence holds no
   numbers; the marker goes with it to the screen and into the saved chat, and the room bar inside the warning
   (lowMemoryRoomBar.tsx) is drawn from it. Its numbers are those of whichever memory is further under its line. The "Ask anyway" button finds the warning by the sentence itself
   (lowMemoryNotice.ts, which also knows the opening of the longer warning older chats saved).
4. The test switches: ``BONSAI_ASK_MEMORY_LIMIT_MB`` in the environment, or a file named
   ``ask_memory_limit_mb`` in the plugin's settings folder holding one number, replaces the limit. Its twin for
   graphics memory is ``BONSAI_ASK_GRAPHICS_MEMORY_LIMIT_MB`` or ``ask_graphics_memory_limit_mb``. Off
   (absent) by default; a driver raises one to see the warning with no game and deletes it after.
5. Both readings go into the log at every question to the Deck's own AI, and once more after the answer
   (``log_memory_after_answer``), while the model is still loaded: that is the number to check the table against.
"""
from __future__ import annotations

import asyncio
import os
import threading
import time
from dataclasses import dataclass
from typing import Any, Optional

from backend.ask.ollama_window_fit import ollama_base_from_chat_url
from backend.ollama.graphics_memory import GraphicsReading, read_graphics_memory
from backend.ollama.ollama_health_probe import probe_ollama_health
from backend.ollama.ollama_keep_alive_rule import ai_is_on_this_deck, game_running
from backend.ollama.ollama_loaded_size_store import Sizes, read_sizes, write_sizes

try:  # the Decky host provides its own log; a plain test run falls back to the standard one
    import decky

    logger = decky.logger
except ImportError:  # pragma: no cover - only outside the Decky host
    import logging

    decky = None
    logger = logging.getLogger(__name__)

# How much free memory the Deck must still have AFTER the AI loads. On 2026-11-09 the Deck froze with God of
# War running when free memory fell from 3,578 MB to 1,370 and then 970 MB. 2,000 MB sits above the 970 that
# froze the Deck, so it stays.
MEMORY_LIMIT_MB = 2000
# How much graphics memory must still be free after the AI loads. The Deck has 8,192 MB of it. On 2026-12-15 it was seen
# at 6,920 MB in use for a few seconds beside a game with Steam still well, so 1,300 kept back stays just under that.
GRAPHICS_LIMIT_MB = 1300
# This much graphics memory in use means a game is up: with none it read 85 to 345 MB, beside the lightest game 1,792.
GAME_GRAPHICS_MB = 1000
# THE TABLE: what loading a model really takes from the Deck, in MB, for the models measured there. One row is
# (installed size, need); to change a number, change it here and nowhere else. A row counts only for exactly that
# name with an installed size within ``ROW_SIZE_TOLERANCE``: another build under the same name is another model.
# Each need is the highest reading of 2026-12-15 (workshop:test-evidence/plan111-P111-M8-NOGAME-LOADS.json and
# -GAME-LOADS.json, the 16,384-token window) plus 500 MB for the answer itself, rounded up. The two biggest were
# stopped while still growing, so theirs are the least they need. No size formula fits: the window alone costs 604 MB
# on the first model and 3,348 MB on the third.
# Watch the first row: those loads asked no question. On 2026-11-15 the same model took about 5,850 MB of free memory
# once it had answered (workshop:test-evidence/plan104-P104-M-MEMORY-try2.json). A real answer that takes more than
# 4,100 on the Deck means the row is too low; the log line written after each answer gives the number.
NEED_BY_TAG: dict[str, tuple[int, int]] = {
    "gemma4:e2b-it-qat": (4135, 4100),  # highest reading 3,518, beside a game
    "qwen2.5:1.5b": (940, 2900),  # highest reading 2,340, beside a game
    "qwen3:1.7b": (1296, 5700),  # at least 5,128 (stopped)
    "qwen3.5:0.8b": (1260, 7300),  # at least 6,710 (stopped); the model that took Steam down on 2026-12-10
}
ROW_SIZE_TOLERANCE = 0.05
# Added to the loaded size Ollama reported: its figure ran 1,060 MB under what the Deck lost for the everyday model.
REPORTED_EXTRA_MB = 1100
# A model nobody measured and Ollama has not loaded yet: at least this much, or its installed size x 1.42 when that is
# more. A small download says little (a 1,260 MB model took 6,700), so the floor is a worst case on purpose.
UNKNOWN_NEED_MB = 6400
LOAD_SIZE_FACTOR = 1.42
ASK_ANYWAY_SECONDS = 60.0
MEMORY_LIMIT_ENV = "BONSAI_ASK_MEMORY_LIMIT_MB"
MEMORY_LIMIT_FILE = "ask_memory_limit_mb"
GRAPHICS_LIMIT_ENV = "BONSAI_ASK_GRAPHICS_MEMORY_LIMIT_MB"
GRAPHICS_LIMIT_FILE = "ask_graphics_memory_limit_mb"
# The whole warning, the back end's one copy: one short sentence, so the person's own question stays in view above "Ask anyway"
# (board 10, card g1-A; lowMemoryWarningFit.test.tsx adds up the heights). The screen finds the warning by these exact
# words: src/features/answer/transcript/lowMemoryNotice.ts holds the same ones and
# tests/test_ollama_memory_guard.py proves they match.
LOW_MEMORY_MESSAGE = "Not enough free memory to start the AI, and asking anyway may freeze the Deck."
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
    """What one check found. ``left_mb`` is what would be free once the model has loaded.

    ``available_mb``, ``left_mb`` and ``limit_mb`` are always ordinary memory; graphics memory has its own fields."""

    short: bool
    available_mb: int
    needed_mb: int
    left_mb: int
    limit_mb: int
    model: str
    loaded_already: bool
    need_from: str
    graphics: GraphicsReading = GraphicsReading()
    graphics_left_mb: Optional[int] = None  # None when graphics memory had no say (see _graphics_counts)
    graphics_limit_mb: int = GRAPHICS_LIMIT_MB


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


def _override_from_file(settings_dir: str, name: str) -> str:
    try:
        with open(os.path.join(settings_dir, name), encoding="ascii") as handle:
            return handle.read(32)
    except (OSError, ValueError):
        return ""


def _limit(normal: int, env: str, name: str, settings_dir: Optional[str]) -> int:
    """``normal``, unless the test switch (the environment first, then the file) holds a whole number from 1 to 64,000."""
    folder = settings_dir if settings_dir is not None else str(getattr(decky, "DECKY_PLUGIN_SETTINGS_DIR", "") or "")
    raw = os.environ.get(env, "").strip() or (_override_from_file(folder, name).strip() if folder else "")
    try:
        value = int(raw)
    except ValueError:
        return normal
    return value if 0 < value <= _MAX_LIMIT_MB else normal


def memory_limit_mb(settings_dir: Optional[str] = None) -> int:
    """How much ordinary memory is kept back: ``MEMORY_LIMIT_MB`` unless its test switch says otherwise."""
    return _limit(MEMORY_LIMIT_MB, MEMORY_LIMIT_ENV, MEMORY_LIMIT_FILE, settings_dir)


def graphics_limit_mb(settings_dir: Optional[str] = None) -> int:
    """How much graphics memory is kept back: ``GRAPHICS_LIMIT_MB`` unless its test switch says otherwise."""
    return _limit(GRAPHICS_LIMIT_MB, GRAPHICS_LIMIT_ENV, GRAPHICS_LIMIT_FILE, settings_dir)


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


def _measured_need_mb(model: str, installed_mb: int) -> int:
    """The need in this exact model's row of the table, or 0 when it has none."""
    row = NEED_BY_TAG.get(model)
    return row[1] if row and abs(installed_mb - row[0]) <= row[0] * ROW_SIZE_TOLERANCE else 0


def _need_mb(model: str, installed_mb: int, reported_mb: Optional[int]) -> tuple[int, str]:
    """What loading ``model`` takes in MB, and where that number comes from; (0, "") when nothing is known of it."""
    known: list[tuple[int, str]] = []
    measured = _measured_need_mb(model, installed_mb)
    if measured:
        known.append((measured, "measured on the Deck"))
    if reported_mb:
        known.append((reported_mb + REPORTED_EXTRA_MB, f"loaded size seen earlier + {REPORTED_EXTRA_MB}"))
    if not known and installed_mb > 0:
        known = [(UNKNOWN_NEED_MB, "worst case, never measured"),
                 (round(installed_mb * LOAD_SIZE_FACTOR), f"installed size x {LOAD_SIZE_FACTOR}")]
    return max(known, key=lambda found: found[0], default=(0, ""))


def _graphics_counts(graphics: GraphicsReading, measured: bool) -> bool:
    """Does graphics memory have a say in this load?

    The reason for the rule: an unmeasured model's need is a worst case, and on an idle Deck that guess alone would stop
    big models that run there today; with no game there is nothing for a load to push out. So it counts when a game is
    up (the plugin's own flag, or what is already in use says so), and always for a measured need, which is no guess:
    one measured model does not fit graphics memory even on an idle Deck."""
    if graphics.used_mb is None:
        return False
    return measured or game_running() or graphics.used_mb >= GAME_GRAPHICS_MB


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
    limit, graphics_limit = memory_limit_mb(), graphics_limit_mb()
    graphics = read_graphics_memory()
    if model in loaded:
        return MemoryVerdict(
            False, available, loaded[model], available, limit, model, True, "already loaded", graphics, None, graphics_limit
        )
    installed = _mb(sizes.get(model))
    needed, source = _need_mb(model, installed, remembered)
    if needed <= 0:
        return None
    left = available - needed
    graphics_left: Optional[int] = None
    if graphics.free_mb is not None and _graphics_counts(graphics, _measured_need_mb(model, installed) > 0):
        graphics_left = graphics.free_mb - needed
    short = left < limit or (graphics_left is not None and graphics_left < graphics_limit)
    return MemoryVerdict(
        short, available, needed, left, limit, model, False, source, graphics, graphics_left, graphics_limit
    )


def low_memory_marker(verdict: MemoryVerdict) -> dict[str, int]:
    """The four numbers of a refusal, and nothing else: the real marker the screen and the chat's saved turn read.

    They are the numbers of ONE memory, the one further under its own line: ordinary memory with its limit, or
    graphics memory with its own (free, left and limit change over together, so "left" is always free minus needed).
    Whole numbers only, no model name and no words from the question."""
    free, left, limit = verdict.available_mb, verdict.left_mb, verdict.limit_mb
    room, graphics_left = verdict.graphics.free_mb, verdict.graphics_left_mb
    if room is not None and graphics_left is not None and verdict.graphics_limit_mb - graphics_left > limit - left:
        free, left, limit = room, graphics_left, verdict.graphics_limit_mb
    return {"available_mb": int(free), "needed_mb": int(verdict.needed_mb), "left_mb": int(left), "limit_mb": int(limit)}


def _diagnostics(verdict: MemoryVerdict) -> dict[str, Any]:
    return {
        "model": verdict.model, "available_mb": verdict.available_mb, "needed_mb": verdict.needed_mb,
        "left_mb": verdict.left_mb, "limit_mb": verdict.limit_mb, "loaded_already": verdict.loaded_already,
        "need_from": verdict.need_from, "short": verdict.short,
        "graphics_used_mb": verdict.graphics.used_mb, "graphics_total_mb": verdict.graphics.total_mb,
        "graphics_left_mb": verdict.graphics_left_mb, "graphics_limit_mb": verdict.graphics_limit_mb,
        "graphics_problem": verdict.graphics.problem,
    }


def _graphics_text(graphics: GraphicsReading) -> str:
    if graphics.used_mb is None:
        return f"graphics unreadable ({graphics.problem})"
    note = f" ({graphics.problem})" if graphics.problem else ""
    return f"graphics_used={graphics.used_mb} of {graphics.total_mb} MB{note}"


def _readings_text() -> str:
    """Both memories read now, for the log lines of a question that was not judged and of an answer that ended."""
    free = read_available_mb()
    return f"{'free unreadable' if free is None else f'free={free} MB'} {_graphics_text(read_graphics_memory())}"


def _log_line(doing: str, verdict: MemoryVerdict) -> str:
    graphics = _graphics_text(verdict.graphics)
    if verdict.graphics_left_mb is not None:
        graphics += f" graphics_left={verdict.graphics_left_mb} MB graphics_limit={verdict.graphics_limit_mb} MB"
    elif verdict.graphics.used_mb is not None and not verdict.loaded_already:
        graphics += " (not counted: no game, need not measured)"
    return (
        f"ask_memory [{doing}]: {verdict.model} free={verdict.available_mb} MB need={verdict.needed_mb} MB "
        f"({verdict.need_from}) left={verdict.left_mb} MB limit={verdict.limit_mb} MB {graphics} "
        f"-> {'SHORT' if verdict.short else 'ok'}"
    )


async def ask_memory_warning(
    ollama_base: str, model: str, ask_diagnostics: dict[str, Any], reply_extras: dict[str, Any]
) -> Optional[dict[str, Any]]:
    """The Ask's one call: the refusal to return when loading ``model`` would be short, else None.

    ``ollama_base`` is the server the Ask talks to (``normalize_ollama_base``'s third value).
    ``reply_extras`` are the fields every refusal carries; the refusal is the same shape the "AI is not set
    up" one uses."""
    on_this_deck = ai_is_on_this_deck(ollama_base)
    if consume_ask_anyway():
        readings = ""
        if on_this_deck:  # an AI on a PC leaves this Deck's memory alone: nothing to let go, nothing to read
            _mark_asked_anyway()
            readings = f"; {await asyncio.to_thread(_readings_text)}"
        ask_diagnostics["memory_check"] = {"asked_anyway": True, "model": model}
        logger.info("ask_memory [ask]: asked anyway, check skipped for %s%s", model, readings)
        return None
    verdict = await asyncio.to_thread(check_memory_for_model, ollama_base, model)
    if verdict is None:
        if on_this_deck:
            logger.info("ask_memory [ask]: cannot tell for %s; %s", model, await asyncio.to_thread(_readings_text))
        return None
    ask_diagnostics["memory_check"] = _diagnostics(verdict)
    logger.info(_log_line("ask", verdict))
    if not verdict.short:
        return None
    return {
        "success": False, "response": LOW_MEMORY_MESSAGE, "model_policy_disclosure": None,
        "low_memory": low_memory_marker(verdict), **reply_extras,
    }


async def log_memory_after_answer(ollama_base: str, models_tried: list[str]) -> None:
    """One log line with both readings where an answer ends, while its model is still loaded. Never raises.

    Nothing is read when no model was tried (a refusal) or when the AI is on a PC."""
    if not models_tried or not ai_is_on_this_deck(ollama_base):
        return
    try:
        readings = await asyncio.to_thread(_readings_text)
        logger.info("ask_memory [after the answer]: %s %s", models_tried[-1], readings)
    except Exception:
        logger.exception("ask_memory: could not read the memory after the answer")


async def memory_short_for_sum_up(chat_url: str, model: str) -> bool:
    """True when the Sum up this chat button would load ``model`` into too little memory (one log line).

    ``chat_url`` is the job's ``.../api/chat`` address. Unlike an Ask there is no "anyway": the button
    refuses with the ``low_memory`` status and the screen says so. Never uses up an armed "Ask anyway"."""
    verdict = await asyncio.to_thread(check_memory_for_model, ollama_base_from_chat_url(chat_url), model)
    if verdict is None:
        return False
    logger.info(_log_line("chat sum-up", verdict))
    return verdict.short
