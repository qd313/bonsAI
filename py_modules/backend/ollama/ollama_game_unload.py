"""Title: Letting the Deck's AI go when a game starts

Purpose: When a game starts, the AI that is still sitting in the Deck's memory (about 5.9 GB with the
Deck's model, kept for the "Keep models loaded" time of the last question) is let go, so the game
gets that memory back. A question still being answered finishes first; nothing is ever cut off.
Used for: ``main.Plugin.note_ollama_game_session`` hands every game-started and game-ended notice the
screen sends (``src/features/ai-connection/gameSessionWatch.ts``) to ``on_game_session``.
``_let_go_when_quiet`` is the one place that waits for a quiet moment and unloads; the other callers
(``let_go_after_ask_anyway`` here and the Ollama tab's memory bar) call it with
their own ``reason``. ``game_ai_request.run_game_ai_request`` calls ``let_go_after_ask_anyway`` where every
Ask ends. ``main.Plugin.free_ollama_memory_now`` (the memory bar's button) hands to ``free_memory_now``,
and ``main.Plugin.get_ollama_memory_in_use`` (the bar's reading) to ``memory_in_use``.
Solves: Ollama keeps a model for the hold time of the last request that touched it, so a question
asked before the game keeps the long hold, and without this the plugin would only learn a game was running
when the next question was asked (``game_ai_request``), never when the game started.
How it works: 1. ``on_game_session`` first tells the keep-alive rule whether any game is running, so
every later request carries the game's one minute. A stop ends there. A start makes sure exactly one
waiting task exists (kept on the plugin) and returns at once.
1b. ``let_go_after_ask_anyway`` runs where every Ask ends. Only an Ask that was "asked anyway" on this
Deck's own AI (``take_asked_anyway``) does anything: it puts one waiting task in place that no longer
needs a game (a game-start task already waiting is replaced, so there is still at most one). Because the
Ask's state still reads pending at that moment, the wait below holds the unload back until the answer is
finished.
1c. ``free_memory_now`` (the memory bar): with all quiet it lets go
now and says how much it freed; with an answer being written it puts the same kind of waiting task in
place (still one at most) and returns at once. ``memory_in_use`` only reads what is loaded, quietly.
2. ``_let_go_when_quiet`` looks straight away, then every ``CHECK_SECONDS`` for up to
``MAX_WAIT_SECONDS``: game gone (only when asked to care), Ollama silent or nothing loaded: stop. A
question pending (read under the same lock Ask takes) or the AI's worker busy: wait and look again.
Otherwise every loaded model is unloaded and one log line says what was let go and how much memory
the Deck had free before and after. The call returns at once; a small follow-up task reads the "after"
again for up to ``FREE_MEMORY_POLL_SECONDS`` (the Deck hands the memory back a moment after Ollama accepts
the unload) and then writes that line.
3. The address is always this Deck's own Ollama (``DEFAULT_OLLAMA_BASE_URL``). No function here takes
an address, and nothing here reads one from a setting: with the AI on a PC, nothing changes.
Does not: change the "Keep models loaded" setting, touch a PC's AI, interrupt an answer being
written, or retry past ``MAX_WAIT_SECONDS``.
"""
from __future__ import annotations

import asyncio
import time
from typing import Any

from backend.ask.ollama_stop_service import (
    RUNNER_BUSY_CORES,
    RUNNER_SAMPLE_SECONDS,
    request_ollama_stop_model_via_api,
    sample_linux_ollama_runner_cpu_cores,
)
from backend.core.constants import DEFAULT_OLLAMA_BASE_URL
from backend.ollama import ollama_keep_alive_rule
from backend.ollama.ollama_health_probe import probe_ollama_health
from backend.ollama.ollama_memory_guard import read_available_mb, take_asked_anyway
from backend.settings.settings_wish_look import stop_settings_wish

try:  # the Decky host provides its own log; a plain test run falls back to the standard one
    import decky

    logger = decky.logger
except ImportError:  # pragma: no cover - only outside the Decky host
    import logging

    logger = logging.getLogger(__name__)

CHECK_SECONDS = 5
MAX_WAIT_SECONDS = 600
PROBE_SECONDS = 3.0
# The Deck hands the memory back a moment after Ollama accepts an unload, so the "after" reading is
# repeated every FREE_MEMORY_POLL_EVERY seconds, for at most FREE_MEMORY_POLL_SECONDS, until it has
# risen by FREE_MEMORY_RISE_MB.
FREE_MEMORY_POLL_SECONDS = 5.0
FREE_MEMORY_POLL_EVERY = 1.0
FREE_MEMORY_RISE_MB = 500

# Stand-ins for a test: the wait and the clock it measures the wait with.
_sleep = asyncio.sleep
_clock = time.monotonic

_TASK_ATTR = "_game_unload_task"

# The follow-up tasks that watch the memory come back (one per unload). Each forgets itself when it ends;
# they live at most FREE_MEMORY_POLL_SECONDS and hold nothing but a log line, so one cut off by the plugin
# stopping leaves nothing behind.
_follow_ups: set[asyncio.Task] = set()


