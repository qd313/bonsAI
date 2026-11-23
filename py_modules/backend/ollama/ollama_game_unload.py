"""Title: Letting the Deck's AI go when a game starts

Purpose: When a game starts, the AI that is still sitting in the Deck's memory (about 5.9 GB with the
Deck's model, kept for the "Keep models loaded" time of the last question) is let go, so the game
gets that memory back. A question still being answered finishes first; nothing is ever cut off.
Used for: ``main.Plugin.note_ollama_game_session`` hands every game-started and game-ended notice the
screen sends (``src/features/ai-connection/gameSessionWatch.ts``) to ``on_game_session``.
``_let_go_when_quiet`` is the one place that waits for a quiet moment and unloads; the other plan 108b
lanes (``let_go_after_ask_anyway`` here, later a button and a memory watch) call it with their own ``reason``.
``game_ai_request.run_game_ai_request`` calls ``let_go_after_ask_anyway`` where every Ask ends.
Solves: Ollama keeps a model for the hold time of the last request that touched it, so a question
asked before the game keeps the long hold, and until now the plugin only learned a game was running
when the next question was asked (``game_ai_request``), never when the game started.
How it works: 1. ``on_game_session`` first tells the keep-alive rule whether any game is running, so
every later request carries the game's one minute. A stop ends there. A start makes sure exactly one
waiting task exists (kept on the plugin) and returns at once.
1b. ``let_go_after_ask_anyway`` runs where every Ask ends. Only an Ask that was "asked anyway" on this
Deck's own AI (``take_asked_anyway``) does anything: it puts one waiting task in place that no longer
needs a game (a game-start task already waiting is replaced, so there is still at most one). Because the
Ask's state still reads pending at that moment, the wait below holds the unload back until the answer is
finished.
2. ``_let_go_when_quiet`` looks straight away, then every ``CHECK_SECONDS`` for up to
``MAX_WAIT_SECONDS``: game gone (only when asked to care), Ollama silent or nothing loaded: stop. A
question pending (read under the same lock Ask takes) or the AI's worker busy: wait and look again.
Otherwise every loaded model is unloaded and one log line says what was let go and how much memory
the Deck had free before and after.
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

try:  # the Decky host provides its own log; a plain test run falls back to the standard one
    import decky

    logger = decky.logger
except ImportError:  # pragma: no cover - only outside the Decky host
    import logging

    logger = logging.getLogger(__name__)

CHECK_SECONDS = 5
MAX_WAIT_SECONDS = 600
PROBE_SECONDS = 3.0

# Stand-ins for a test: the wait and the clock it measures the wait with.
_sleep = asyncio.sleep
_clock = time.monotonic

_TASK_ATTR = "_game_unload_task"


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


async def _loaded_models() -> list[str] | None:
    """Names of every model loaded in this Deck's Ollama, or None when it does not answer."""
    try:
        health = await asyncio.to_thread(
            probe_ollama_health, DEFAULT_OLLAMA_BASE_URL, time.time() + PROBE_SECONDS
        )
    except Exception as exc:
        logger.info("game_unload: Ollama did not answer (%s); nothing let go", type(exc).__name__)
        return None
    names: list[str] = []
    for row in health.get("ps_loaded") or []:
        name = str((row or {}).get("name") or "").strip() if isinstance(row, dict) else ""
        if name and name not in names:
            names.append(name)
    return names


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
        # Busy first, pending last: the pending look is the last thing before the unload, so a
        # question asked while the worker was being measured is still seen.
        if not await _worker_busy(plugin) and not await _question_pending(plugin):
            before = read_available_mb()
            let_go: list[str] = []
            refused: list[str] = []
            for name in loaded:
                ok = await asyncio.to_thread(
                    request_ollama_stop_model_via_api, DEFAULT_OLLAMA_BASE_URL, name, logger
                )
                (let_go if ok else refused).append(name)
            if let_go:
                after = read_available_mb()
                logger.info(
                    "game_unload: %s; let go %s; free %s -> %s MB",
                    reason,
                    ", ".join(let_go),
                    "unknown" if before is None else before,
                    "unknown" if after is None else after,
                )
                if not refused:
                    return "let_go"
            logger.warning("game_unload: %s; Ollama would not let go %s", reason, ", ".join(refused))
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
    task = getattr(plugin, _TASK_ATTR, None)
    if task is None or task.done():
        setattr(
            plugin,
            _TASK_ATTR,
            asyncio.create_task(_wait_task(plugin, "a game started")),
        )
    return {"acted": "scheduled"}


async def let_go_after_ask_anyway(plugin: Any) -> None:
    """Where an Ask ends (answer, failure or Stop): if it was asked anyway, let the Deck's AI go once it is quiet.

    Never raises into the Ask. A game-start task still waiting is cancelled and replaced, not kept: it
    only acts while a game is running, and an Ask sent with no game id ends that, which would lose this
    let-go. The replacement waits just as long and needs no game, so it covers both."""
    try:
        if not take_asked_anyway():
            return
        old = getattr(plugin, _TASK_ATTR, None)
        task = asyncio.create_task(_wait_task(plugin, "asked anyway", only_while_game=False))
        setattr(plugin, _TASK_ATTR, task)
        if old is not None and not old.done():
            old.cancel()  # its own cleanup sees a different task on the plugin and leaves it alone
    except Exception:
        logger.exception("game_unload: could not schedule the let-go after Ask anyway")