async def _question_pending(plugin: Any) -> bool:
    """True while an answer is being written. Taken under the lock Ask takes; if it cannot be
    read, the safe reading is "pending" (nothing is unloaded)."""
    try:
        async with plugin._background_lock:
            return plugin._background_state.get("status") == "pending"
    except Exception:
        logger.exception("game_unload: could not read whether a question is pending; waiting")
        return True


async def _worker_busy(plugin: Any) -> bool:
    """True while the AI's worker is using the processor (an answer, or a model still loading).
    ``None`` (a machine that cannot measure it) is not busy; a failed measurement is."""
    try:
        cores = await asyncio.to_thread(sample_linux_ollama_runner_cpu_cores, RUNNER_SAMPLE_SECONDS)
    except Exception:
        logger.exception("game_unload: could not measure the AI's worker; waiting")
        return True
    return cores is not None and cores >= RUNNER_BUSY_CORES


def _size_of(row: dict) -> int:
    """A loaded model's size in bytes from its /api/ps row; 0 when it is missing or not a plain number."""
    size = row.get("size_bytes")
    return size if isinstance(size, int) and not isinstance(size, bool) and size > 0 else 0


async def _loaded_models(*, say_silence: bool = True) -> list[tuple[str, int]] | None:
    """Every model loaded in this Deck's Ollama with its size in bytes, or None when it does not answer.
    ``say_silence`` False keeps a silent Ollama out of the log (the memory bar reads every few seconds)."""
    try:
        health = await asyncio.to_thread(
            probe_ollama_health, DEFAULT_OLLAMA_BASE_URL, time.time() + PROBE_SECONDS
        )
    except Exception as exc:
        if say_silence:
            logger.info("game_unload: Ollama did not answer (%s); nothing let go", type(exc).__name__)
        return None
    rows: list[tuple[str, int]] = []
    for row in health.get("ps_loaded") or []:
        name = str((row or {}).get("name") or "").strip() if isinstance(row, dict) else ""
        if name and all(name != seen for seen, _size in rows):
            rows.append((name, _size_of(row)))
    return rows


async def _quiet(plugin: Any) -> bool:
    """No answer being written and the AI's worker idle. Busy first, pending last: the pending look is the
    last thing before an unload, so a question asked while the worker was being measured is still seen."""
    return not await _worker_busy(plugin) and not await _question_pending(plugin)


async def _free_memory_after(before: int | None) -> int | None:
    """Free memory after an unload: read again about once a second, for at most FREE_MEMORY_POLL_SECONDS,
    and stop early once it is FREE_MEMORY_RISE_MB above ``before``. Returns the last reading."""
    started = _clock()
    after = read_available_mb()
    while (
        before is not None
        and (after is None or after - before < FREE_MEMORY_RISE_MB)
        and _clock() - started + FREE_MEMORY_POLL_EVERY <= FREE_MEMORY_POLL_SECONDS
    ):
        await _sleep(FREE_MEMORY_POLL_EVERY)
        after = read_available_mb()
    return after


async def _log_free_memory(reason: str, let_go: list[str], before: int | None) -> None:
    """The follow-up task: watch the memory come back, then write the one log line. Never raises."""
    try:
        after = await _free_memory_after(before)
        logger.info(
            "game_unload: %s; let go %s; free %s -> %s MB",
            reason,
            ", ".join(let_go),
            "unknown" if before is None else before,
            "unknown" if after is None else after,
        )
    except asyncio.CancelledError:
        raise
    except Exception:
        logger.exception("game_unload: %s; could not read the memory after the let-go", reason)


def _start_follow_up(reason: str, let_go: list[str], before: int | None) -> None:
    task = asyncio.create_task(_log_free_memory(reason, let_go, before))
    _follow_ups.add(task)
    task.add_done_callback(_follow_ups.discard)


async def _unload_all(loaded: list[tuple[str, int]], reason: str) -> tuple[list[str], list[str], int]:
    """Unload each model in this Deck's own Ollama, with one log line for what went. Returns what was let
    go, what Ollama refused, and the bytes the let-go models held."""
    stop_settings_wish()  # a check still waiting on the AI would load it again
    before = read_available_mb()
    let_go: list[str] = []
    refused: list[str] = []
    freed = 0
    for name, size in loaded:
        ok = await asyncio.to_thread(
            request_ollama_stop_model_via_api, DEFAULT_OLLAMA_BASE_URL, name, logger
        )
        (let_go if ok else refused).append(name)
        freed += size if ok else 0
    if let_go:
        _start_follow_up(reason, let_go, before)
    if refused:
        logger.warning("game_unload: %s; Ollama would not let go %s", reason, ", ".join(refused))
    return let_go, refused, freed


async def _let_go_when_quiet(plugin: Any, reason: str, *, only_while_game: bool = True) -> str:
    """Wait for a quiet moment, then unload everything loaded in this Deck's own Ollama.

    Returns ``"let_go"``, ``"nothing_loaded"``, ``"game_ended"`` or ``"still_busy"``.
    """
    started = _clock()
    while True:
        if only_while_game and not ollama_keep_alive_rule.game_running():
            logger.info("game_unload: %s; the game ended first, nothing let go", reason)
            return "game_ended"
        loaded = await _loaded_models()
        if not loaded:
            if loaded is not None:
                logger.info("game_unload: %s; nothing loaded, nothing let go", reason)
            return "nothing_loaded"
        if await _quiet(plugin):
            _let_go, refused, _freed = await _unload_all(loaded, reason)
            if not refused:
                return "let_go"
        if _clock() - started >= MAX_WAIT_SECONDS:
            logger.info(
                "game_unload: %s; still busy after %d s, nothing let go", reason, MAX_WAIT_SECONDS
            )
            return "still_busy"
        await _sleep(CHECK_SECONDS)


async def _wait_task(plugin: Any, reason: str, *, only_while_game: bool = True) -> None:
    """The one waiting task. Never raises into the event loop; forgets itself when it ends."""
    try:
        await _let_go_when_quiet(plugin, reason, only_while_game=only_while_game)
    except asyncio.CancelledError:
        raise
    except Exception:
        logger.exception("game_unload: the wait failed")
    finally:
        if getattr(plugin, _TASK_ATTR, None) is asyncio.current_task():
            setattr(plugin, _TASK_ATTR, None)


async def on_game_session(plugin: Any, app_id: str, running: bool, any_game_running: bool) -> dict:
    """A game started or ended (the screen's notice). Returns at once; the unload waits in a task."""
    ollama_keep_alive_rule.note_game_running(any_game_running)
    if not running:
        return {"acted": "noted"}
    stop_settings_wish()
    task = getattr(plugin, _TASK_ATTR, None)
    if task is None or task.done():
        setattr(
            plugin,
            _TASK_ATTR,
            asyncio.create_task(_wait_task(plugin, "a game started")),
        )
    return {"acted": "scheduled"}


def _wait_in_place_of_any(plugin: Any, reason: str) -> None:
    """Put one waiting task in place that needs no game, cancelling any task still waiting, so there is
    never more than one. A game-start task is replaced, not kept: it only acts while a game is running,
    and an Ask sent with no game id ends that, which would lose this let-go. The replacement waits just as
    long and needs no game, so it covers both."""
    old = getattr(plugin, _TASK_ATTR, None)
    task = asyncio.create_task(_wait_task(plugin, reason, only_while_game=False))
    setattr(plugin, _TASK_ATTR, task)
    if old is not None and not old.done():
        old.cancel()  # its own cleanup sees a different task on the plugin and leaves it alone


async def let_go_after_ask_anyway(plugin: Any) -> None:
    """Where an Ask ends (answer, failure or Stop): if it was asked anyway, let the Deck's AI go once it is quiet.

    Never raises into the Ask (``_wait_in_place_of_any`` says why a waiting game-start task is replaced)."""
    try:
        if not take_asked_anyway():
            return
        _wait_in_place_of_any(plugin, "asked anyway")
    except Exception:
        logger.exception("game_unload: could not schedule the let-go after Ask anyway")


async def free_memory_now(plugin: Any) -> dict:
    """A on the Ollama tab's memory bar: let the Deck's own AI go now, or as soon as the answer being written ends.

    ``state`` is ``"let_go"`` (``freed_bytes`` says how much), ``"nothing_loaded"`` (a silent Ollama counts),
    ``"waiting"`` (an answer is being written: one waiting task now lets go when it ends, and this returns at
    once; a pending answer is seen before the worker's 2 s sample), ``"refused"`` (Ollama kept a model) or
    ``"failed"``. ``loaded_bytes`` is what is still loaded. Never raises into the screen."""
    try:
        stop_settings_wish()  # else its own work reads as "an answer is being written"
        loaded = await _loaded_models()
        if not loaded:
            if loaded is not None:
                logger.info("game_unload: button; nothing loaded, nothing let go")
            return {"state": "nothing_loaded", "freed_bytes": 0, "loaded_bytes": 0}
        held = sum(size for _name, size in loaded)
        if await _question_pending(plugin) or not await _quiet(plugin):
            _wait_in_place_of_any(plugin, "button")
            logger.info("game_unload: button; an answer is being written, let go when it ends")
            return {"state": "waiting", "freed_bytes": 0, "loaded_bytes": held}
        let_go, _refused, freed = await _unload_all(loaded, "button")
        return {"state": "let_go" if let_go else "refused", "freed_bytes": freed, "loaded_bytes": held - freed}
    except Exception:
        logger.exception("game_unload: button; the let-go failed")
        return {"state": "failed", "freed_bytes": 0, "loaded_bytes": 0}


async def memory_in_use(plugin: Any) -> dict:
    """What the Deck's own AI holds now, for the memory bar's reading. Read only, and quiet in the log.

    ``reachable`` is False when Ollama does not answer (the bar then reads "Nothing loaded"); ``waiting`` is
    True while a let-go waits for an answer to end."""
    loaded = await _loaded_models(say_silence=False)
    task = getattr(plugin, _TASK_ATTR, None)
    return {
        "reachable": loaded is not None,
        "loaded_bytes": sum(size for _name, size in loaded or []),
        "waiting": task is not None and not task.done(),
    }
